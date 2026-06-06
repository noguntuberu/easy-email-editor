import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ColorPickerField,
  SelectField,
  SliderField,
  TextField,
} from '../../../components/Form';
import { ColorPicker } from '../../../components/Form/ColorPicker';
import { Select } from '../../../components/Form/Select';
import { useFocusIdx } from '@go-mailer/easy-email-editor';
import { Button, Grid, Input, Space, Tooltip } from '@arco-design/web-react';
import { useField, useForm } from 'react-final-form';
import { get } from 'lodash';
import { pixelAdapter } from '../adapter';

const borderStyleOptions = [
  { value: 'none', label: 'None' },
  { value: 'solid', label: 'Solid' },
  { value: 'dotted', label: 'Dotted' },
  { value: 'dashed', label: 'Dashed' },
  { value: 'double', label: 'Double' },
  { value: 'inset', label: 'Inset' },
  { value: 'groove', label: 'Groove' },
];

const BORDER_STYLE_KEYWORDS = [
  'none',
  'hidden',
  'solid',
  'dotted',
  'dashed',
  'double',
  'inset',
  'outset',
  'groove',
  'ridge',
];

const SIDES = ['top', 'right', 'bottom', 'left'] as const;

interface ParsedBorder {
  width: string;
  style: string;
  color: string;
}

function parseBorder(value?: string): ParsedBorder {
  const result: ParsedBorder = { width: '', style: '', color: '' };
  if (!value) return result;
  const tokens = String(value).trim().split(/\s+/);
  for (const tk of tokens) {
    if (BORDER_STYLE_KEYWORDS.includes(tk)) result.style = tk;
    else if (/^[\d.]+(px|em|rem|%)?$/.test(tk)) result.width = tk;
    else result.color = result.color ? `${result.color} ${tk}` : tk;
  }
  return result;
}

function composeBorder({ width, style, color }: ParsedBorder): string {
  if (!style || style === 'none') return '';
  return [width || '1px', style, color || '#000000'].join(' ');
}

const BorderSidesIcon = () => (
  <svg
    width='14'
    height='14'
    viewBox='0 0 14 14'
    fill='none'
    stroke='currentColor'
    strokeWidth='1.4'
  >
    <rect
      x='1.5'
      y='1.5'
      width='11'
      height='11'
      rx='1'
    />
    <path
      d='M1.5 7 H12.5'
      opacity='0.45'
    />
    <path
      d='M7 1.5 V12.5'
      opacity='0.45'
    />
  </svg>
);

function BorderSideField({ label, name }: { label: string; name: string }) {
  const { input } = useField<string>(name, { parse: v => v });
  const parsed = parseBorder(input.value);

  const update = useCallback(
    (patch: Partial<ParsedBorder>) => {
      const next = { ...parseBorder(input.value), ...patch };
      // If the user sets a size or color but hasn't picked a style yet, assume a
      // solid line so the change is immediately visible.
      if (
        (patch.width !== undefined || patch.color !== undefined) &&
        (!next.style || next.style === 'none')
      ) {
        next.style = 'solid';
      }
      input.onChange(composeBorder(next));
    },
    [input],
  );

  return (
    <Grid.Row
      gutter={4}
      align='center'
      style={{ marginBottom: 8 }}
    >
      <Grid.Col span={5}>
        <span style={{ fontSize: 12, color: 'var(--color-text-2)' }}>{label}</span>
      </Grid.Col>
      <Grid.Col span={8}>
        <Select
          value={parsed.style || 'none'}
          options={borderStyleOptions}
          onChange={value => update({ style: value })}
        />
      </Grid.Col>
      <Grid.Col span={6}>
        <Input
          value={pixelAdapter.format(parsed.width)}
          placeholder='1'
          suffix='px'
          onChange={value => {
            const width = pixelAdapter.parse(value);
            // Clearing the size removes the border on this side.
            if (!width) input.onChange('');
            else update({ width });
          }}
        />
      </Grid.Col>
      <Grid.Col
        span={5}
        style={{ display: 'flex', justifyContent: 'flex-end' }}
      >
        <ColorPicker
          label={label}
          showInput={false}
          value={parsed.color}
          onChange={value => update({ color: value })}
        />
      </Grid.Col>
    </Grid.Row>
  );
}

export function Border() {
  const { focusIdx } = useFocusIdx();
  const form = useForm();
  const prefix = `${focusIdx}.attributes`;

  const initialIndividual = useMemo(() => {
    const attrs = get(form.getState().values, prefix) || {};
    return SIDES.some(
      side => attrs[`border-${side}`] && attrs[`border-${side}`] !== 'none',
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusIdx]);

  const [individual, setIndividual] = useState(initialIndividual);

  // Re-sync the mode when switching to a different block (the panel instance can
  // be reused across blocks of the same type, so local state would otherwise stick).
  useEffect(() => {
    const attrs = get(form.getState().values, prefix) || {};
    setIndividual(
      SIDES.some(side => attrs[`border-${side}`] && attrs[`border-${side}`] !== 'none'),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusIdx]);

  const enableIndividual = useCallback(() => {
    const attrs = get(form.getState().values, prefix) || {};
    const combined = composeBorder({
      width: attrs['border-width'],
      style: attrs['border'],
      color: attrs['border-color'],
    });
    SIDES.forEach(side => {
      if (!attrs[`border-${side}`] && combined) {
        form.change(`${prefix}.border-${side}`, combined);
      }
    });
    form.change(`${prefix}.border`, undefined);
    form.change(`${prefix}.border-width`, undefined);
    form.change(`${prefix}.border-color`, undefined);
    setIndividual(true);
  }, [form, prefix]);

  const disableIndividual = useCallback(() => {
    const attrs = get(form.getState().values, prefix) || {};
    const source =
      attrs['border-top'] ||
      attrs['border-right'] ||
      attrs['border-bottom'] ||
      attrs['border-left'];
    const parsed = parseBorder(source);
    if (parsed.style) {
      form.change(`${prefix}.border`, parsed.style);
      form.change(`${prefix}.border-width`, parsed.width);
      form.change(`${prefix}.border-color`, parsed.color);
    }
    SIDES.forEach(side => form.change(`${prefix}.border-${side}`, undefined));
    setIndividual(false);
  }, [form, prefix]);

  const toggle = useCallback(() => {
    if (individual) disableIndividual();
    else enableIndividual();
  }, [individual, enableIndividual, disableIndividual]);

  return (
    <Space
      direction='vertical'
      style={{ width: '100%' }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span style={{ fontSize: 12, color: 'var(--color-text-2)' }}>
          {individual ? t('Each side') : t('All sides')}
        </span>
        <Tooltip
          content={
            individual ? t('Edit all sides together') : t('Edit each side individually')
          }
        >
          <Button
            size='mini'
            type={individual ? 'primary' : 'secondary'}
            icon={<BorderSidesIcon />}
            onClick={toggle}
          />
        </Tooltip>
      </div>

      {individual ? (
        <>
          <BorderSideField
            label={t('Top')}
            name={`${prefix}.border-top`}
          />
          <BorderSideField
            label={t('Right')}
            name={`${prefix}.border-right`}
          />
          <BorderSideField
            label={t('Bottom')}
            name={`${prefix}.border-bottom`}
          />
          <BorderSideField
            label={t('Left')}
            name={`${prefix}.border-left`}
          />
          <Grid.Row>
            <Grid.Col span={24}>
              <SliderField
                label={t('Radius')}
                name={`${prefix}.border-radius`}
                value_type='number'
                config={pixelAdapter}
              />
            </Grid.Col>
          </Grid.Row>
        </>
      ) : (
        <>
          <Grid.Row>
            <Grid.Col span={11}>
              <SelectField
                label={t('Style')}
                name={`${prefix}.border`}
                options={borderStyleOptions}
              />
            </Grid.Col>
            <Grid.Col
              offset={1}
              span={11}
            >
              <TextField
                label={t('Size')}
                quickchange
                name={`${prefix}.border-width`}
                config={pixelAdapter}
              />
            </Grid.Col>
          </Grid.Row>
          <Grid.Row>
            <Grid.Col span={11}>
              <ColorPickerField
                label={t('Color')}
                name={`${prefix}.border-color`}
              />
            </Grid.Col>
            <Grid.Col
              offset={1}
              span={11}
            >
              <SliderField
                label={t('Radius')}
                name={`${prefix}.border-radius`}
                value_type='number'
                config={pixelAdapter}
              />
            </Grid.Col>
          </Grid.Row>
        </>
      )}
    </Space>
  );
}
