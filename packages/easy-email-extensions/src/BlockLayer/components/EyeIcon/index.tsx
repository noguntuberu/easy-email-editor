import { IconFont } from '@go-mailer/easy-email-editor';
import { BasicType } from '@go-mailer/easy-email-core';
import React from 'react';
import { IBlockDataWithId } from '../..';

export function EyeIcon({
  blockData,
  hidden,
  onToggleVisible,
}: {
  blockData: IBlockDataWithId;
  hidden?: boolean;
  onToggleVisible: (blockData: IBlockDataWithId, ev: React.MouseEvent) => void;
}) {
  if (hidden)
    return (
      <div style={{ visibility: 'hidden' }}>
        <IconFont iconName='icon-eye' />
      </div>
    );
  if (blockData.type === BasicType.PAGE) return null;
  if (!blockData.data) return null;

  return blockData.data.hidden ? (
    <IconFont
      onClick={ev => onToggleVisible(blockData, ev)}
      iconName='icon-eye-invisible'
    />
  ) : (
    <IconFont
      onClick={ev => onToggleVisible(blockData, ev)}
      iconName='icon-eye'
    />
  );
}
