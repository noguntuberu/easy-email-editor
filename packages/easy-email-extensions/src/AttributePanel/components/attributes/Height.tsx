import React from 'react';
import { StepperField } from '../../../components/Form';
import { useFocusIdx } from '@go-mailer/easy-email-editor';
import { UseFieldConfig } from 'react-final-form';
import { sliderAdapter } from '../adapter';

export function Height({
  inline,
  config = sliderAdapter,
}: {
  inline?: boolean;
  config?: UseFieldConfig<any>;
}) {
  const { focusIdx } = useFocusIdx();

  return (
    <StepperField
      label={t('Height')}
      name={`${focusIdx}.attributes.height`}
      value_type='number'
      inline={inline}
      config={config}
    />
  );
}
