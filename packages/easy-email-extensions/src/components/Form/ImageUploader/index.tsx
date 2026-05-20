import React, { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { EventManager, EventType } from '@go-mailer/easy-email-editor';
import {
  Dropdown,
  Input,
  Menu,
  Message,
  Popover,
  Spin,
  Button as ArcoButton,
} from '@arco-design/web-react';
import { IconAt } from '@arco-design/web-react/icon';
import styles from './index.module.scss';
import { Uploader, UploaderServer } from '@extensions/AttributePanel/utils/Uploader';
import { previewLoadImage } from '@extensions/AttributePanel/utils/previewLoadImage';
import { MergeTags } from '@extensions';
import { IconFont, useEditorProps } from '@go-mailer/easy-email-editor';

export interface ImageUploaderProps {
  onChange: (val: string) => void;
  value: string;
  label: string;
  uploadHandler?: UploaderServer;
  autoCompleteOptions?: Array<{ value: string; label: React.ReactNode }>;
  /** If true, opens the file picker immediately on mount when value is empty. */
  autoTrigger?: boolean;
}

export function ImageUploader(props: ImageUploaderProps) {
  const { mergeTags } = useEditorProps();
  const [isUploading, setIsUploading] = useState(false);
  const uploadHandlerRef = useRef<UploaderServer | null | undefined>(props.uploadHandler);

  const onChange = props.onChange;

  // Keep a ref to the latest value so the BLOCK_CLICK handler always reads
  // the current state, even if the effect hasn't re-run yet after an upload.
  const valueRef = useRef(props.value);
  valueRef.current = props.value;

  const onUpload = useCallback(() => {
    if (isUploading) {
      return Message.warning(t('Uploading...'));
    }
    if (!uploadHandlerRef.current) return;

    const uploader = new Uploader(uploadHandlerRef.current, {
      limit: 1,
      accept: 'image/*',
    });

    uploader.on('start', photos => {
      setIsUploading(true);

      uploader.on('end', data => {
        const url = data[0]?.url;
        if (url) {
          onChange(url);
        }
        setIsUploading(false);
      });
    });

    uploader.chooseFile();
  }, [isUploading, onChange]);

  // Open the file picker when the user clicks the widget and no image is set.
  useEffect(() => {
    if (!props.autoTrigger || !uploadHandlerRef.current) return;
    const handler = () => {
      if (!valueRef.current) onUpload();
    };
    EventManager.on(EventType.BLOCK_CLICK, handler);
    return () => EventManager.off(EventType.BLOCK_CLICK, handler);
  }, [props.autoTrigger, onUpload]);

  const onPaste = useCallback(
    async (e: React.ClipboardEvent<HTMLInputElement>) => {
      if (!uploadHandlerRef.current) return;
      const clipboardData = e.clipboardData;

      for (let i = 0; i < clipboardData.items.length; i++) {
        const item = clipboardData.items[i];
        if (item.kind == 'file') {
          const blob = item.getAsFile();

          if (!blob || blob.size === 0) {
            return;
          }
          try {
            setIsUploading(true);
            const picture = await uploadHandlerRef.current(blob);
            await previewLoadImage(picture);
            props.onChange(picture);
            setIsUploading(false);
          } catch (error: any) {
            Message.error(error?.message || error || t('Upload failed'));
            setIsUploading(false);
          }
        }
      }
    },
    [props],
  );

  const onRemove = useCallback(() => {
    props.onChange('');
  }, [props]);

  if (!props.uploadHandler) {
    return (
      <Input
        value={props.value}
        onChange={onChange}
      />
    );
  }

  return (
    <div>
      {/* ── Image area ── */}
      {isUploading ? (
        <div className={styles.uploading}>
          <Spin />
        </div>
      ) : props.value ? (
        <div className={styles.preview}>
          <div
            className={styles.previewImgWrap}
            onClick={onUpload}
            title={t('Click to replace')}
          >
            <img src={props.value} alt='' />
          </div>
          <div className={styles.previewActions}>
            <button className={`${styles.actionBtn} ${styles.replaceBtn}`} onClick={onUpload} type='button'>
              <svg width='11' height='11' viewBox='0 0 11 11' fill='none'>
                <path d='M1 9.5h9M7 1.5l2.5 2.5-5 5H2V6.5l5-5z' stroke='currentColor' strokeWidth='1.2' strokeLinecap='round' strokeLinejoin='round' />
              </svg>
              Replace
            </button>
            <button className={`${styles.actionBtn} ${styles.removeBtn}`} onClick={onRemove} type='button'>
              <svg width='11' height='11' viewBox='0 0 11 11' fill='none'>
                <path d='M1.5 3h8M4 3V1.5h3V3M2.5 3l.5 6.5h5L9 3' stroke='currentColor' strokeWidth='1.2' strokeLinecap='round' strokeLinejoin='round' />
              </svg>
              Remove
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.dropzone} onClick={onUpload}>
          <svg className={styles.dropzoneIcon} width='20' height='20' viewBox='0 0 20 20' fill='none'>
            <path d='M10 13V4M10 4l-3 3M10 4l3 3' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' />
            <path d='M3 14v1.5A1.5 1.5 0 004.5 17h11A1.5 1.5 0 0017 15.5V14' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' />
          </svg>
          <span className={styles.dropzoneLabel}>Click to upload</span>
          <span className={styles.dropzoneHint}>or paste a URL below</span>
        </div>
      )}

      {/* ── URL input ── */}
      <div className={styles.urlRow}>
        {mergeTags && (
          <Popover
            trigger='click'
            content={
              <MergeTags
                value={props.value}
                onChange={onChange}
              />
            }
          >
            <ArcoButton icon={<IconFont iconName='icon-merge-tags' />} />
          </Popover>
        )}
        <Input
          style={{ flex: 1 }}
          placeholder={t('Paste image URL…')}
          onPaste={onPaste}
          value={props.value}
          onChange={onChange}
          disabled={isUploading}
        />
        {props.autoCompleteOptions && (
          <Dropdown
            position='tr'
            droplist={
              <Menu
                onClickMenuItem={indexStr => {
                  if (!props.autoCompleteOptions) return;
                  onChange(props.autoCompleteOptions[+indexStr]?.value);
                }}
              >
                {props.autoCompleteOptions.map((item, index) => (
                  <Menu.Item
                    style={{ display: 'flex', alignItems: 'center' }}
                    key={index.toString()}
                  >
                    <img src={item.value} style={{ width: 20, height: 20 }} />
                    &emsp;<span>{item.label}</span>
                  </Menu.Item>
                ))}
              </Menu>
            }
          >
            <ArcoButton icon={<IconAt />} />
          </Dropdown>
        )}
      </div>
    </div>
  );
}
