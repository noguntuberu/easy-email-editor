import React, { useEffect, useMemo, useRef, useState } from 'react';

import {
  getNodeTypeFromClassName,
  BlockManager,
  BasicType,
} from '@go-mailer/easy-email-core';
import { createPortal } from 'react-dom';
import {
  getEditorRoot,
  useDataTransfer,
  useEditorContext,
  useFocusIdx,
  useHoverIdx,
  useLazyState,
} from '@go-mailer/easy-email-editor';
import { awaitForElement } from '@extensions/utils/awaitForElement';

function getIncompatibleMessage(dragType: string): string | null {
  const block = BlockManager.getBlockByType(dragType);
  if (!block?.validParentType?.length) return null;
  const parentNames = block.validParentType
    .map(pt => BlockManager.getBlockByType(pt)?.name)
    .filter(Boolean) as string[];
  if (!parentNames.length) return null;
  const list =
    parentNames.length === 1
      ? parentNames[0]
      : `${parentNames.slice(0, -1).join(', ')} or ${parentNames[parentNames.length - 1]}`;
  return `Needs a ${list}`;
}

export function HoverTooltip() {
  const { hoverIdx, direction, isDragging } = useHoverIdx();
  const { dataTransfer } = useDataTransfer();
  const lazyHoverIdx = useLazyState(hoverIdx, 60);
  const { focusIdx } = useFocusIdx();
  const [isTop, setIsTop] = useState(false);
  const { initialized } = useEditorContext();

  const [blockNode, setBlockNode] = useState<HTMLDivElement | null>(null);
  const rootRef = useRef<DOMRect | null>(null);

  useEffect(() => {
    if (initialized) {
      rootRef.current = getEditorRoot()!.getBoundingClientRect();
    }
  }, [initialized]);

  useEffect(() => {
    const rootBounds = rootRef.current;
    if (!initialized) return;

    if (lazyHoverIdx) {
      const promiseObj = awaitForElement<HTMLDivElement>(lazyHoverIdx);
      promiseObj.promise.then(blockNode => {
        if (rootBounds) {
          const { top } = blockNode.getBoundingClientRect();
          setIsTop(rootBounds.top === top);
        }

        setBlockNode(blockNode);
      });

      return () => {
        promiseObj.cancel();
      };
    } else {
      setBlockNode(null);
    }
  }, [lazyHoverIdx, initialized]);

  const block = useMemo(() => {
    return blockNode
      ? BlockManager.getBlockByType(getNodeTypeFromClassName(blockNode.classList)!)
      : null;
  }, [blockNode]);

  // Incompatible drop: dragging but no valid insertion point found
  const incompatibleMessage = useMemo(() => {
    if (!isDragging || !dataTransfer?.type || dataTransfer.parentIdx !== undefined) return null;
    return getIncompatibleMessage(dataTransfer.type);
  }, [isDragging, dataTransfer]);

  if (focusIdx === hoverIdx && !isDragging) return null;
  if (!block || !blockNode) return null;
  if (block.type === BasicType.PAGE) return null;

  return (
    <>
      {createPortal(
        <div
          id='easy-email-extensions-InteractivePrompt-HoverTooltip'
          style={{
            position: 'absolute',
            height: '100%',
            width: '100%',
            top: 0,
            left: 0,
            zIndex: 2,
            pointerEvents: 'none',
          }}
        >
          <TipNode
            type={isDragging ? 'drag' : 'hover'}
            lineWidth={3}
            title={block.name}
            direction={isTop && direction === 'top' ? 'noEnoughTop' : direction}
            isDragging={isDragging}
            incompatibleMessage={incompatibleMessage ?? undefined}
          />
        </div>,
        blockNode,
      )}
    </>
  );
}

interface TipNodeProps {
  title: string;
  direction?: string;
  isDragging?: boolean;
  lineWidth?: number;
  type: 'drag' | 'hover';
  incompatibleMessage?: string;
}

function TipNode(props: TipNodeProps) {
  const { direction, title, lineWidth = 3, type, incompatibleMessage } = props;
  const dragTitle = useMemo(() => {
    if (direction === 'top' || direction === 'noEnoughTop') {
      return `${t('Insert before')} ${title}`;
    } else if (direction === 'bottom') {
      return `${t('Insert after')} ${title}`;
    } else if (direction === 'right' || direction === 'left') {
      return t('Drag here');
    }
    return `${t('Drag to')} ${title}`;
  }, [direction, title]);

  const color = incompatibleMessage ? 'rgba(220,38,38,0.7)' : 'var(--hover-color)';

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        fontSize: 14,
        zIndex: 1,
        color: '#000',
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        textAlign: 'left',
      }}
    >
      <style>
        {`
        .email-block {
          position: relative;
        }

      `}
      </style>
      {/* outline */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: '100%',
          height: '100%',
          outlineOffset: `-${lineWidth}px`,
          outline: `${lineWidth}px dashed ${color}`,
        }}
      >
        {type === 'hover' && !incompatibleMessage && (
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              transform: 'translateY(-100%)',
              paddingBottom: '5px',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                background: 'rgba(22, 20, 17, 0.82)',
                backdropFilter: 'blur(6px)',
                borderRadius: '6px',
                padding: '0 8px',
                height: '22px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.22)',
                color: 'rgba(255,255,255,0.6)',
                fontSize: '10px',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 600,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
              }}
            >
              {title}
            </div>
          </div>
        )}
        {incompatibleMessage && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                background: 'rgba(180,20,20,0.88)',
                backdropFilter: 'blur(6px)',
                borderRadius: '6px',
                padding: '0 10px',
                height: '24px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.28)',
                color: '#fff',
                fontSize: '10px',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 600,
                letterSpacing: '0.04em',
                whiteSpace: 'nowrap',
              }}
            >
              <span style={{ opacity: 0.7 }}>✕</span>
              {incompatibleMessage}
            </div>
          </div>
        )}
      </div>

      {/* drag direction tip */}
      {props.isDragging && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            ...directionImage[props.direction || 'none'],
          }}
        >
          <div
            style={{
              position: 'absolute',
              display: 'inline-flex',
              alignItems: 'center',
              background: 'rgba(22, 20, 17, 0.82)',
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
              borderRadius: '6px',
              padding: '0 8px',
              height: '22px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.22)',
              color: 'rgba(255,255,255,0.6)',
              fontSize: '10px',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 600,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              maxWidth: '100%',
              ...positionStyleMap[props.direction || 'none'],
            }}
          >
            {dragTitle}
          </div>
        </div>
      )}
    </div>
  );
}

const positionStyleMap: Record<string, any> = {
  noEnoughTop: {
    top: '0%',
    left: '50%',
    padding: '1px 5px',
    transform: 'translate(-50%, 0%)',
  },
  top: {
    top: '0%',
    left: '50%',
    padding: '1px 5px',
    transform: 'translate(-50%, -50%)',
  },
  bottom: {
    top: '100%',
    left: '50%',
    padding: '1px 5px',
    transform: 'translate(-50%, -50%)',
  },
  left: {
    top: '50%',
    left: '0%',
    padding: '5px 1px',
    writingMode: 'vertical-lr',
    transform: 'translate(0, -50%)',
  },
  right: {
    top: '50%',
    right: '0%',
    padding: '5px 1px',
    writingMode: 'vertical-lr',
    transform: 'translate(0, -50%)',
  },
  none: {
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
  },
};

const DRAG_LINE_COLOR = 'rgba(22, 20, 17, 0.55)';

const directionImage: Record<string, any> = {
  top: {
    backgroundImage: `linear-gradient(
      to bottom,
      ${DRAG_LINE_COLOR} 3px ,
      transparent 3px
    )`,
  },
  bottom: {
    backgroundImage: `linear-gradient(
      to top,
      ${DRAG_LINE_COLOR} 3px ,
      transparent 3px
    )`,
  },
  left: {
    backgroundImage: `linear-gradient(
      to right,
      ${DRAG_LINE_COLOR} 3px ,
      transparent 3px
    )`,
  },
  right: {
    backgroundImage: `linear-gradient(
      to left,
      ${DRAG_LINE_COLOR} 3px ,
      transparent 3px
    )`,
  },
  none: {},
};
