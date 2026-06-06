import React, { useCallback, useEffect, useState } from 'react';
import { getShadowRoot } from '@go-mailer/easy-email-editor';
import { ToolItem } from '../ToolItem';

const DEFAULT_SIZE = 16;
const FONT_SIZE_MAP = [12, 13, 16, 18, 24, 32, 48];

function getFontSizeFromRange(range: Range | null): number {
  if (!range) return DEFAULT_SIZE;
  let el: HTMLElement | null =
    range.startContainer.nodeType === Node.TEXT_NODE
      ? (range.startContainer as Text).parentElement
      : (range.startContainer as HTMLElement);

  while (el) {
    if (el.style?.fontSize) {
      const px = parseFloat(el.style.fontSize);
      if (!isNaN(px) && px > 0) return Math.round(px);
    }
    if (el.tagName === 'FONT') {
      const n = parseInt(el.getAttribute('size') ?? '');
      if (n >= 1 && n <= 7) return FONT_SIZE_MAP[n - 1];
    }
    el = el.parentElement;
  }
  return DEFAULT_SIZE;
}

export interface FontSizeControlProps {
  selectionRange: Range | null;
  focusBlockNode: Element | null;
  restoreRange: (range: Range) => void;
  onChange: (html: string) => void;
}

export function FontSizeControl({
  selectionRange,
  focusBlockNode,
  restoreRange,
  onChange,
}: FontSizeControlProps) {
  const [inputValue, setInputValue] = useState(() =>
    String(getFontSizeFromRange(selectionRange)),
  );

  useEffect(() => {
    setInputValue(String(getFontSizeFromRange(selectionRange)));
  }, [selectionRange]);

  const applySize = useCallback(
    (px: number) => {
      if (!selectionRange) return;
      if (!focusBlockNode?.contains(selectionRange.commonAncestorContainer)) return;
      px = Math.max(1, Math.min(200, Math.round(px)));

      // Focus first so restoreRange's addRange isn't overridden by Chrome's
      // "restore last cursor position" behavior on re-focus
      const _anchor =
        selectionRange.startContainer.nodeType === Node.TEXT_NODE
          ? (selectionRange.startContainer as Text).parentElement
          : (selectionRange.startContainer as HTMLElement);
      let _ce: HTMLElement | null = _anchor;
      while (_ce && _ce.getAttribute('contenteditable') !== 'true') {
        _ce = _ce.parentElement;
      }
      _ce?.focus({ preventScroll: true });

      restoreRange(selectionRange);

      // Font-tag trick: apply size 7 as a unique marker, then find newly created
      // <font size="7"> elements and replace with inline style="font-size: Xpx"
      const shadowRoot = getShadowRoot();
      const existingSize7 = new Set(shadowRoot.querySelectorAll('font[size="7"]'));
      document.execCommand('fontSize', false, '7');
      shadowRoot.querySelectorAll('font[size="7"]').forEach(el => {
        if (!existingSize7.has(el)) {
          (el as HTMLElement).removeAttribute('size');
          (el as HTMLElement).style.fontSize = `${px}px`;
        }
      });

      const activeEl = shadowRoot.activeElement;
      if (activeEl?.getAttribute('contenteditable') === 'true') {
        onChange(activeEl.innerHTML || '');
      }
      setInputValue(String(px));
    },
    [selectionRange, focusBlockNode, restoreRange, onChange],
  );

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  }, []);

  const handleBlur = useCallback(() => {
    const px = parseInt(inputValue);
    if (!isNaN(px) && px > 0) applySize(px);
    else setInputValue(String(getFontSizeFromRange(selectionRange)));
  }, [inputValue, applySize, selectionRange]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const px = parseInt(inputValue);
        if (!isNaN(px) && px > 0) applySize(px);
      }
    },
    [inputValue, applySize],
  );

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
      <ToolItem
        title={t('Decrease font size')}
        icon={<span style={{ fontSize: 15, lineHeight: 1, userSelect: 'none' }}>−</span>}
        onClick={() => {
          const cur = parseInt(inputValue) || DEFAULT_SIZE;
          const next = Math.max(1, cur - 1);
          applySize(next);
          setInputValue(String(next));
        }}
      />
      <input
        value={inputValue}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        style={{
          width: 38,
          textAlign: 'center',
          fontSize: 12,
          fontFamily: "'Inter', 'DM Sans', -apple-system, sans-serif",
          border: '1px solid rgba(26,24,20,0.15)',
          borderRadius: 6,
          height: 24,
          padding: '0 4px',
          outline: 'none',
          background: '#f7f5f2',
          color: '#3d3a35',
          boxSizing: 'border-box',
        }}
        tabIndex={-1}
      />
      <ToolItem
        title={t('Increase font size')}
        icon={<span style={{ fontSize: 15, lineHeight: 1, userSelect: 'none' }}>+</span>}
        onClick={() => {
          const cur = parseInt(inputValue) || DEFAULT_SIZE;
          applySize(cur + 1);
          setInputValue(String(cur + 1));
        }}
      />
    </div>
  );
}
