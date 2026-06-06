import React from 'react';
import { useFontFamily } from '@extensions/hooks/useFontFamily';
import { SelectTool } from '../SelectTool';

export interface FontFamilyProps {
  execCommand: (cmd: string, value: any) => void;
  getPopupContainer: () => HTMLElement;
}

export function FontFamily({ execCommand }: FontFamilyProps) {
  const { fontList } = useFontFamily();

  const options = fontList.map(item => ({
    value: String(item.value),
    label: String(item.value),
  }));

  return (
    <SelectTool
      placeholder={t('Font')}
      width={126}
      options={options}
      onChange={val => execCommand('fontName', val)}
    />
  );
}
