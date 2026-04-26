import { Collapse, Grid, Space, Typography } from '@arco-design/web-react';
import {
  AdvancedType,
  BasicType,
  BlockManager,
  IBlockData,
} from '@go-mailer/easy-email-core';
import { BlockAvatarWrapper } from '@go-mailer/easy-email-editor';
import React, { useMemo, useState } from 'react';
import { IconCaretRight, IconCaretUp } from '@arco-design/web-react/icon';
import styles from './index.module.scss';
import { useExtensionProps } from '@extensions/components/Providers/ExtensionProvider';

// ─── Block SVG icons ────────────────────────────────────────────────────────
const SvgText = () => (
  <svg
    width='18'
    height='18'
    viewBox='0 0 18 18'
    fill='none'
  >
    <path
      d='M3 4.5h12M3 7.5h8M3 10.5h10M3 13.5h6'
      stroke='currentColor'
      strokeWidth='1.5'
      strokeLinecap='round'
    />
  </svg>
);
const SvgImage = () => (
  <svg
    width='18'
    height='18'
    viewBox='0 0 18 18'
    fill='none'
  >
    <rect
      x='2'
      y='3'
      width='14'
      height='12'
      rx='1.5'
      stroke='currentColor'
      strokeWidth='1.4'
    />
    <path
      d='M2 12l3.5-3.5 2.5 2.5 2-2 4 4'
      stroke='currentColor'
      strokeWidth='1.3'
      strokeLinejoin='round'
    />
    <circle
      cx='6.5'
      cy='7'
      r='1.2'
      fill='currentColor'
    />
  </svg>
);
const SvgButton = () => (
  <svg
    width='18'
    height='18'
    viewBox='0 0 18 18'
    fill='none'
  >
    <rect
      x='2'
      y='6'
      width='14'
      height='6'
      rx='3'
      stroke='currentColor'
      strokeWidth='1.4'
    />
    <path
      d='M6 9h6'
      stroke='currentColor'
      strokeWidth='1.5'
      strokeLinecap='round'
    />
  </svg>
);
const SvgSocial = () => (
  <svg
    width='18'
    height='18'
    viewBox='0 0 18 18'
    fill='none'
  >
    <circle
      cx='4'
      cy='9'
      r='2'
      stroke='currentColor'
      strokeWidth='1.3'
    />
    <circle
      cx='14'
      cy='5'
      r='2'
      stroke='currentColor'
      strokeWidth='1.3'
    />
    <circle
      cx='14'
      cy='13'
      r='2'
      stroke='currentColor'
      strokeWidth='1.3'
    />
    <path
      d='M6 8.2l6-2.4M6 9.8l6 2.4'
      stroke='currentColor'
      strokeWidth='1.2'
    />
  </svg>
);
const SvgDivider = () => (
  <svg
    width='18'
    height='18'
    viewBox='0 0 18 18'
    fill='none'
  >
    <path
      d='M2 9h14'
      stroke='currentColor'
      strokeWidth='1.5'
      strokeLinecap='round'
    />
    <circle
      cx='2'
      cy='9'
      r='1.5'
      fill='currentColor'
    />
    <circle
      cx='16'
      cy='9'
      r='1.5'
      fill='currentColor'
    />
  </svg>
);
const SvgSpacer = () => (
  <svg
    width='18'
    height='18'
    viewBox='0 0 18 18'
    fill='none'
  >
    <path
      d='M9 2v14M6 5l3-3 3 3M6 13l3 3 3-3'
      stroke='currentColor'
      strokeWidth='1.4'
      strokeLinecap='round'
      strokeLinejoin='round'
    />
  </svg>
);
const SvgHero = () => (
  <svg
    width='18'
    height='18'
    viewBox='0 0 18 18'
    fill='none'
  >
    <rect
      x='1'
      y='3'
      width='16'
      height='12'
      rx='1.5'
      stroke='currentColor'
      strokeWidth='1.4'
    />
    <path
      d='M5 7.5h8M6.5 10.5h5'
      stroke='currentColor'
      strokeWidth='1.5'
      strokeLinecap='round'
    />
  </svg>
);
const SvgWrapper = () => (
  <svg
    width='18'
    height='18'
    viewBox='0 0 18 18'
    fill='none'
  >
    <rect
      x='1'
      y='2'
      width='16'
      height='14'
      rx='1.5'
      stroke='currentColor'
      strokeWidth='1.4'
    />
    <rect
      x='4'
      y='5'
      width='10'
      height='8'
      rx='1'
      stroke='currentColor'
      strokeWidth='1.2'
      strokeDasharray='2.5 1.5'
    />
  </svg>
);
const SvgNavbar = () => (
  <svg
    width='18'
    height='18'
    viewBox='0 0 18 18'
    fill='none'
  >
    <rect
      x='1'
      y='4'
      width='16'
      height='10'
      rx='1.5'
      stroke='currentColor'
      strokeWidth='1.4'
    />
    <circle
      cx='4.5'
      cy='9'
      r='1'
      fill='currentColor'
    />
    <circle
      cx='9'
      cy='9'
      r='1'
      fill='currentColor'
    />
    <circle
      cx='13.5'
      cy='9'
      r='1'
      fill='currentColor'
    />
  </svg>
);
const SvgAccordion = () => (
  <svg
    width='18'
    height='18'
    viewBox='0 0 18 18'
    fill='none'
  >
    <rect
      x='2'
      y='2.5'
      width='14'
      height='4'
      rx='1'
      stroke='currentColor'
      strokeWidth='1.3'
    />
    <rect
      x='2'
      y='8'
      width='14'
      height='4'
      rx='1'
      stroke='currentColor'
      strokeWidth='1.3'
    />
    <rect
      x='2'
      y='13.5'
      width='14'
      height='3'
      rx='1'
      stroke='currentColor'
      strokeWidth='1.3'
    />
    <path
      d='M13 4.5l-1.5 1.5-1.5-1.5'
      stroke='currentColor'
      strokeWidth='1.2'
      strokeLinecap='round'
      strokeLinejoin='round'
    />
  </svg>
);
const SvgVideo = () => (
  <svg
    width='18'
    height='18'
    viewBox='0 0 18 18'
    fill='none'
  >
    <rect
      x='1.5'
      y='3'
      width='15'
      height='12'
      rx='1.5'
      stroke='currentColor'
      strokeWidth='1.4'
    />
    <path
      d='M7.5 7l5 2-5 2V7z'
      stroke='currentColor'
      strokeWidth='1.2'
      strokeLinejoin='round'
      fill='currentColor'
      fillOpacity='0.2'
    />
  </svg>
);
const SvgSection = () => (
  <svg
    width='18'
    height='18'
    viewBox='0 0 18 18'
    fill='none'
  >
    <rect
      x='1'
      y='3'
      width='16'
      height='12'
      rx='1.5'
      stroke='currentColor'
      strokeWidth='1.3'
      strokeDasharray='3 2'
    />
  </svg>
);
const SvgDefault = () => (
  <svg
    width='18'
    height='18'
    viewBox='0 0 18 18'
    fill='none'
  >
    <rect
      x='2'
      y='2'
      width='14'
      height='14'
      rx='2'
      stroke='currentColor'
      strokeWidth='1.4'
    />
  </svg>
);

const SVG_ICON_MAP: Record<string, React.FC> = {
  [BasicType.TEXT]: SvgText,
  [AdvancedType.TEXT]: SvgText,
  [BasicType.IMAGE]: SvgImage,
  [AdvancedType.IMAGE]: SvgImage,
  [BasicType.BUTTON]: SvgButton,
  [AdvancedType.BUTTON]: SvgButton,
  [BasicType.SOCIAL]: SvgSocial,
  [AdvancedType.SOCIAL]: SvgSocial,
  [BasicType.DIVIDER]: SvgDivider,
  [AdvancedType.DIVIDER]: SvgDivider,
  [BasicType.SPACER]: SvgSpacer,
  [AdvancedType.SPACER]: SvgSpacer,
  [BasicType.HERO]: SvgHero,
  [AdvancedType.HERO]: SvgHero,
  [BasicType.WRAPPER]: SvgWrapper,
  [AdvancedType.WRAPPER]: SvgWrapper,
  [BasicType.NAVBAR]: SvgNavbar,
  [AdvancedType.NAVBAR]: SvgNavbar,
  [BasicType.ACCORDION]: SvgAccordion,
  [AdvancedType.ACCORDION]: SvgAccordion,
  [BasicType.SECTION]: SvgSection,
  [AdvancedType.SECTION]: SvgSection,
  'go-mailer-video': SvgVideo,
};

function BlockSvgIcon({ type }: { type: string }) {
  const Icon = SVG_ICON_MAP[type] ?? SvgDefault;
  return <Icon />;
}

export function Blocks() {
  const { categories = [] } = useExtensionProps();

  const defaultActiveKey = useMemo(
    () => [...categories.filter(item => item.active).map(item => item.label)],
    [categories],
  );
  return (
    <Collapse
      accordion
      defaultActiveKey={defaultActiveKey[0]}
      style={{ paddingBottom: 30, minHeight: '100%' }}
    >
      {categories.map((cat, index) => {
        if (cat.displayType === 'column') {
          return (
            <Collapse.Item
              key={index}
              contentStyle={{ padding: '0px 16px 8px' }}
              name={cat.label}
              header={cat.label}
            >
              <Space direction='vertical'>
                <div />
              </Space>
              {cat.blocks.map(item => (
                <LayoutItem
                  key={item.title}
                  title={item.title || ''}
                  columns={item.payload}
                />
              ))}

              <Space direction='vertical'>
                <div />
              </Space>
            </Collapse.Item>
          );
        }

        if (cat.displayType === 'custom') {
          return (
            <Collapse.Item
              key={index}
              contentStyle={{ padding: 0, paddingBottom: 0, paddingTop: 20 }}
              name={cat.label}
              header={cat.label}
            >
              <Grid.Row>
                {cat.blocks.map((item, index) => {
                  return <React.Fragment key={index}>{item}</React.Fragment>;
                })}
              </Grid.Row>
            </Collapse.Item>
          );
        }
        return (
          <Collapse.Item
            key={index}
            contentStyle={{ padding: 0, paddingBottom: 0, paddingTop: 10 }}
            name={cat.label}
            header={cat.label}
          >
            <div className={styles.blockGrid}>
              {cat.blocks.map((item, index) => {
                return (
                  <BlockItem
                    key={index}
                    {...(item as any)}
                  />
                );
              })}
            </div>
          </Collapse.Item>
        );
      })}
    </Collapse>
  );
}

function BlockItem({
  type,
  payload,
  title,
  filterType,
}: {
  type: string;
  payload?: Partial<IBlockData>;
  title?: string;
  filterType: string | undefined;
}) {
  const block = BlockManager.getBlockByType(type);

  return (
    <div className={styles.blockItem}>
      <BlockAvatarWrapper
        type={type}
        payload={payload}
      >
        <div className={styles.blockItemContainer}>
          <BlockSvgIcon type={type} />
          <span className={styles.blockItemLabel}>{title || block?.name}</span>
        </div>
      </BlockAvatarWrapper>
    </div>
  );
}

function LayoutItem({ columns, title }: { columns: string[][]; title: string }) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <p
        onClick={() => setVisible(v => !v)}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          cursor: 'pointer',
        }}
      >
        <span>{title}</span>
        {columns.length > 1 && (
          <span>{!visible ? <IconCaretRight /> : <IconCaretUp />}</span>
        )}
      </p>
      {columns.map((item, index) => {
        const hide = !visible && index !== 0;
        const payload = {
          type: AdvancedType.SECTION,
          attributes: {},
          children: item.map(col => ({
            type: AdvancedType.COLUMN,
            attributes: {
              width: col,
            },
            data: {
              value: {},
            },
            children: [],
          })),
        };

        return (
          <div
            key={index}
            style={{
              height: hide ? 0 : undefined,
              overflow: 'hidden',
              marginBottom: hide ? 0 : 20,
            }}
          >
            <BlockAvatarWrapper
              type={AdvancedType.SECTION}
              payload={payload}
            >
              <div
                style={{
                  border: '1px solid rgb(229, 229, 229)',
                  width: '100%',
                  padding: 10,
                }}
              >
                <div
                  style={{
                    height: 16,
                    border: '1px solid rgb(85, 85, 85)',
                    borderRadius: 3,
                    display: 'flex',
                  }}
                >
                  {item.map((column, index) => {
                    return (
                      <div
                        key={index}
                        style={{
                          borderRight:
                            index === item.length - 1
                              ? undefined
                              : '1px solid rgb(85, 85, 85)',
                          height: '100%',
                          width: column,
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            </BlockAvatarWrapper>
          </div>
        );
      })}
    </div>
  );
}
