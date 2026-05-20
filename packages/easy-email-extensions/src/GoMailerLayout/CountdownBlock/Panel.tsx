import React, { useEffect, useRef, useState } from 'react';
import { useFocusIdx, useBlock } from '@go-mailer/easy-email-editor';
import { AttributesPanelWrapper } from '../../AttributePanel/components/attributes/AttributesPanelWrapper';
import { Width } from '../../AttributePanel/components/attributes/Width';
import { Height } from '../../AttributePanel/components/attributes/Height';
import { Padding } from '../../AttributePanel/components/attributes/Padding';
import { CollapseWrapper } from '../../AttributePanel/components/attributes/CollapseWrapper';
import { ColorPickerField, SelectField, TextField } from '../../components/Form';
import { Collapse, Space } from '@arco-design/web-react';
import { useField } from 'react-final-form';
import { fetchCountdownGif } from './index';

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

function CountdownPreview({ focusIdx }: { focusIdx: string }) {
  const { focusBlock, change } = useBlock();
  const endDate: string = focusBlock?.attributes?.endDate || '';
  const cachedGifUrl: string = focusBlock?.attributes?.gifUrl || '';

  const [previewUrl, setPreviewUrl] = useState(cachedGifUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!endDate) {
      setPreviewUrl('');
      return;
    }
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setLoading(true);
    setError('');

    fetchCountdownGif(endDate)
      .then(url => {
        if (ctrl.signal.aborted) return;
        setPreviewUrl(url);
        change(`${focusIdx}.attributes.gifUrl`, url);
      })
      .catch(err => {
        if (ctrl.signal.aborted) return;
        setError(err?.message || 'Failed to load countdown');
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false);
      });

    return () => ctrl.abort();
  }, [endDate]);

  if (!endDate) {
    return (
      <div style={{ textAlign: 'center', color: '#b5b1ac', fontSize: 12, padding: '12px 0' }}>
        Set a deadline to preview the countdown.
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', color: '#b5b1ac', fontSize: 12, padding: '16px 0' }}>
        Loading preview…
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', color: '#dc2626', fontSize: 12, padding: '12px 0' }}>
        {error}
      </div>
    );
  }

  if (!previewUrl) return null;

  return (
    <div style={{ width: '100%', borderRadius: 6, overflow: 'hidden', background: '#f4f2ef' }}>
      <img
        src={previewUrl}
        alt='Countdown preview'
        style={{ width: '100%', display: 'block' }}
        key={previewUrl}
      />
    </div>
  );
}

export function CountdownPanel() {
  const { focusIdx } = useFocusIdx();

  return (
    <AttributesPanelWrapper style={{ padding: 0 }}>
      <CollapseWrapper defaultActiveKey={['preview', 'schedule', 'style', 'dimension', 'link']}>
        <Collapse.Item
          name='preview'
          header={t('Preview')}
        >
          <CountdownPreview focusIdx={focusIdx} />
        </Collapse.Item>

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
