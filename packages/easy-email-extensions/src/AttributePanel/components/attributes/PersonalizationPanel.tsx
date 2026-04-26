import React, { useCallback, useState } from 'react';
import { getShadowRoot, useFocusBlockLayout } from '@go-mailer/easy-email-editor';
import { usePersonalization } from '@extensions/hooks/usePersonalization';
import { useSelectionRange } from '@extensions/AttributePanel/hooks/useSelectionRange';
import { Select } from '@arco-design/web-react';

export function PersonalizationPanel({
  onChange,
}: {
  onChange?: (html: string) => void;
}) {
  const { personalizations } = usePersonalization();
  const { selectionRange, restoreRange } = useSelectionRange();
  const { focusBlockNode } = useFocusBlockLayout();
  const [value, setValue] = useState<string | undefined>(undefined);

  const insert = useCallback(
    (val: string) => {
      setValue(undefined);
      if (!selectionRange) return;
      if (!focusBlockNode?.contains(selectionRange.commonAncestorContainer)) return;

      restoreRange(selectionRange);
      document.execCommand('insertText', false, val);

      const editable = getShadowRoot().activeElement;
      if (editable?.getAttribute('contenteditable') === 'true') {
        onChange?.(editable.innerHTML || '');
      }
    },
    [selectionRange, restoreRange, focusBlockNode, onChange],
  );

  if (!personalizations || personalizations.length === 0) return null;

  return (
    <Select
      value={value}
      placeholder={t('+ Add personalization')}
      onChange={insert}
      style={{ width: '100%' }}
    >
      {personalizations.map(item => (
        <Select.Option
          key={String(item.value)}
          value={String(item.value)}
        >
          {item.label}
        </Select.Option>
      ))}
    </Select>
  );
}
