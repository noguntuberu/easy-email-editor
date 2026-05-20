import { useEffect, useRef, useState } from 'react';
import { getShadowRoot } from '@/utils/getShadowRoot';
import { getContentEditableIdxFromClassName } from '@/utils/contenteditable';

export interface TextSelectionInfo {
  /** The raw selected string, empty when nothing is selected. */
  text: string;
  /** The `focusIdx` path of the block that owns the selection anchor, or '' if none. */
  blockIdx: string;
}

const EMPTY: TextSelectionInfo = { text: '', blockIdx: '' };

/**
 * Returns the current text-selection state inside the email editor.
 * Updates whenever the user changes their selection (mouseup / keyup).
 *
 * Works across the Shadow DOM boundary: the editor renders contenteditable
 * elements inside a ShadowRoot, but `document.getSelection()` still resolves
 * text selected inside Shadow DOM content in all modern browsers.
 */
export function useSelectedText(): TextSelectionInfo {
  const [selection, setSelection] = useState<TextSelectionInfo>(EMPTY);
  // Avoid stale closure over the latest shadow root reference.
  const shadowRef = useRef<ShadowRoot | null>(null);

  useEffect(() => {
    function capture() {
      const sel = document.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        setSelection(EMPTY);
        return;
      }

      const text = sel.toString().trim();
      if (!text) {
        setSelection(EMPTY);
        return;
      }

      // Walk up from the anchor node to find the nearest block idx class.
      let node: Node | null = sel.anchorNode;
      let blockIdx = '';
      while (node) {
        if (node instanceof Element) {
          const idx = getContentEditableIdxFromClassName(node.classList);
          if (idx) {
            blockIdx = idx;
            break;
          }
        }
        node = node.parentNode;
      }

      // If no block found via class, try the shadow root host.
      if (!blockIdx) {
        const sr = shadowRef.current ?? getShadowRoot();
        shadowRef.current = sr;
        if (sr) {
          // @ts-ignore — getSelection() on ShadowRoot is a non-standard extension
          const shadowSel: Selection | null = sr.getSelection?.();
          const shadowText = shadowSel?.toString().trim() ?? '';
          if (shadowText) {
            setSelection({ text: shadowText, blockIdx: '' });
            return;
          }
        }
      }

      setSelection({ text, blockIdx });
    }

    document.addEventListener('selectionchange', capture);
    return () => document.removeEventListener('selectionchange', capture);
  }, []);

  return selection;
}
