import React from 'react';
import { SelectTool } from '../SelectTool';

export interface HeadingProps {
  execCommand: (cmd: string, value: any) => void;
  getPopupContainer: () => HTMLElement;
}

const HEADING_OPTIONS = [
  { value: 'P', label: 'Paragraph', style: { fontSize: 13, fontWeight: 400 } },
  { value: 'H1', label: 'Heading 1', style: { fontSize: 26, fontWeight: 700 } },
  { value: 'H2', label: 'Heading 2', style: { fontSize: 22, fontWeight: 700 } },
  { value: 'H3', label: 'Heading 3', style: { fontSize: 18, fontWeight: 700 } },
  { value: 'H4', label: 'Heading 4', style: { fontSize: 16, fontWeight: 700 } },
  { value: 'H5', label: 'Heading 5', style: { fontSize: 14, fontWeight: 700 } },
  { value: 'H6', label: 'Heading 6', style: { fontSize: 12, fontWeight: 700 } },
];

export function Heading({ execCommand }: HeadingProps) {
  return (
    <SelectTool
      placeholder={t('Heading')}
      width={106}
      options={HEADING_OPTIONS}
      onChange={val => execCommand('formatBlock', val)}
    />
  );
}
