import React from 'react';
import { useFocusIdx } from '@go-mailer/easy-email-editor';
import { useField } from 'react-final-form';

const ALIGN_OPTIONS = [
  {
    value: 'left',
    label: 'Align left',
    icon: (
      <svg
        width='15'
        height='13'
        viewBox='0 0 15 13'
        fill='none'
      >
        <rect
          x='0'
          y='0'
          width='15'
          height='2'
          rx='1'
          fill='currentColor'
        />
        <rect
          x='0'
          y='5.5'
          width='10'
          height='2'
          rx='1'
          fill='currentColor'
        />
        <rect
          x='0'
          y='11'
          width='13'
          height='2'
          rx='1'
          fill='currentColor'
        />
      </svg>
    ),
  },
  {
    value: 'center',
    label: 'Align center',
    icon: (
      <svg
        width='15'
        height='13'
        viewBox='0 0 15 13'
        fill='none'
      >
        <rect
          x='0'
          y='0'
          width='15'
          height='2'
          rx='1'
          fill='currentColor'
        />
        <rect
          x='2.5'
          y='5.5'
          width='10'
          height='2'
          rx='1'
          fill='currentColor'
        />
        <rect
          x='1'
          y='11'
          width='13'
          height='2'
          rx='1'
          fill='currentColor'
        />
      </svg>
    ),
  },
  {
    value: 'right',
    label: 'Align right',
    icon: (
      <svg
        width='15'
        height='13'
        viewBox='0 0 15 13'
        fill='none'
      >
        <rect
          x='0'
          y='0'
          width='15'
          height='2'
          rx='1'
          fill='currentColor'
        />
        <rect
          x='5'
          y='5.5'
          width='10'
          height='2'
          rx='1'
          fill='currentColor'
        />
        <rect
          x='2'
          y='11'
          width='13'
          height='2'
          rx='1'
          fill='currentColor'
        />
      </svg>
    ),
  },
  {
    value: 'justify',
    label: 'Justify',
    icon: (
      <svg
        width='15'
        height='13'
        viewBox='0 0 15 13'
        fill='none'
      >
        <rect
          x='0'
          y='0'
          width='15'
          height='2'
          rx='1'
          fill='currentColor'
        />
        <rect
          x='0'
          y='5.5'
          width='15'
          height='2'
          rx='1'
          fill='currentColor'
        />
        <rect
          x='0'
          y='11'
          width='15'
          height='2'
          rx='1'
          fill='currentColor'
        />
      </svg>
    ),
  },
] as const;

export function Align({ inline }: { inline?: boolean }) {
  const { focusIdx } = useFocusIdx();
  const { input } = useField(`${focusIdx}.attributes.align`, { parse: v => v });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <span
        style={{
          fontSize: 11,
          fontWeight: 500,
          color: '#6b6660',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        {t('Align')}
      </span>
      <div
        style={{
          display: 'inline-flex',
          background: '#f7f5f2',
          borderRadius: 8,
          padding: 3,
          gap: 2,
        }}
      >
        {ALIGN_OPTIONS.map(opt => {
          const active = input.value === opt.value;
          return (
            <button
              key={opt.value}
              type='button'
              title={opt.label}
              onClick={() => input.onChange(opt.value)}
              style={{
                flex: 1,
                height: 28,
                border: 'none',
                borderRadius: 6,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: active ? '#fff' : 'transparent',
                color: active ? '#6366f1' : '#6b6660',
                boxShadow: active ? '0 1px 4px rgba(26,24,20,0.10)' : 'none',
                transition: 'background 0.12s, color 0.12s, box-shadow 0.12s',
              }}
              onMouseEnter={e => {
                if (!active)
                  (e.currentTarget as HTMLButtonElement).style.background =
                    'rgba(26,24,20,0.05)';
              }}
              onMouseLeave={e => {
                if (!active)
                  (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
              }}
            >
              {opt.icon}
            </button>
          );
        })}
      </div>
    </div>
  );
}
