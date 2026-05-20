import { useMemo } from 'react';
import { IBlockData, BasicType } from '@go-mailer/easy-email-core';
import { useEditorContent, EditorContent } from '@go-mailer/easy-email-editor';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AIBlockSummary {
  /** Dot-path index into the email JSON tree, e.g. `"content.children.[0].children.[1]"`. */
  idx: string;
  /** MJML block type string, e.g. `"advanced_text"`, `"advanced_image"`. */
  type: string;
  /** Human-readable title if set on the block. */
  title?: string;
  /** Plain text extracted from HTML content fields (text blocks). */
  plainText: string;
  /** Alt text for image blocks, empty for others. */
  alt: string;
  /** Href for button/link blocks, empty for others. */
  href: string;
}

export interface AIEmailContext extends EditorContent {
  /** Flat list of every block in the email with key content fields. */
  blockSummaries: AIBlockSummary[];
  /** Plain text of the entire email (all text blocks concatenated). */
  emailPlainText: string;
  /** Plain text of the currently focused block only. */
  focusBlockPlainText: string;
  /** The text the user has highlighted in the canvas right now. */
  selectedText: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Strip HTML tags and collapse whitespace to produce plain text. */
function htmlToPlainText(html: string): string {
  if (!html) return '';
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, '\'')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Extract meaningful text/alt/href from a single block node. */
function summariseBlock(block: IBlockData, idx: string): AIBlockSummary {
  const v = block.data?.value ?? {};
  const attr = block.attributes ?? {};

  // Plain text: text blocks store HTML in `value.content`
  const rawHtml: string =
    v.content ??
    v.text ??
    v.innerText ??
    '';

  const plainText = htmlToPlainText(rawHtml);
  const alt: string = attr.alt ?? v.alt ?? '';
  const href: string = attr.href ?? v.href ?? v.url ?? '';

  return {
    idx,
    type: block.type,
    title: block.title,
    plainText,
    alt,
    href,
  };
}

/** Walk the block tree depth-first and collect summaries. */
function collectBlocks(
  block: IBlockData,
  idx: string,
  out: AIBlockSummary[],
): void {
  out.push(summariseBlock(block, idx));
  (block.children ?? []).forEach((child, i) => {
    collectBlocks(child, `${idx}.children.[${i}]`, out);
  });
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * Returns a comprehensive snapshot of the current editor state, designed to
 * be passed to an AI assistant.  The returned object includes:
 *
 * - `emailTemplate`       — full JSON tree (`IEmailTemplate`)
 * - `focusIdx`            — dot-path of the selected block
 * - `focusBlock`          — the selected block node
 * - `focusBlockPlainText` — plain text extracted from the selected block
 * - `selection`           — `{ text, blockIdx }` for the highlighted text
 * - `selectedText`        — convenience alias for `selection.text`
 * - `blockSummaries`      — flat list of all blocks with extracted content
 * - `emailPlainText`      — full email as plain text (all blocks joined)
 *
 * Mount this inside `<EmailEditorProvider>`. The return value is memoized
 * and only recalculates when relevant state changes.
 *
 * @example
 * ```tsx
 * const ctx = useAIContext();
 * // Pass ctx to your AI panel, or send ctx.emailPlainText to your LLM API.
 * ```
 */
export function useAIContext(): AIEmailContext {
  const editorContent = useEditorContent();
  const { emailTemplate, focusBlock, focusIdx, selection } = editorContent;

  const blockSummaries = useMemo<AIBlockSummary[]>(() => {
    const out: AIBlockSummary[] = [];
    if (emailTemplate?.content) {
      collectBlocks(emailTemplate.content, 'content', out);
    }
    return out;
  }, [emailTemplate]);

  const emailPlainText = useMemo(
    () =>
      blockSummaries
        .filter(b => b.plainText)
        .map(b => b.plainText)
        .join('\n\n'),
    [blockSummaries],
  );

  const focusBlockPlainText = useMemo(() => {
    if (!focusBlock) return '';
    return summariseBlock(focusBlock, focusIdx).plainText;
  }, [focusBlock, focusIdx]);

  return {
    ...editorContent,
    blockSummaries,
    emailPlainText,
    focusBlockPlainText,
    selectedText: selection.text,
  };
}
