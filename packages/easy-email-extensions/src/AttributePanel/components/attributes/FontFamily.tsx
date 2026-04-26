import React, { useMemo } from 'react';
import { useFocusIdx } from '@go-mailer/easy-email-editor';
import { SelectField } from '../../../components/Form';
import { useFontFamily } from '@extensions/hooks/useFontFamily';

export function FontFamily({ name }: { name?: string }) {
  const { focusIdx } = useFocusIdx();
  const { fontList } = useFontFamily();

  return useMemo(() => {
    return (
      <SelectField
        style={{ minWidth: 100, flex: 1 }}
        showSearch
        label={t('Font')}
        name={name || `${focusIdx}.attributes.font-family`}
        options={fontList}
      />
    );
  }, [focusIdx, fontList, name]);
}
