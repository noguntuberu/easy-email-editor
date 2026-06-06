import React, { useMemo } from 'react';
import { useFocusIdx, Stack } from '@go-mailer/easy-email-editor';
import { RadioGroupField } from '../../../components/Form';

const options = [
  {
    value: 'left',
    get label() {
      return t('Left');
    },
  },
  {
    value: 'center',
    get label() {
      return t('Center');
    },
  },
  {
    value: 'right',
    get label() {
      return t('Right');
    },
  },
  {
    value: 'justify',
    get label() {
      return t('Justify');
    },
  },
];

export function TextAlign({ name }: { name?: string }) {
  const { focusIdx } = useFocusIdx();

  return useMemo(() => {
    return (
      <Stack>
        <RadioGroupField
          label={t('Align')}
          name={name || `${focusIdx}.attributes.text-align`}
          options={options}
        />
      </Stack>
    );
  }, [focusIdx, name]);
}
