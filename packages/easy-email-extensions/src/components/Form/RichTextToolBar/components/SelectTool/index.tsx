import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { RICH_TEXT_BAR_ID } from '@go-mailer/easy-email-editor';

export interface SelectOption {
  value: string;
  label: string;
  /** Optional style applied to the option row so it previews how it renders. */
  style?: React.CSSProperties;
}

export interface SelectToolProps {
  options: SelectOption[];
  placeholder: string;
  width: number;
  onChange: (value: string) => void;
}

const TRIGGER_STYLE: React.CSSProperties = {
  height: 26,
  padding: '0 18px 0 7px',
  border: '1px solid rgba(26,24,20,0.12)',
  borderRadius: 6,
  background: '#f7f5f2',
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='5'%3E%3Cpath d='M0 0l4 5 4-5z' fill='%23999'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 5px center',
  backgroundSize: '7px 4px',
  fontSize: 12,
  fontFamily: "'Inter','DM Sans',-apple-system,sans-serif",
  color: '#3d3a35',
  cursor: 'pointer',
  outline: 'none',
  boxSizing: 'border-box',
  textAlign: 'left',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  flexShrink: 0,
};

export function SelectTool({ options, placeholder, width, onChange }: SelectToolProps) {
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState(placeholder);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  const handleOpen = useCallback(() => {
    if (triggerRef.current) {
      const r = triggerRef.current.getBoundingClientRect();
      setPos({ top: r.bottom + 2, left: r.left });
    }
    setOpen(o => !o);
  }, []);

  // Close on outside mousedown (stopPropagation on the list prevents this from
  // firing when clicking inside the dropdown)
  useEffect(() => {
    if (!open) return;
    const handler = () => setOpen(false);
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        tabIndex={-1}
        onMouseDown={e => e.preventDefault()}
        onClick={handleOpen}
        style={{ ...TRIGGER_STYLE, width }}
      >
        {label}
      </button>
      {open &&
        createPortal(
          <ul
            onMouseDown={e => {
              e.preventDefault();
              e.stopPropagation();
            }}
            style={{
              // position:fixed escapes parent overflow:hidden (including .stage)
              // but parent transform/filter/perspective would break this — richTextBar has none
              position: 'fixed',
              top: pos.top,
              left: pos.left,
              // Grow to fit the longest option (so labels never wrap), but stay
              // at least as wide as the trigger.
              minWidth: width,
              width: 'max-content',
              maxWidth: '90vw',
              maxHeight: 240,
              overflowY: 'auto',
              margin: 0,
              padding: '3px 0',
              listStyle: 'none',
              background: '#fff',
              border: '1px solid rgba(26,24,20,0.12)',
              borderRadius: 6,
              boxShadow: '0 4px 16px rgba(26,24,20,0.12)',
              zIndex: 99999,
              fontSize: 12,
              fontFamily: "'Inter','DM Sans',-apple-system,sans-serif",
              color: '#3d3a35',
            }}
          >
            {options.map(opt => (
              <li
                key={opt.value}
                onMouseDown={e => e.preventDefault()}
                onClick={() => {
                  onChange(opt.value);
                  setLabel(opt.label);
                  setOpen(false);
                }}
                style={{
                  padding: '4px 10px',
                  cursor: 'pointer',
                  lineHeight: 1.2,
                  whiteSpace: 'nowrap',
                  ...opt.style,
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#f0ece8')}
                onMouseLeave={e => (e.currentTarget.style.background = '')}
              >
                {opt.label}
              </li>
            ))}
          </ul>,
          // Portal into richTextBar so RichTextField's window-click handler
          // sees this as an "inside toolbar" click and doesn't close the toolbar.
          // position:fixed means it visually escapes any overflow clipping.
          document.getElementById(RICH_TEXT_BAR_ID) ?? document.body,
        )}
    </>
  );
}
