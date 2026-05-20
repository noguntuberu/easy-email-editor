import { get } from 'lodash';
import { IBlockData, IPage } from '@go-mailer/easy-email-core';
import { useEditorContext } from './useEditorContext';
import { useFocusIdx } from './useFocusIdx';
import { useSelectedText, TextSelectionInfo } from './useSelectedText';
import { IEmailTemplate } from '@/typings';

export interface EditorContent {
  /** The complete email template (content tree, subject, subTitle). */
  emailTemplate: IEmailTemplate;
  /** The root email page block. */
  pageData: IPage;
  /** Dot-path index of the currently focused block, e.g. `"content.children.[0].children.[1]"`. */
  focusIdx: string;
  /** The `IBlockData` node at `focusIdx`, or `null` if nothing is focused. */
  focusBlock: IBlockData | null;
  /** Live text-selection state inside the editor canvas. */
  selection: TextSelectionInfo;
}

/**
 * Single hook that aggregates everything about the current editor state:
 * the full email JSON, the focused block, and the user's live text selection.
 *
 * Designed to be the source of truth for an AI assistant integration —
 * pass `EditorContent` to your AI panel or context provider and the assistant
 * can read any part of the design, down to highlighted text.
 *
 * @example
 * ```tsx
 * const { emailTemplate, focusBlock, selection } = useEditorContent();
 * // selection.text → the highlighted string
 * // focusBlock.data.value.content → HTML of the focused text block
 * ```
 */
export function useEditorContent(): EditorContent {
  const { formState } = useEditorContext();
  const { focusIdx } = useFocusIdx();
  const selection = useSelectedText();

  const emailTemplate = formState.values;
  const pageData = emailTemplate.content;
  const focusBlock = (get(emailTemplate, focusIdx) as IBlockData) ?? null;

  return {
    emailTemplate,
    pageData,
    focusIdx,
    focusBlock,
    selection,
  };
}
