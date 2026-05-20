import React, { useEffect } from 'react';
import {
  ContentEditableType,
  DATA_CONTENT_EDITABLE_TYPE,
  getShadowRoot,
} from '@go-mailer/easy-email-editor';
import { useField, useForm } from 'react-final-form';

export interface InlineTextProps {
  idx: string;
  children?: React.ReactNode;
  onChange: (content: string) => void;
}

// Tags allowed to survive a rich-text paste. Everything else is unwrapped
// (children kept) or removed entirely.
const ALLOWED_TAGS = new Set(['p', 'br', 'strong', 'b', 'em', 'i', 'u', 'a', 'ul', 'ol', 'li', 'span']);

function processNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent || '';
  if (node.nodeType !== Node.ELEMENT_NODE) return '';

  const el = node as Element;
  const tag = el.tagName.toLowerCase();
  const children = Array.from(el.childNodes).map(processNode).join('');

  if (!ALLOWED_TAGS.has(tag)) return children; // strip tag, keep content

  let attrs = '';
  if (tag === 'a') {
    const href = el.getAttribute('href') || '';
    if (href.startsWith('http') || href.startsWith('mailto:')) {
      attrs = ` href="${href}" target="_blank"`;
    }
  }

  if (tag === 'br') return '<br>';
  return `<${tag}${attrs}>${children}</${tag}>`;
}

function sanitizePastedHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script,style,meta,link,iframe,object,embed').forEach(el => el.remove());
  return Array.from(doc.body.childNodes).map(processNode).join('');
}

export function InlineText({ idx, onChange, children }: InlineTextProps) {
  const {
    mutators: { setFieldTouched },
  } = useForm();

  useField(idx); // setFieldTouched will be work while register field,

  useEffect(() => {
    const shadowRoot = getShadowRoot();

    const onPaste = (e: ClipboardEvent) => {
      if (!(e.target instanceof Element) || !e.target.getAttribute('contenteditable'))
        return;
      e.preventDefault();

      const contentEditableType = e.target.getAttribute(DATA_CONTENT_EDITABLE_TYPE);

      if (contentEditableType === ContentEditableType.RichText) {
        const html = e.clipboardData?.getData('text/html') || '';
        const plain = e.clipboardData?.getData('text/plain') || '';
        const content = html ? sanitizePastedHtml(html) : plain;
        document.execCommand('insertHTML', false, content);
        onChange((e.target as Element).innerHTML || '');
        return;
      }

      // Plain-text elements: strip everything
      const text = e.clipboardData?.getData('text/plain') || '';
      document.execCommand('insertHTML', false, text);
      if (contentEditableType === ContentEditableType.Text) {
        onChange((e.target as Element).textContent?.trim() || '');
      }
    };

    const onInput = (e: Event) => {
      if (e.target instanceof Element && e.target.getAttribute('contenteditable')) {
        const contentEditableType = e.target.getAttribute(DATA_CONTENT_EDITABLE_TYPE);
        if (contentEditableType === ContentEditableType.RichText) {
          onChange(e.target.innerHTML || '');
        } else if (contentEditableType === ContentEditableType.Text) {
          onChange(e.target.textContent?.trim() || '');
        }
      }
    };

    shadowRoot.addEventListener('paste', onPaste as any, true);
    shadowRoot.addEventListener('input', onInput);

    return () => {
      shadowRoot.removeEventListener('paste', onPaste as any, true);
      shadowRoot.removeEventListener('input', onInput);
    };
  }, [onChange, setFieldTouched]);

  return <>{children}</>;
}
