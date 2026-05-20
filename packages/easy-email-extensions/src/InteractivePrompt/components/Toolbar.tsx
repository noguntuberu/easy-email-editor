import React from 'react';
import { BasicType, getParentIdx, getSiblingIdx } from '@go-mailer/easy-email-core';
import {
  useBlock,
  useFocusIdx,
  useEditorProps,
  isTextBlock,
} from '@go-mailer/easy-email-editor';
import { classnames } from '@extensions/utils/classnames';
import { useAddToCollection } from '@extensions/hooks/useAddToCollection';
import { getBlockTitle } from '@extensions/utils/getBlockTitle';

export function Toolbar() {
  const { moveBlock, copyBlock, removeBlock, focusBlock } = useBlock();
  const { focusIdx, setFocusIdx } = useFocusIdx();
  const { modal, setModalVisible } = useAddToCollection();
  const props = useEditorProps();

  const isPage = focusBlock?.type === BasicType.PAGE;
  const isText = isTextBlock(focusBlock?.type);

  const handleMoveUp = () => {
    moveBlock(focusIdx, getSiblingIdx(focusIdx, -1));
  };

  const handleMoveDown = () => {
    moveBlock(focusIdx, getSiblingIdx(focusIdx, 1));
  };

  const handleAddToCollection = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setModalVisible(true);
  };

  const handleCopy: React.MouseEventHandler<HTMLDivElement> = ev => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    copyBlock(focusIdx);
  };

  const handleDelete = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    removeBlock(focusIdx);
  };

  const handleSelectParent = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setFocusIdx(getParentIdx(focusIdx)!);
  };

  if (isText) return null;
  return (
    <>
      <div
        id='easy-email-extensions-InteractivePrompt-Toolbar'
        style={{ height: 0, zIndex: 100 }}
      >
        {/* Icon bar + title — anchored to top-right, above the block */}
        {!isPage && (
          <div
            onClick={e => e.stopPropagation()}
            onMouseDown={ev => ev.preventDefault()}
            style={{
              position: 'absolute',
              bottom: '100%',
              right: 0,
              marginBottom: '5px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '1px',
              pointerEvents: 'auto',
              background: 'rgba(22, 20, 17, 0.82)',
              backdropFilter: 'blur(6px)',
              borderRadius: '6px',
              padding: '2px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.22)',
            }}
          >
            {/* Block name label */}
            <div
              style={{
                color: 'rgba(255,255,255,0.55)',
                fontSize: '10px',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 600,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
                padding: '0 6px',
                pointerEvents: 'none',
              }}
            >
              {focusBlock && getBlockTitle(focusBlock, false)}
            </div>

            {/* Thin divider */}
            <div
              style={{
                width: '1px',
                height: '14px',
                background: 'rgba(255,255,255,0.12)',
                flexShrink: 0,
              }}
            />

            <ToolItem
              iconName='icon-layer'
              title='Select parent'
              onClick={handleSelectParent}
            />
            <ToolItem
              iconName='icon-copy'
              title='Duplicate'
              onClick={handleCopy}
            />
            {props.onAddCollection && (
              <ToolItem
                iconName='icon-collection'
                title='Save to collection'
                onClick={handleAddToCollection}
              />
            )}
            <ToolItem
              iconName='icon-delete'
              title='Delete'
              onClick={handleDelete}
              isDanger
            />
          </div>
        )}
      </div>
      {modal}
    </>
  );
}

function ToolItem(props: {
  iconName: string;
  onClick: React.MouseEventHandler<HTMLDivElement>;
  width?: number;
  title?: string;
  isDanger?: boolean;
}) {
  return (
    <div
      style={{ position: 'relative', display: 'inline-flex' }}
      className={`easy-email-tool-item-wrap${props.isDanger ? ' easy-email-tool-danger' : ''}`}
    >
      <style>
        {`
        .easy-email-tool-item-wrap .easy-email-tool-btn {
          color: rgba(255,255,255,0.65);
          background: transparent;
          height: 24px;
          width: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          pointer-events: auto;
          font-size: 13px;
          border-radius: 4px;
          transition: color 0.15s, background 0.15s;
        }
        .easy-email-tool-item-wrap .easy-email-tool-btn:hover {
          color: #fff;
          background: rgba(255,255,255,0.12);
        }
        .easy-email-tool-item-wrap.easy-email-tool-danger .easy-email-tool-btn:hover {
          color: #ff6b6b;
          background: rgba(255,80,80,0.15);
        }
        .easy-email-tool-item-wrap .easy-email-tooltip {
          display: none;
          position: absolute;
          top: calc(100% + 5px);
          left: 50%;
          transform: translateX(-50%);
          background: rgba(22,20,17,0.92);
          color: #fff;
          font-size: 10px;
          line-height: 1.4;
          padding: 2px 7px;
          border-radius: 4px;
          white-space: nowrap;
          pointer-events: none;
          z-index: 9999;
          font-family: Inter, sans-serif;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        }
        .easy-email-tool-item-wrap:hover .easy-email-tooltip {
          display: block;
        }
      `}
      </style>
      <div
        onClick={props.onClick}
        className={classnames('iconfont', props.iconName, 'easy-email-tool-btn')}
      />
      {props.title && <span className='easy-email-tooltip'>{props.title}</span>}
    </div>
  );
}
