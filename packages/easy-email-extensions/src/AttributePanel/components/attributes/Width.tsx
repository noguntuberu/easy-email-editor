import React, { useCallback } from 'react';
import { SliderField } from '../../../components/Form';
import { useFocusIdx, useBlock } from '@go-mailer/easy-email-editor';
import { BasicType, getParentByIdx } from '@go-mailer/easy-email-core';
import { UseFieldConfig } from 'react-final-form';
import { percentAdapter, sliderAdapter } from '../adapter';

export function Width({
  inline = false,
  config,
  pixelMode = false,
}: {
  inline?: boolean;
  config?: UseFieldConfig<any>;
  /** Store as px (0–600) and display as % of 600px. Default is % storage (0–100%). */
  pixelMode?: boolean;
}) {
  const { focusIdx } = useFocusIdx();
  const { focusBlock, values } = useBlock();
  const parentType = getParentByIdx(values, focusIdx)?.type;

  const resolvedConfig = config ?? (pixelMode ? sliderAdapter : percentAdapter);

  const validate = useCallback(
    (val: string): string | undefined => {
      if (focusBlock?.type === BasicType.COLUMN && parentType === BasicType.GROUP) {
        return /(\d)*%/.test(val)
          ? undefined
          : t('Column inside a group must have a width in percentage, not in pixel');
      }
      return undefined;
    },
    [focusBlock?.type, parentType],
  );

  return (
    <SliderField
      validate={validate}
      label={t('Width')}
      inline={inline}
      name={`${focusIdx}.attributes.width`}
      value_type='number'
      config={resolvedConfig}
      max={pixelMode ? 600 : 100}
      percentMode={!pixelMode}
      pixelMax={600}
    />
  );
}
