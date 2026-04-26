import React, { useRef, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { Message } from '@arco-design/web-react';

interface GoMailerBarProps {
  templateName: string;
  onExportMJML: () => void;
  onExportHTML: () => void;
  onExportJSON: () => void;
  onSave: () => void;
}

const FONT = "'Inter', 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif";

const bar: React.CSSProperties = {
  height: 54,
  background: 'rgba(252,250,248,0.97)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  borderBottom: '1px solid rgba(26,24,20,0.07)',
  display: 'flex',
  alignItems: 'center',
  padding: '0 16px',
  gap: 8,
  flexShrink: 0,
  position: 'relative',
  zIndex: 10,
  fontFamily: FONT,
};

const sep: React.CSSProperties = {
  width: 1,
  height: 16,
  background: 'rgba(26,24,20,0.10)',
  flexShrink: 0,
  margin: '0 4px',
};

const nameInput: React.CSSProperties = {
  fontFamily: FONT,
  fontSize: 13,
  fontWeight: 500,
  color: '#1a1814',
  background: 'transparent',
  border: 'none',
  outline: 'none',
  borderRadius: 6,
  padding: '4px 6px',
  transition: 'background 0.15s',
  maxWidth: 220,
  letterSpacing: '-0.1px',
};

const pill = (primary = false): React.CSSProperties => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 5,
  fontFamily: FONT,
  fontSize: 12,
  fontWeight: primary ? 600 : 500,
  padding: '0 14px',
  height: 30,
  borderRadius: 100,
  border: primary ? 'none' : '1px solid rgba(26,24,20,0.12)',
  cursor: 'pointer',
  transition: 'all 0.15s',
  background: primary ? '#1a1814' : 'transparent',
  color: primary ? '#ffffff' : '#5a5650',
  whiteSpace: 'nowrap' as const,
  letterSpacing: '0.01em',
});

const iconBtn: React.CSSProperties = {
  width: 30,
  height: 30,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: 'none',
  background: 'transparent',
  borderRadius: 8,
  cursor: 'pointer',
  color: '#5a5650',
  transition: 'background 0.12s, color 0.12s',
  flexShrink: 0,
};

const IcoBack = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const IcoChevron = () => (
  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
    <path d="M2.5 4L5 6.5 7.5 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function GoMailerBar({
  templateName,
  onExportMJML,
  onExportHTML,
  onExportJSON,
  onSave,
}: GoMailerBarProps) {
  const history = useHistory();
  const [sending, setSending] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  const handleSend = () => {
    setSending(true);
    onSave();
    setTimeout(() => {
      setSending(false);
      Message.success('Saved successfully.');
    }, 800);
  };

  return (
    <header style={bar}>
      <button
        style={iconBtn}
        onClick={() => history.push('/')}
        title="Back to templates"
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(26,24,20,0.06)'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
      >
        <IcoBack />
      </button>

      <div style={{
        fontFamily: "'Fraunces', Georgia, serif",
        fontWeight: 500,
        fontSize: 15,
        color: '#1a1814',
        letterSpacing: '-0.3px',
        flexShrink: 0,
        marginLeft: 2,
        lineHeight: 1,
      }}>
        Go<em style={{ color: '#6366f1', fontStyle: 'normal' }}>{'\u00b7'}</em>Mailer
      </div>

      <div style={sep} />

      <input
        style={nameInput}
        defaultValue={templateName}
        spellCheck={false}
        onFocus={e => { (e.target as HTMLInputElement).style.background = 'rgba(26,24,20,0.05)'; }}
        onBlur={e => { (e.target as HTMLInputElement).style.background = 'transparent'; }}
      />

      <div style={{ flex: 1 }} />

      <div style={{ position: 'relative' }} ref={exportRef}>
        <button
          style={pill()}
          onClick={() => setExportOpen(v => !v)}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(26,24,20,0.05)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
        >
          Export <IcoChevron />
        </button>
        {exportOpen && (
          <div style={{
            position: 'absolute', top: 'calc(100% + 6px)', right: 0,
            background: '#ffffff',
            borderRadius: 12,
            boxShadow: '0 8px 32px rgba(26,24,20,0.13), 0 1px 4px rgba(26,24,20,0.06)',
            border: '1px solid rgba(26,24,20,0.07)',
            minWidth: 160,
            overflow: 'hidden',
            zIndex: 9999,
            padding: '4px 0',
          }}>
            {([
              ['Export MJML', onExportMJML],
              ['Export HTML', onExportHTML],
              ['Export JSON', onExportJSON],
            ] as [string, () => void][]).map(([label, fn]) => (
              <button
                key={label}
                onClick={() => { fn(); setExportOpen(false); }}
                style={{
                  display: 'block', width: '100%',
                  padding: '8px 16px',
                  background: 'none', border: 'none', textAlign: 'left',
                  fontFamily: FONT, fontSize: 13, fontWeight: 400,
                  cursor: 'pointer', color: '#1a1814',
                  transition: 'background 0.1s',
                  letterSpacing: '0.01em',
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#f7f5f2'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'none'; }}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        style={pill()}
        onClick={onSave}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(26,24,20,0.05)'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
      >
        Save
      </button>

      <button
        style={{ ...pill(true), minWidth: 80, justifyContent: 'center' }}
        onClick={handleSend}
        disabled={sending}
        onMouseEnter={e => { if (!sending) (e.currentTarget as HTMLElement).style.background = '#2d2a26'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#1a1814'; }}
      >
        {sending ? 'Saving\u2026' : 'Save & Send'}
      </button>
    </header>
  );
}
