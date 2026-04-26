import {
  IconFont,
  useBlock,
  useEditorProps,
  useFocusIdx,
} from '@go-mailer/easy-email-editor';
import { useAddToCollection } from '@extensions/hooks/useAddToCollection';
import { getParentIdx } from '@go-mailer/easy-email-core';
import React from 'react';
import { ToolItem } from './ToolItem';

export function BasicTools() {
  const { copyBlock, removeBlock } = useBlock();
  const { focusIdx, setFocusIdx } = useFocusIdx();
  const { modal, setModalVisible } = useAddToCollection();
  const { onAddCollection } = useEditorProps();

  const handleAddToCollection = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setModalVisible(true);
  };

  const handleCopy: React.MouseEventHandler<any> = ev => {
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

  return (
    <div style={{ marginRight: 40 }}>
      <span
        style={{
          position: 'relative',
          marginRight: 10,
          color: '#9d9791',
          fontFamily: '-apple-system, BlinkMacSystemFont, San Francisco, Segoe UI',
          fontSize: 11,
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
        }}
      >
        Text
      </span>
      <ToolItem
        onClick={handleSelectParent}
        title={t('Select parent block')}
        icon={<IconFont iconName='icon-back-parent' />}
      />
      <ToolItem
        onClick={handleCopy}
        title={t('Copy')}
        icon={<IconFont iconName='icon-copy' />}
      />
      {onAddCollection && (
        <ToolItem
          onClick={handleAddToCollection}
          title={t('Add to collection')}
          icon={<IconFont iconName='icon-collection' />}
        />
      )}
      <ToolItem
        onClick={handleDelete}
        title={t('Delete')}
        icon={<IconFont iconName='icon-delete' />}
      />
      {modal}
    </div>
  );
}
