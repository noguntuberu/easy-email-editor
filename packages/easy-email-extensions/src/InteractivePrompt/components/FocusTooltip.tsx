import React from 'react';

import { BasicType } from '@go-mailer/easy-email-core';
import { createPortal } from 'react-dom';
import {
  useBlock,
  useFocusIdx,
  BlockAvatarWrapper,
  useFocusBlockLayout,
} from '@go-mailer/easy-email-editor';
import { Toolbar } from './Toolbar';

export function FocusTooltip() {
  const { focusBlock } = useBlock();
  const { focusIdx } = useFocusIdx();
  const { focusBlockNode } = useFocusBlockLayout();
  const isPage = focusBlock?.type === BasicType.PAGE;

  if (!focusBlockNode || !focusBlock) return null;

  return (
    <>
      {createPortal(
        <div
          id='easy-email-extensions-InteractivePrompt-FocusTooltip'
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            left: 0,
            top: 0,
            zIndex: 1,
          }}
        >
          <style>
            {`
                .email-block {
                  position: relative;
                }

            `}
          </style>
          <div
            style={{
              position: 'absolute',
              zIndex: 9999,
              right: 0,
              top: '50%',
              display: isPage ? 'none' : undefined,
            }}
          >
            <BlockAvatarWrapper
              idx={focusIdx}
              type={focusBlock.type}
              action='move'
            >
              <div
                style={
                  {
                    position: 'absolute',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transform: 'translate(-50%, -50%)',
                    cursor: 'grab',
                    pointerEvents: 'auto',
                    WebkitUserDrag: 'element',
                    background: 'rgba(22,20,17,0.82)',
                    backdropFilter: 'blur(6px)',
                    borderRadius: '6px',
                    padding: '5px 4px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.28)',
                  } as any
                }
                className='easy-email-drag-handle'
              >
                <style>
                  {`
                  .easy-email-drag-handle {
                    opacity: 0.85;
                    transition: opacity 0.12s;
                  }
                  .easy-email-drag-handle:hover {
                    opacity: 1 !important;
                  }
                  .easy-email-drag-handle .easy-email-tooltip {
                    display: none;
                    position: absolute;
                    top: calc(100% + 6px);
                    left: 50%;
                    transform: translateX(-50%);
                    background: rgba(22,20,17,0.92);
                    color: #fff;
                    font-size: 10px;
                    line-height: 1.4;
                    padding: 2px 7px;
                    border-radius: 4px;
                    white-space: nowrap;
                    pointer-events: none;
                    z-index: 9999;
                    font-family: Inter, sans-serif;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                  }
                  .easy-email-drag-handle:hover .easy-email-tooltip {
                    display: block;
                  }
                `}
                </style>
                {/* 6-dot grip — the conventional drag handle icon */}
                <svg width="10" height="16" viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="2" cy="2"  r="1.5" fill="rgba(255,255,255,0.9)" />
                  <circle cx="8" cy="2"  r="1.5" fill="rgba(255,255,255,0.9)" />
                  <circle cx="2" cy="8"  r="1.5" fill="rgba(255,255,255,0.9)" />
                  <circle cx="8" cy="8"  r="1.5" fill="rgba(255,255,255,0.9)" />
                  <circle cx="2" cy="14" r="1.5" fill="rgba(255,255,255,0.9)" />
                  <circle cx="8" cy="14" r="1.5" fill="rgba(255,255,255,0.9)" />
                </svg>
                <span className='easy-email-tooltip'>Drag to move</span>
              </div>
            </BlockAvatarWrapper>
          </div>

          {/* outline — hidden for the root page block */}
          <div
            style={{
              position: 'absolute',
              fontSize: 14,
              zIndex: 2,
              left: 0,
              top: 0,
              width: '100%',
              height: '100%',
              outlineOffset: '-3px',
              outline: isPage ? 'none' : '3px dashed var(--selected-color)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              fontSize: 14,
              zIndex: 3,
              left: 0,
              top: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
            }}
          >
            <Toolbar />
          </div>
        </div>,

        focusBlockNode,
      )}
    </>
  );
}
