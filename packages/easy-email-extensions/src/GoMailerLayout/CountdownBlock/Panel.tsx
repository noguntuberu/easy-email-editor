import React from 'react';
import { useFocusIdx } from '@go-mailer/easy-email-editor';
import { AttributesPanelWrapper } from '../../AttributePanel/components/attributes/AttributesPanelWrapper';
import { Width } from '../../AttributePanel/components/attributes/Width';
import { Height } from '../../AttributePanel/components/attributes/Height';
import { Padding } from '../../AttributePanel/components/attributes/Padding';
import { CollapseWrapper } from '../../AttributePanel/components/attributes/CollapseWrapper';
import { ColorPickerField, SelectField, TextField } from '../../components/Form';
import { Collapse, Space } from '@arco-design/web-react';
import { useField } from 'react-final-form';

const TIMEZONE_OPTIONS = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Toronto',
  'America/Vancouver',
  'America/Sao_Paulo',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Moscow',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Australia/Sydney',
].map(tz => ({ label: tz, value: tz }));

const FORMAT_OPTIONS = [
  { label: 'Days · Hours · Minutes · Seconds', value: 'DHMS' },
  { label: 'Hours · Minutes · Seconds', value: 'HMS' },
  { label: 'Minutes · Seconds', value: 'MS' },
];

function DateTimeField({ name }: { name: string }) {
  const { input } = useField(name, { parse: v => v });

  return (
    <div>
      <label style={{ fontSize: 11, fontWeight: 500, color: '#6b6660', display: 'block', marginBottom: 3 }}>
        End date &amp; time
      </label>
      <input
        type='datetime-local'
        value={input.value || ''}
        onChange={e => input.onChange(e.target.value)}
        style={{
          width: '100%',
          height: 32,
          padding: '0 8px',
          border: '1px solid rgba(26,24,20,0.14)',
          borderRadius: 7,
          fontSize: 13,
          background: '#f7f5f2',
          color: '#1a1814',
          boxSizing: 'border-box',
          outline: 'none',
        }}
      />
    </div>
  );
}

export function CountdownPanel() {
  const { focusIdx } = useFocusIdx();

  return (
    <AttributesPanelWrapper style={{ padding: 0 }}>
      <CollapseWrapper defaultActiveKey={['schedule', 'style', 'dimension', 'link']}>
        <Collapse.Item
          name='schedule'
          header={t('Schedule')}
        >
          <Space direction='vertical'>
            <DateTimeField name={`${focusIdx}.attributes.endDate`} />
            <SelectField
              label={t('Timezone')}
              name={`${focusIdx}.attributes.timezone`}
              options={TIMEZONE_OPTIONS}
            />
            <SelectField
              label={t('Format')}
              name={`${focusIdx}.attributes.format`}
              options={FORMAT_OPTIONS}
            />
          </Space>
        </Collapse.Item>

        <Collapse.Item
          name='style'
          header={t('Style')}
        >
          <Space direction='vertical'>
            <ColorPickerField
              label={t('Background')}
              name={`${focusIdx}.attributes.backgroundColor`}
            />
            <ColorPickerField
              label={t('Text color')}
              name={`${focusIdx}.attributes.textColor`}
            />
          </Space>
        </Collapse.Item>

        <Collapse.Item
          name='dimension'
          header={t('Dimension')}
        >
          <Space direction='vertical'>
            <Width pixelMode />
            <Height />
            <Padding showResetAll />
          </Space>
        </Collapse.Item>

        <Collapse.Item
          name='link'
          header={t('Link')}
        >
          <TextField
            label={t('Click URL')}
            name={`${focusIdx}.attributes.link`}
            placeholder='https://'
            helpText={t('Where to send recipients when they click the countdown.')}
          />
        </Collapse.Item>
      </CollapseWrapper>
    </AttributesPanelWrapper>
  );
}
