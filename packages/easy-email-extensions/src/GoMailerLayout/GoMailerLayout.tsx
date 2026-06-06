import { ConfigProvider } from '@arco-design/web-react';
import {
  ActiveTabKeys,
  useActiveTab,
  useBlock,
  useEditorProps,
  useFocusIdx,
} from '@go-mailer/easy-email-editor';
import { AdvancedType, BlockManager, getPageIdx } from '@go-mailer/easy-email-core';
import React, { useEffect, useRef, useState } from 'react';
import { InteractivePrompt } from '../InteractivePrompt';
import { MergeTagBadgePrompt } from '../MergeTagBadgePrompt';
import { AttributePanel } from '../AttributePanel';
import { Blocks } from '../EditPanel/Blocks';
import {
  ExtensionProps,
  ExtensionProvider,
} from '../components/Providers/ExtensionProvider';
import enUS from '@arco-design/web-react/es/locale/en-US';
import styles from './index.module.scss';
import { presetBlocks } from './PresetBlocks';
import { VideoBlock, VideoBlockType } from './VideoBlock';
import { VideoPanel } from './VideoBlock/Panel';
import { BlockAttributeConfigurationManager } from '../AttributePanel/utils/BlockAttributeConfigurationManager';
import { RICH_TEXT_TOOLBAR_SLOT_ID } from '../constants';

// eslint-disable-next-line quotes
const FONT = "'Inter', 'DM Sans', -apple-system, sans-serif";

// Register custom blocks once (idempotent — BlockManager checks for duplicates)
BlockManager.registerBlocks({ [VideoBlockType]: VideoBlock });
BlockAttributeConfigurationManager.add({ [VideoBlockType]: VideoPanel });

const IcoEdit = () => (
  <svg
    width='14'
    height='14'
    viewBox='0 0 14 14'
    fill='none'
  >
    <path
      d='M9.5 2.5l2 2L4 12H2v-2l7.5-7.5z'
      stroke='currentColor'
      strokeWidth='1.3'
      strokeLinecap='round'
      strokeLinejoin='round'
    />
  </svg>
);
const IcoDesktop = () => (
  <svg
    width='15'
    height='14'
    viewBox='0 0 15 14'
    fill='none'
  >
    <rect
      x='1'
      y='1.5'
      width='13'
      height='9'
      rx='1.5'
      stroke='currentColor'
      strokeWidth='1.3'
    />
    <path
      d='M5.5 12.5h4M7.5 10.5v2'
      stroke='currentColor'
      strokeWidth='1.3'
      strokeLinecap='round'
    />
  </svg>
);
const IcoMobile = () => (
  <svg
    width='10'
    height='14'
    viewBox='0 0 10 14'
    fill='none'
  >
    <rect
      x='1'
      y='1'
      width='8'
      height='12'
      rx='1.5'
      stroke='currentColor'
      strokeWidth='1.3'
    />
    <circle
      cx='5'
      cy='11'
      r='0.7'
      fill='currentColor'
    />
  </svg>
);
const IcoUndo = () => (
  <svg
    width='14'
    height='14'
    viewBox='0 0 15 15'
    fill='none'
  >
    <path
      d='M3.5 5H9a3.5 3.5 0 1 1 0 7H6'
      stroke='currentColor'
      strokeWidth='1.4'
      strokeLinecap='round'
      strokeLinejoin='round'
    />
    <path
      d='M5.5 3L3.5 5l2 2'
      stroke='currentColor'
      strokeWidth='1.4'
      strokeLinecap='round'
      strokeLinejoin='round'
    />
  </svg>
);
const IcoRedo = () => (
  <svg
    width='14'
    height='14'
    viewBox='0 0 15 15'
    fill='none'
  >
    <path
      d='M11.5 5H6a3.5 3.5 0 1 0 0 7h3'
      stroke='currentColor'
      strokeWidth='1.4'
      strokeLinecap='round'
      strokeLinejoin='round'
    />
    <path
      d='M9.5 3l2 2-2 2'
      stroke='currentColor'
      strokeWidth='1.4'
      strokeLinecap='round'
      strokeLinejoin='round'
    />
  </svg>
);

const defaultCategories: ExtensionProps['categories'] = [
  {
    get label() {
      return t('Content');
    },
    active: true,
    blocks: [
      { type: AdvancedType.TEXT },
      {
        type: AdvancedType.IMAGE,
        payload: { attributes: { padding: '0px 0px 0px 0px' } },
      },
      { type: AdvancedType.BUTTON },
      { type: AdvancedType.SOCIAL },
      { type: AdvancedType.DIVIDER },
      { type: AdvancedType.SPACER },
      { type: AdvancedType.HERO },
      { type: AdvancedType.WRAPPER },
      { type: AdvancedType.NAVBAR },
      { type: AdvancedType.ACCORDION },
      { type: VideoBlockType },
    ],
  },
  {
    get label() {
      return t('Presets');
    },
    active: true,
    displayType: 'custom',
    blocks: presetBlocks,
  },
  {
    get label() {
      return t('Layout');
    },
    active: true,
    displayType: 'column',
    blocks: [
      {
        get title() {
          return t('1 column');
        },
        payload: [['100%']],
      },
      {
        get title() {
          return t('2 columns');
        },
        payload: [
          ['50%', '50%'],
          ['33%', '67%'],
          ['67%', '33%'],
          ['25%', '75%'],
          ['75%', '25%'],
        ],
      },
      {
        get title() {
          return t('3 columns');
        },
        payload: [
          ['33.33%', '33.33%', '33.33%'],
          ['25%', '25%', '50%'],
          ['50%', '25%', '25%'],
        ],
      },
      {
        get title() {
          return t('4 columns');
        },
        payload: [['25%', '25%', '25%', '25%']],
      },
    ],
  },
];

export interface GoMailerLayoutProps extends ExtensionProps {
  showSourceCode?: boolean;
  jsonReadOnly?: boolean;
  mjmlReadOnly?: boolean;
  canvasBackground?: string;
}

export const GoMailerLayout: React.FC<GoMailerLayoutProps> = props => {
  const { height: containerHeight } = useEditorProps();
  const { focusIdx, setFocusIdx } = useFocusIdx();
  const { focusBlock, undo, redo, undoable, redoable } = useBlock();
  const focusBlockName = focusBlock
    ? (BlockManager.getBlockByType(focusBlock.type)?.name ?? 'Block')
    : 'Block';
  const {
    showSourceCode = false,
    jsonReadOnly = false,
    mjmlReadOnly = true,
    categories = defaultCategories,
    canvasBackground,
  } = props;

  const [panelOpen, setPanelOpen] = useState(false);
  const [panelInited, setPanelInited] = useState(false);
  const { activeTab, setActiveTab } = useActiveTab();
  // Prevents the panel from auto-opening on load or after the user explicitly closes it
  const panelSuppressedRef = useRef(true);

  useEffect(() => {
    const isRealBlock = Boolean(focusIdx) && focusIdx !== getPageIdx();
    if (isRealBlock) {
      panelSuppressedRef.current = false;
      setPanelOpen(true);
      setPanelInited(true);
    } else if (focusIdx === getPageIdx() && !panelSuppressedRef.current) {
      setPanelOpen(true);
      setPanelInited(true);
    } else {
      setPanelOpen(false);
    }
  }, [focusIdx]);

  const contentScrollHeight = showSourceCode
    ? `calc(${containerHeight} - 96px)` // header(50) + inner-tabs(46)
    : `calc(${containerHeight} - 50px)`; // header(50) only

  const panelHeight = `calc(${containerHeight} - 32px)`;

  return (
    <ExtensionProvider
      {...props}
      categories={categories}
      compact={false}
    >
      <ConfigProvider locale={enUS}>
        {/* ── Main stage ── */}
        <div
          className={styles.stage}
          style={{ height: containerHeight, ...(canvasBackground ? { backgroundColor: canvasBackground } : {}) }}
        >
          {/* ── Left blocks panel (always visible) ── */}
          <div
            className={styles.blocksPanel}
            style={{ height: panelHeight }}
          >
            <div className={styles.blocksPanelHead}>Blocks</div>
            <div className={styles.blocksPanelBody}>
              <Blocks />
            </div>
          </div>

          {/* ── Canvas (EmailEditor lives here) ── */}
          <div
            className={styles.canvasWrap}
            onClick={(e: React.MouseEvent) => {
              // Don't treat toolbar slot clicks as canvas clicks — prevents
              // native <select> dropdowns from flickering on open
              const toolbarSlot = document.getElementById(RICH_TEXT_TOOLBAR_SLOT_ID);
              if (toolbarSlot?.contains(e.target as Node)) return;

              const path = (e.nativeEvent as MouseEvent).composedPath();
              const hitBlock = path.find(
                el => el instanceof Element &&
                  (el as Element).classList?.contains('email-block') &&
                  !(el as Element).classList?.contains('node-type-page'),
              );
              if (!hitBlock) {
                panelSuppressedRef.current = false;
                setFocusIdx(getPageIdx());
                setPanelOpen(true);
                setPanelInited(true);
              }
            }}
          >
            {/* Floating toolbar — mode tabs + undo/redo */}
            <div className={styles.canvasToolbar}>
              {/* Mode segment */}
              <div className={styles.canvasToolbarSegment}>
                {(
                  [
                    { key: ActiveTabKeys.EDIT, icon: <IcoEdit />, title: 'Edit' },
                    { key: ActiveTabKeys.PC, icon: <IcoDesktop />, title: 'Desktop' },
                    { key: ActiveTabKeys.MOBILE, icon: <IcoMobile />, title: 'Mobile' },
                  ] as { key: ActiveTabKeys; icon: React.ReactNode; title: string }[]
                ).map(({ key, icon, title }) => {
                  const active = activeTab === key;
                  return (
                    <button
                      key={key}
                      title={title}
                      onClick={() => setActiveTab(key)}
                      style={{
                        fontFamily: FONT,
                        fontSize: 11,
                        fontWeight: 500,
                        lineHeight: 1,
                        padding: '0 10px',
                        height: 26,
                        borderRadius: 7,
                        border: 'none',
                        cursor: 'pointer',
                        transition: 'all 0.14s',
                        background: active ? '#ffffff' : 'transparent',
                        boxShadow: active ? '0 1px 3px rgba(0,0,0,0.10)' : 'none',
                        color: active ? '#1a1814' : '#7a7570',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        letterSpacing: '0.01em',
                      }}
                    >
                      {icon}
                      {title}
                    </button>
                  );
                })}
              </div>

              {/* Separator */}
              <div className={styles.canvasToolbarSep} />

              {/* Undo / Redo */}
              <div className={styles.canvasToolbarSegment}>
                {(
                  [
                    { fn: undo, enabled: undoable, icon: <IcoUndo />, title: 'Undo' },
                    { fn: redo, enabled: redoable, icon: <IcoRedo />, title: 'Redo' },
                  ] as {
                    fn: () => void;
                    enabled: boolean;
                    icon: React.ReactNode;
                    title: string;
                  }[]
                ).map(({ fn, enabled, icon, title }) => (
                  <button
                    key={title}
                    title={title}
                    onClick={fn}
                    disabled={!enabled}
                    style={{
                      width: 30,
                      height: 26,
                      borderRadius: 7,
                      border: 'none',
                      cursor: enabled ? 'pointer' : 'not-allowed',
                      background: 'transparent',
                      color: '#5a5650',
                      opacity: enabled ? 1 : 0.3,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'background 0.12s',
                    }}
                    onMouseEnter={e => {
                      if (enabled)
                        (e.currentTarget as HTMLElement).style.background =
                          'rgba(26,24,20,0.07)';
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLElement).style.background = 'transparent';
                    }}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            {/* Rich text toolbar slot — portaled into by RichTextToolBar when a text block is focused */}
            <div
              id={RICH_TEXT_TOOLBAR_SLOT_ID}
              style={{ flexShrink: 0, display: 'flex', justifyContent: 'stretch', marginTop: 10 }}
            />

            {/* Email canvas */}
            <div style={{ flex: 1, minHeight: 0 }}>{props.children}</div>
          </div>

          {/* ── Right config panel ── */}
          <div className={`${styles.configPanel} ${panelOpen ? styles.open : ''}`}>
            <div
              className={styles.configPanelInner}
              style={{ height: panelHeight }}
            >
              <div className={styles.cpHeader}>
                <span className={styles.cpTitle}>{focusBlockName}</span>
                <button
                  className={styles.cpClose}
                  onClick={() => {
                    panelSuppressedRef.current = true;
                    setFocusIdx(getPageIdx());
                    setPanelOpen(false);
                  }}
                  title='Close'
                >
                  ✕
                </button>
              </div>

              <div className={styles.cpBody}>{panelInited && <AttributePanel />}</div>
            </div>
          </div>
        </div>

        <InteractivePrompt />
        <MergeTagBadgePrompt />
      </ConfigProvider>
    </ExtensionProvider>
  );
};
