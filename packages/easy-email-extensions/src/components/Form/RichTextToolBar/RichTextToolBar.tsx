import React from 'react';
import { createPortal } from 'react-dom';
import {
  RICH_TEXT_BAR_ID,
  useEditorContext,
} from '@go-mailer/easy-email-editor';
import { Tools } from './components/Tools';
import styleText from './shadow-dom.scss?inline';
import { RICH_TEXT_TOOLBAR_SLOT_ID } from '@extensions/constants';

export function RichTextToolBar(props: { onChange: (s: string) => void }) {
  const { initialized } = useEditorContext();
  const slot = initialized ? document.getElementById(RICH_TEXT_TOOLBAR_SLOT_ID) : null;

  if (!slot) return null;

  return createPortal(
    <>
      <style dangerouslySetInnerHTML={{ __html: styleText }} />
      <div
        id={RICH_TEXT_BAR_ID}
        style={{
          width: '100%',
          padding: '5px 8px',
          boxSizing: 'border-box',
          background: '#ffffff',
          borderRadius: 14,
          boxShadow: '0 8px 16px -6px rgba(26,24,20,0.18)',
          marginBottom: 0,
        }}
      >
        <Tools onChange={props.onChange} />
      </div>
    </>,
    slot,
  );
}
