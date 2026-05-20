import React, { useMemo } from 'react';
import { NumberField, TextField } from '../../../components/Form';
import { useFocusIdx, Stack } from '@go-mailer/easy-email-editor';

export function Decoration() {
  const { focusIdx } = useFocusIdx();

  return useMemo(() => {
    return (
      <Stack
        key={focusIdx}
        vertical
        spacing='extraTight'
      >
        <span style={{ fontSize: 11, fontWeight: 500, color: '#6b6660', fontFamily: 'Inter, DM Sans, sans-serif', letterSpacing: '0.01em' }}>
          {t('Decoration')}
        </span>
        <TextField
          label={t('Radius')}
          name={`${focusIdx}.attributes.borderRadius`}
          inline
        />
        <TextField
          label={t('Border')}
          name={`${focusIdx}.attributes.border`}
          inline
        />
        <NumberField
          label={t('Opacity')}
          max={1}
          min={0}
          step={0.1}
          name={`${focusIdx}.attributes.opacity`}
          inline
        />
      </Stack>
    );
  }, [focusIdx]);
}
