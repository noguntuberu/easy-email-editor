import React, { useCallback } from 'react';
import { Slider } from '@arco-design/web-react';
import { cloneDeep } from 'lodash';
import { useBlock } from '@go-mailer/easy-email-editor';
import { BasicType, IBlockData } from '@go-mailer/easy-email-core';

function getGapColumns(block: IBlockData | null): IBlockData[] {
  if (!block) return [];
  // Group: columns are the direct children.
  if (block.type === BasicType.GROUP) {
    return block.children.filter(child => child.type === BasicType.COLUMN);
  }
  // Section / Wrapper: columns may be wrapped in a single Group (noWrap mode).
  if (block.children.length === 1 && block.children[0].type === BasicType.GROUP) {
    return block.children[0].children.filter(child => child.type === BasicType.COLUMN);
  }
  return block.children.filter(child => child.type === BasicType.COLUMN);
}

export function ColumnGap() {
  const { focusBlock, setFocusBlock } = useBlock();
  const columnGap: number = focusBlock?.data?.value?.columnGap ?? 0;

  const onChange = useCallback(
    (value?: number) => {
      if (!focusBlock) return;
      const gap = Math.max(0, value || 0);
      const half = gap / 2;
      // Immutable update: clone the whole focused subtree so react-final-form
      // detects new references on the nested column blocks and re-renders.
      const nextBlock = cloneDeep(focusBlock);
      const columns = getGapColumns(nextBlock);

      columns.forEach((column, index) => {
        const attrs = column.attributes as Record<string, string>;
        if (gap <= 0) {
          delete attrs['padding-left'];
          delete attrs['padding-right'];
          return;
        }
        attrs['padding-left'] = index === 0 ? '0px' : `${half}px`;
        attrs['padding-right'] = index === columns.length - 1 ? '0px' : `${half}px`;
      });

      if (!nextBlock.data) nextBlock.data = { value: {} };
      if (!nextBlock.data.value) nextBlock.data.value = {};
      nextBlock.data.value.columnGap = gap;
      setFocusBlock(nextBlock);
    },
    [focusBlock, setFocusBlock],
  );

  return (
    <>
      <label style={{ width: '100%', display: 'flex' }}>
        <div style={{ flex: 1 }}>{t('Column gap')}</div>
        <div style={{ color: 'var(--color-text-3)' }}>{columnGap}px</div>
      </label>
      <Slider
        style={{ width: '100%' }}
        min={0}
        max={100}
        step={1}
        value={columnGap}
        onChange={value => onChange(value as number)}
      />
    </>
  );
}
