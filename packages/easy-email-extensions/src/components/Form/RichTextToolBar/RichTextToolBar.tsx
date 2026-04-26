import React from 'react';
import { createPortal } from 'react-dom';
import {
  getPluginElement,
  RICH_TEXT_BAR_ID,
  useEditorContext,
} from '@go-mailer/easy-email-editor';
import { Tools } from './components/Tools';
import styleText from './shadow-dom.scss?inline';

export function RichTextToolBar(props: { onChange: (s: string) => void }) {
  const { initialized } = useEditorContext();
  const root = initialized && getPluginElement();

  if (!root) return null;

  return (
    <>
      {createPortal(
        <>
          <style dangerouslySetInnerHTML={{ __html: styleText }} />
          <div
            id={RICH_TEXT_BAR_ID}
            style={{
              transform: 'translate(0,0)',
              padding: '5px 10px',
              boxSizing: 'border-box',
              position: 'absolute',
              left: 8,
              top: 0,
              zIndex: 100,
              width: 'calc(100% - 16px)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                background: '#ffffff',
                boxShadow: '0 2px 12px rgba(26,24,20,0.12)',
                borderBottom: '1px solid rgba(26,24,20,0.07)',
                height: '100%',
                width: '100%',
                left: 0,
                top: 0,
              }}
            />

            <Tools onChange={props.onChange} />
          </div>
        </>,
        root,
      )}
    </>
  );
}
