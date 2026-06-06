import React, { useCallback } from 'react';
import { ToolItem } from '../ToolItem';
import { Link, LinkParams } from '../Link';
import {
  FIXED_CONTAINER_ID,
  getShadowRoot,
  useEditorProps,
  useEditorContext,
  useFocusIdx,
  useFocusBlockLayout,
  MergeTagBadge,
  AvailableTools,
} from '@go-mailer/easy-email-editor';
import { Heading } from '../Heading';
import { FontFamily } from '../FontFamily';
import { MergeTags } from '../MergeTags';
import { useSelectionRange } from '@extensions/AttributePanel/hooks/useSelectionRange';
import { IconBgColor } from './IconBgColor';
import { IconFontColor } from './IconFontColor';
import { Unlink } from '../Unlink';
import { StrikeThrough } from '../StrikeThrough';
import { Underline } from '../Underline';
import { Italic } from '../Italic';
import { Bold } from '../Bold';
import { FontSize } from '../FontSize';
import { FontSizeControl } from '../FontSizeControl';
import { RICH_TEXT_TOOL_BAR } from '@extensions/constants';
import {
  AlignCenterIcon,
  AlignJustifyIcon,
  AlignLeftIcon,
  AlignRightIcon,
  HorizontalRuleIcon,
  ListOrderedIcon,
  ListUnorderedIcon,
  RemoveFormatIcon,
} from '../icons';
import { Personalization } from '../Personalization';

export interface ToolsProps {
  onChange: (content: string) => any;
}

export function Tools(props: ToolsProps) {
  const { mergeTags, enabledMergeTagsBadge, toolbar } = useEditorProps();
  const { focusBlockNode } = useFocusBlockLayout();
  const { selectionRange, restoreRange, setRangeByElement } = useSelectionRange();
  const { focusIdx } = useFocusIdx();
  const {
    formHelpers: { change },
  } = useEditorContext();

  // Text alignment is a block-level `align` attribute on mj-text, not inline
  // content. Writing it through the form persists it (execCommand justify/align
  // only mutates the contenteditable host element, which isn't saved).
  const setAlign = useCallback(
    (value: 'left' | 'center' | 'right' | 'justify') => {
      change(`${focusIdx}.attributes.align`, value);
    },
    [change, focusIdx],
  );

  const execCommand = useCallback(
    (cmd: string, val?: any) => {
      if (!selectionRange) {
        console.error(t('No selectionRange'));
        return;
      }
      if (!focusBlockNode?.contains(selectionRange?.commonAncestorContainer)) {
        console.error(t('Not commonAncestorContainer'));
        return;
      }

      // Focus first so restoreRange's addRange call isn't overridden by
      // Chrome's "restore last cursor position" behavior on re-focus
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

      const uuid = (+new Date()).toString();
      if (cmd === 'createLink') {
        const linkData = val as LinkParams;
        const target = linkData.blank ? '_blank' : '';
        let link: HTMLAnchorElement;
        if (linkData.linkNode) {
          link = linkData.linkNode;
        } else {
          document.execCommand(cmd, false, uuid);
          link = getShadowRoot().querySelector(`a[href="${uuid}"`)!;
        }
        if (target) link.setAttribute('target', target);
        link.style.color = 'inherit';
        link.style.textDecoration = linkData.underline ? 'underline' : 'none';
        link.setAttribute('href', linkData.link.trim());
      } else if (cmd === 'insertHTML') {
        let newContent = val;
        if (enabledMergeTagsBadge) {
          newContent = MergeTagBadge.transform(val, uuid);
        }
        document.execCommand(cmd, false, newContent);
        const insertMergeTagEle = getShadowRoot().getElementById(uuid);
        if (insertMergeTagEle) {
          insertMergeTagEle.focus();
          setRangeByElement(insertMergeTagEle);
        }
      } else {
        document.execCommand(cmd, false, val);
      }

      const contenteditableElement = getShadowRoot().activeElement;
      if (contenteditableElement?.getAttribute('contenteditable') === 'true') {
        props.onChange(getShadowRoot().activeElement?.innerHTML || '');
      }
    },
    [
      enabledMergeTagsBadge,
      focusBlockNode,
      props,
      restoreRange,
      selectionRange,
      setRangeByElement,
    ],
  );

  const execCommandWithRange = useCallback(
    (cmd: string, val?: any) => {
      // Same focus+restore pattern as execCommand — clicking a main-document
      // toolbar button blurs the shadow DOM contenteditable, so re-focus it and
      // restore the saved range before running the command, otherwise the
      // command would apply to an empty/collapsed selection.
      if (
        selectionRange &&
        focusBlockNode?.contains(selectionRange.commonAncestorContainer)
      ) {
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
      }
      document.execCommand(cmd, false, val);

      const contenteditableElement = getShadowRoot().activeElement;
      if (contenteditableElement?.getAttribute('contenteditable') === 'true') {
        props.onChange(getShadowRoot().activeElement?.innerHTML || '');
      }
    },
    [focusBlockNode, props.onChange, restoreRange, selectionRange],
  );

  const getPopoverMountNode = () => document.getElementById(FIXED_CONTAINER_ID)!;

  const enabledTools = toolbar?.tools ?? [
    AvailableTools.Personalization,
    AvailableTools.MergeTags,
    AvailableTools.Heading,
    AvailableTools.FontFamily,
    AvailableTools.FontSizeControl,
    AvailableTools.Bold,
    AvailableTools.Italic,
    AvailableTools.StrikeThrough,
    AvailableTools.Underline,
    AvailableTools.IconFontColor,
    AvailableTools.IconBgColor,
    AvailableTools.Link,
    AvailableTools.Justify,
    AvailableTools.Lists,
    AvailableTools.HorizontalRule,
    AvailableTools.RemoveFormat,
  ];

  // Each entry is a group of tightly-related elements. Dividers are rendered
  // between groups only — not between every individual button.
  const toolGroups: React.ReactNode[][] = enabledTools.flatMap<React.ReactNode[]>(
    tool => {
      switch (tool) {
        case AvailableTools.MergeTags:
          if (!mergeTags) return [];
          return [
            [
              <MergeTags
                key={tool}
                execCommand={execCommand}
                getPopupContainer={getPopoverMountNode}
              />,
            ],
          ];
        case AvailableTools.Heading:
          return [
            [
              <Heading
                key={tool}
                execCommand={execCommand}
                getPopupContainer={getPopoverMountNode}
              />,
            ],
          ];
        case AvailableTools.FontFamily:
          return [
            [
              <FontFamily
                key={tool}
                execCommand={execCommand}
                getPopupContainer={getPopoverMountNode}
              />,
            ],
          ];
        case AvailableTools.FontSize:
          return [
            [
              <FontSize
                key={tool}
                execCommand={execCommand}
                getPopupContainer={getPopoverMountNode}
              />,
            ],
          ];
        case AvailableTools.FontSizeControl:
          return [
            [
              <FontSizeControl
                key={tool}
                selectionRange={selectionRange}
                focusBlockNode={focusBlockNode}
                restoreRange={restoreRange}
                onChange={props.onChange}
              />,
            ],
          ];
        case AvailableTools.Bold:
          return [
            [
              <Bold
                key={tool}
                currentRange={selectionRange}
                onChange={() => execCommandWithRange('bold')}
              />,
            ],
          ];
        case AvailableTools.Italic:
          return [
            [
              <Italic
                key={tool}
                currentRange={selectionRange}
                onChange={() => execCommandWithRange('italic')}
              />,
            ],
          ];
        case AvailableTools.StrikeThrough:
          return [
            [
              <StrikeThrough
                key={tool}
                currentRange={selectionRange}
                onChange={() => execCommandWithRange('strikeThrough')}
              />,
            ],
          ];
        case AvailableTools.Underline:
          return [
            [
              <Underline
                key={tool}
                currentRange={selectionRange}
                onChange={() => execCommandWithRange('underline')}
              />,
            ],
          ];
        case AvailableTools.IconFontColor:
          return [
            [
              <IconFontColor
                selectionRange={selectionRange}
                execCommand={execCommand}
                getPopoverMountNode={getPopoverMountNode}
              />,
            ],
          ];
        case AvailableTools.IconBgColor:
          return [
            [
              <IconBgColor
                selectionRange={selectionRange}
                execCommand={execCommand}
                getPopoverMountNode={getPopoverMountNode}
              />,
            ],
          ];
        case AvailableTools.Link:
          return [
            [
              <Link
                key={`${tool}-link`}
                currentRange={selectionRange}
                onChange={values => execCommand('createLink', values)}
                getPopupContainer={getPopoverMountNode}
              />,
              <Unlink
                key={`${tool}-unlink`}
                currentRange={selectionRange}
                onChange={() => execCommand('')}
              />,
            ],
          ];
        case 'justify':
          return [
            [
              <ToolItem
                key={`${tool}-left`}
                onClick={() => setAlign('left')}
                icon={<AlignLeftIcon />}
                title={t('Align left')}
              />,
              <ToolItem
                key={`${tool}-center`}
                onClick={() => setAlign('center')}
                icon={<AlignCenterIcon />}
                title={t('Align center')}
              />,
              <ToolItem
                key={`${tool}-right`}
                onClick={() => setAlign('right')}
                icon={<AlignRightIcon />}
                title={t('Align right')}
              />,
              <ToolItem
                key={`${tool}-full`}
                onClick={() => setAlign('justify')}
                icon={<AlignJustifyIcon />}
                title={t('Justify')}
              />,
            ],
          ];
        case AvailableTools.Lists:
          return [
            [
              <ToolItem
                key={`${tool}-ol`}
                onClick={() => execCommand('insertOrderedList')}
                icon={<ListOrderedIcon />}
                title={t('Orderlist')}
              />,
              <ToolItem
                key={`${tool}-ul`}
                onClick={() => execCommand('insertUnorderedList')}
                icon={<ListUnorderedIcon />}
                title={t('Unorderlist')}
              />,
            ],
          ];
        case AvailableTools.HorizontalRule:
          return [
            [
              <ToolItem
                key={tool}
                onClick={() => execCommand('insertHorizontalRule')}
                icon={<HorizontalRuleIcon />}
                title={t('Line')}
              />,
            ],
          ];
        case AvailableTools.Personalization:
          return [
            [
              <Personalization
                key={tool}
                execCommand={execCommand}
                getPopupContainer={getPopoverMountNode}
              />,
            ],
          ];
        case AvailableTools.RemoveFormat:
          return [
            [
              <ToolItem
                key={tool}
                onClick={() => execCommand('removeFormat')}
                icon={<RemoveFormatIcon />}
                title={t('Remove format')}
              />,
            ],
          ];
        default:
          console.error('Not existing tool', tool);
          throw new Error(`Not existing tool ${tool}`);
      }
    },
  );

  return (
    <div
      id={RICH_TEXT_TOOL_BAR}
      style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', rowGap: 5 }}
    >
      {toolGroups.flatMap((group, i) => [
        ...group,
        <div
          className='easy-email-extensions-divider'
          key={`d-${i}`}
        />,
      ])}
      {toolbar?.suffix?.(execCommand)}
    </div>
  );
}
