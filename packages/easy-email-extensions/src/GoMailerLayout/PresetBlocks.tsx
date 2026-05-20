import { AdvancedType } from '@go-mailer/easy-email-core';
import { BlockAvatarWrapper } from '@go-mailer/easy-email-editor';
import React from 'react';
import styles from './index.module.scss';

// SVG placeholder — renders inline, no network request needed
const PLACEHOLDER_IMG =
  'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MDAiIGhlaWdodD0iNDAwIiB2aWV3Qm94PSIwIDAgNjAwIDQwMCI+PHJlY3Qgd2lkdGg9IjYwMCIgaGVpZ2h0PSI0MDAiIGZpbGw9IiNlOGU0ZTAiLz48cmVjdCB4PSIyMTUiIHk9IjEyNSIgd2lkdGg9IjE3MCIgaGVpZ2h0PSIxNTAiIHJ4PSIxMiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjYzhjNGMwIiBzdHJva2Utd2lkdGg9IjQiLz48Y2lyY2xlIGN4PSIyNTgiIGN5PSIxNjgiIHI9IjIwIiBmaWxsPSIjYzhjNGMwIi8+PHBhdGggZD0iTTIxNSAyNDAgTDI2OCAxOTIgTDMwOCAyMjIgTDM0NSAxOTggTDM4NSAyNDBaIiBmaWxsPSIjZDBjY2M4Ii8+PHRleHQgeD0iMzAwIiB5PSIzMTAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJzYW5zLXNlcmlmIiBmb250LXNpemU9IjIyIiBmaWxsPSIjYjhiNGIwIj5BZGQgYW4gaW1hZ2U8L3RleHQ+PC9zdmc+';

// ─── Preset payload builders ───────────────────────────────────────────────

const col = (children: any[], attrs: Record<string, string> = {}) => ({
  type: AdvancedType.COLUMN,
  attributes: { padding: '0px', ...attrs },
  data: { value: {} },
  children,
});

const imgBlock = (attrs: Record<string, string> = {}) => ({
  type: AdvancedType.IMAGE,
  attributes: {
    src: PLACEHOLDER_IMG,
    padding: '0px',
    width: '100%',
    height: 'auto',
    align: 'center',
    ...attrs,
  },
  data: { value: {} },
  children: [],
});

const textBlock = (content: string, attrs: Record<string, string> = {}) => ({
  type: AdvancedType.TEXT,
  attributes: {
    padding: '6px 16px',
    'font-size': '14px',
    color: '#1a1814',
    ...attrs,
  },
  data: { value: { content } },
  children: [],
});

const btnBlock = (label: string, attrs: Record<string, string> = {}) => ({
  type: AdvancedType.BUTTON,
  attributes: {
    padding: '6px 0px 0px',
    'inner-padding': '9px 20px',
    'background-color': '#1a1814',
    color: '#ffffff',
    'font-size': '12px',
    'font-weight': '600',
    'border-radius': '100px',
    align: 'center',
    ...attrs,
  },
  data: { value: { content: label } },
  children: [],
});

const section = (children: any[], attrs: Record<string, string> = {}) => ({
  type: AdvancedType.SECTION,
  attributes: { padding: '20px 0px', ...attrs },
  data: { value: {} },
  children,
});

// ─── 1. Header — Centered Logo + Tagline ──────────────────────────────────

const headerCenteredPayload = section(
  [
    col(
      [
        imgBlock({ width: '140px', padding: '0px 0px 8px' }),
        textBlock(
          '<p style="text-align:center;font-weight:700;font-size:18px;margin:0;">Company Name</p>',
          { padding: '0px 24px 4px', 'font-size': '18px' },
        ),
        textBlock(
          '<p style="text-align:center;color:#6b6660;margin:0;">Your tagline or one-line description</p>',
          { padding: '0px 24px 0px', 'font-size': '13px', color: '#6b6660' },
        ),
      ],
      { padding: '0px 24px' },
    ),
  ],
  { 'background-color': '#ffffff', padding: '28px 0px 20px' },
);

// ─── 2. Header — Logo Left + Nav Right ────────────────────────────────────

const headerNavPayload = section(
  [
    col([imgBlock({ width: '120px', padding: '0px', align: 'left' })], {
      padding: '0px 12px 0px 24px',
      'vertical-align': 'middle',
    }),
    col(
      [
        textBlock(
          '<p style="text-align:right;margin:0;"><a href="#" style="color:#1a1814;text-decoration:none;font-weight:500;margin-left:20px;">Home</a><a href="#" style="color:#1a1814;text-decoration:none;font-weight:500;margin-left:20px;">Features</a><a href="#" style="color:#1a1814;text-decoration:none;font-weight:500;margin-left:20px;">Pricing</a></p>',
          { padding: '0px 24px 0px 12px', 'font-size': '13px' },
        ),
      ],
      { padding: '0px', 'vertical-align': 'middle' },
    ),
  ],
  { 'background-color': '#ffffff', padding: '16px 0px' },
);

// ─── 3. Header — Dark Hero Banner ─────────────────────────────────────────

const headerHeroPayload = section(
  [
    col(
      [
        textBlock(
          '<p style="text-align:center;font-weight:700;font-size:28px;line-height:1.25;margin:0;color:#ffffff;">Big Headline That Grabs Attention</p>',
          { padding: '0px 32px 12px', 'font-size': '28px', color: '#ffffff' },
        ),
        textBlock(
          '<p style="text-align:center;color:#c8c4c0;margin:0;">Supporting subtitle text that explains your key value proposition.</p>',
          { padding: '0px 32px 20px', 'font-size': '15px', color: '#c8c4c0' },
        ),
        btnBlock('Get Started', {
          'background-color': '#6366f1',
          color: '#ffffff',
          'font-size': '13px',
          'inner-padding': '10px 24px',
          padding: '0px',
        }),
      ],
      { padding: '0px 24px' },
    ),
  ],
  { 'background-color': '#1a1814', padding: '48px 0px 40px' },
);

// ─── 4. Product Card (single) ──────────────────────────────────────────────

const singleProductCardPayload = section(
  [
    col(
      [
        imgBlock({ width: '100%', padding: '0px' }),
        textBlock(
          '<p style="text-align:center;font-weight:600;margin:0;">Product Name</p>',
          { padding: '12px 16px 4px', 'font-size': '14px' },
        ),
        textBlock('<p style="text-align:center;color:#6b6660;margin:0;">$29.99</p>', {
          padding: '0px 16px 12px',
          'font-size': '13px',
        }),
        btnBlock('Buy Now'),
      ],
      {
        padding: '0px',
        border: '1px solid rgba(26,24,20,0.08)',
        'background-color': '#ffffff',
        'border-radius': '8px',
      },
    ),
  ],
  { padding: '16px 24px', 'background-color': '#f7f5f2' },
);

// ─── 4b. Product Card (3-up) ───────────────────────────────────────────────

const makeProductCol = () =>
  col(
    [
      imgBlock({ width: '160px', padding: '0px' }),
      textBlock(
        '<p style="text-align:center;font-weight:600;margin:0;">Product Name</p>',
        { padding: '5px 4px 1px', 'font-size': '13px' },
      ),
      textBlock('<p style="text-align:center;color:#6b6660;margin:0;">$29.99</p>', {
        padding: '0px 4px 4px',
        'font-size': '12px',
      }),
      btnBlock('Buy Now'),
    ],
    {
      padding: '8px',
      border: '1px solid rgba(26,24,20,0.08)',
      'background-color': '#ffffff',
    },
  );

const productCardPayload = section(
  [makeProductCol(), makeProductCol(), makeProductCol()],
  { padding: '20px 8px', 'background-color': '#f7f5f2' },
);

// ─── 4. Quote / Testimonial ────────────────────────────────────────────────

const quotePayload = section(
  [
    col([
      textBlock(
        '<p style="text-align:center;font-size:18px;font-style:italic;line-height:1.5;margin:0;">&ldquo;This product changed the way we work. Highly recommended!&rdquo;</p>',
        { padding: '0px 24px', 'font-size': '18px', color: '#1a1814' },
      ),
      textBlock(
        '<p style="text-align:center;font-weight:600;letter-spacing:0.04em;text-transform:uppercase;margin:0;">— Jane Doe, Acme Inc.</p>',
        { padding: '12px 24px 0px', 'font-size': '11px', color: '#6b6660' },
      ),
    ]),
  ],
  { 'background-color': '#f7f5f2', padding: '32px 0px' },
);

// ─── 5. Footer ─────────────────────────────────────────────────────────────

const footerPayload = {
  type: AdvancedType.WRAPPER,
  attributes: { 'background-color': '#f7f5f2', padding: '0px' },
  data: { value: {} },
  children: [
    section(
      [
        col([
          {
            type: AdvancedType.SOCIAL,
            attributes: {
              align: 'center',
              padding: '0px 0px 12px',
              'icon-size': '22px',
              'icon-padding': '0px',
              'inner-padding': '0px 4px',
              mode: 'horizontal',
            },
            data: {
              value: {
                elements: [
                  {
                    href: 'https://facebook.com',
                    target: '_blank',
                    src: 'https://files.go-mailer.com/images/c78f66243558c6935e896aae5d6ca636_facebook.png',
                    content: '',
                  },
                  {
                    href: 'https://instagram.com',
                    target: '_blank',
                    src: 'https://files.go-mailer.com/images/e5ad6e950e3d5b7e2a87a7ac5b67bcf5_instagram.png',
                    content: '',
                  },
                  {
                    href: 'https://x.com',
                    target: '_blank',
                    src: 'https://files.go-mailer.com/images/6352d995b0c2a0f882503daa1d99a2e7_twitter.png',
                    content: '',
                  },
                  {
                    href: 'https://linkedin.com',
                    target: '_blank',
                    src: 'https://files.go-mailer.com/images/4fa462bb6559d22aa463e908d64bf9de_linkedin.png',
                    content: '',
                  },
                ],
              },
            },
            children: [],
          },
          {
            type: AdvancedType.DIVIDER,
            attributes: {
              padding: '0px 24px 8px',
              'border-width': '1px',
              'border-color': 'rgba(26,24,20,0.12)',
            },
            data: { value: {} },
            children: [],
          },
          textBlock(
            '<p style="text-align:center;"><a href="#" style="color:#6366f1;text-decoration:underline;">Unsubscribe</a> &nbsp;·&nbsp; <a href="#" style="color:#6b6660;text-decoration:none;">Privacy Policy</a></p>',
            { padding: '0px 24px 4px', 'font-size': '12px', color: '#6b6660' },
          ),
          textBlock(
            '<p style="text-align:center;">© 2024 Your Company · 123 Main St, City, Country</p>',
            { padding: '0px 24px 12px', 'font-size': '11px', color: '#9e9a96' },
          ),
        ]),
      ],
      { padding: '16px 0px 0px' },
    ),
  ],
};

// ─── Preset card component ─────────────────────────────────────────────────

interface PresetCardProps {
  label: string;
  type: string;
  payload: object;
  thumbnail: React.ReactNode;
}

function PresetCard({ label, type, payload, thumbnail }: PresetCardProps) {
  return (
    <div className={styles.presetItem}>
      <BlockAvatarWrapper
        type={type}
        payload={payload as any}
      >
        <div className={styles.presetCard}>
          <div className={styles.presetThumb}>{thumbnail}</div>
          <span className={styles.presetLabel}>{label}</span>
        </div>
      </BlockAvatarWrapper>
    </div>
  );
}

// ─── Thumbnails ────────────────────────────────────────────────────────────

// ─── Thumbnails ────────────────────────────────────────────────────────────

const ThumbHeaderCentered = () => (
  <svg
    width='56'
    height='44'
    viewBox='0 0 56 44'
    fill='none'
  >
    <rect
      x='4'
      y='4'
      width='48'
      height='36'
      rx='3'
      fill='#ffffff'
      stroke='#e8e4e0'
      strokeWidth='1'
    />
    <rect
      x='18'
      y='9'
      width='20'
      height='8'
      rx='2'
      fill='#e8e4e0'
    />
    <rect
      x='14'
      y='20'
      width='28'
      height='3'
      rx='1.5'
      fill='#c8c4c0'
    />
    <rect
      x='18'
      y='25'
      width='20'
      height='2'
      rx='1'
      fill='#d8d4d0'
    />
  </svg>
);

const ThumbHeaderNav = () => (
  <svg
    width='56'
    height='44'
    viewBox='0 0 56 44'
    fill='none'
  >
    <rect
      x='4'
      y='4'
      width='48'
      height='36'
      rx='3'
      fill='#ffffff'
      stroke='#e8e4e0'
      strokeWidth='1'
    />
    <rect
      x='8'
      y='16'
      width='14'
      height='12'
      rx='2'
      fill='#e8e4e0'
    />
    <rect
      x='28'
      y='19'
      width='8'
      height='2'
      rx='1'
      fill='#c8c4c0'
    />
    <rect
      x='38'
      y='19'
      width='8'
      height='2'
      rx='1'
      fill='#c8c4c0'
    />
    <rect
      x='28'
      y='23'
      width='6'
      height='2'
      rx='1'
      fill='#d8d4d0'
    />
  </svg>
);

const ThumbHeaderHero = () => (
  <svg
    width='56'
    height='44'
    viewBox='0 0 56 44'
    fill='none'
  >
    <rect
      x='4'
      y='4'
      width='48'
      height='36'
      rx='3'
      fill='#1a1814'
    />
    <rect
      x='10'
      y='13'
      width='36'
      height='4'
      rx='2'
      fill='rgba(255,255,255,0.5)'
    />
    <rect
      x='14'
      y='20'
      width='28'
      height='2.5'
      rx='1.25'
      fill='rgba(255,255,255,0.25)'
    />
    <rect
      x='20'
      y='25'
      width='16'
      height='6'
      rx='3'
      fill='#6366f1'
    />
  </svg>
);

const ThumbSingleProduct = () => (
  <svg
    width='56'
    height='44'
    viewBox='0 0 56 44'
    fill='none'
  >
    {/* Full-width card */}
    <rect
      x='4'
      y='2'
      width='48'
      height='40'
      rx='3'
      fill='#f4f2ef'
    />
    {/* Image placeholder */}
    <rect
      x='4'
      y='2'
      width='48'
      height='20'
      rx='3'
      fill='#e8e4e0'
    />
    {/* Mountain icon in image */}
    <path
      d='M22 18 l6-8 l4 5 l2-3 l6 6 Z'
      fill='#c8c4c0'
      opacity='0.7'
    />
    {/* Title bar */}
    <rect
      x='10'
      y='26'
      width='28'
      height='2.5'
      rx='1'
      fill='#c8c4c0'
    />
    {/* Price bar */}
    <rect
      x='18'
      y='30.5'
      width='14'
      height='2'
      rx='1'
      fill='#d0ccc8'
    />
    {/* Button */}
    <rect
      x='12'
      y='35'
      width='28'
      height='5'
      rx='2.5'
      fill='#1a1814'
      opacity='0.75'
    />
  </svg>
);

const ThumbProductCard = () => (
  <svg
    width='56'
    height='44'
    viewBox='0 0 56 44'
    fill='none'
  >
    {[0, 1, 2].map(i => (
      <g
        key={i}
        transform={`translate(${4 + i * 17}, 0)`}
      >
        <rect
          x='0'
          y='4'
          width='14'
          height='14'
          rx='2'
          fill='#e8e4e0'
        />
        <rect
          x='1'
          y='20'
          width='12'
          height='2.5'
          rx='1'
          fill='#c8c4c0'
        />
        <rect
          x='2'
          y='24'
          width='10'
          height='2'
          rx='1'
          fill='#d8d4d0'
        />
        <rect
          x='1'
          y='28'
          width='12'
          height='4'
          rx='2'
          fill='#1a1814'
          opacity='0.7'
        />
      </g>
    ))}
  </svg>
);

const ThumbQuote = () => (
  <svg
    width='56'
    height='44'
    viewBox='0 0 56 44'
    fill='none'
  >
    <rect
      x='4'
      y='4'
      width='48'
      height='36'
      rx='3'
      fill='#f7f5f2'
    />
    <rect
      x='8'
      y='16'
      width='40'
      height='2.5'
      rx='1'
      fill='#c8c4c0'
    />
    <rect
      x='10'
      y='21'
      width='36'
      height='2.5'
      rx='1'
      fill='#d8d4d0'
    />
    <rect
      x='14'
      y='26'
      width='28'
      height='2'
      rx='1'
      fill='#e8e4e0'
    />
    <rect
      x='18'
      y='33'
      width='20'
      height='1.5'
      rx='0.75'
      fill='#c8c4c0'
    />
  </svg>
);

const ThumbFooter = () => (
  <svg
    width='56'
    height='44'
    viewBox='0 0 56 44'
    fill='none'
  >
    <rect
      x='4'
      y='4'
      width='48'
      height='36'
      rx='3'
      fill='#f7f5f2'
    />
    {[0, 1, 2, 3].map(i => (
      <circle
        key={i}
        cx={14 + i * 9}
        cy={14}
        r='3.5'
        fill='#d8d4d0'
      />
    ))}
    <rect
      x='8'
      y='21'
      width='40'
      height='1'
      rx='0.5'
      fill='rgba(26,24,20,0.12)'
    />
    <rect
      x='14'
      y='26'
      width='28'
      height='2'
      rx='1'
      fill='#c8c4c0'
    />
    <rect
      x='16'
      y='31'
      width='24'
      height='1.5'
      rx='0.75'
      fill='#d8d4d0'
    />
  </svg>
);

// ─── Exports ───────────────────────────────────────────────────────────────

export const presetBlocks: React.ReactNode[] = [
  <PresetCard
    key='header-centered'
    label='Logo + Tagline'
    type={AdvancedType.SECTION}
    payload={headerCenteredPayload}
    thumbnail={<ThumbHeaderCentered />}
  />,
  <PresetCard
    key='header-nav'
    label='Logo + Nav'
    type={AdvancedType.SECTION}
    payload={headerNavPayload}
    thumbnail={<ThumbHeaderNav />}
  />,
  <PresetCard
    key='header-hero'
    label='Hero Banner'
    type={AdvancedType.SECTION}
    payload={headerHeroPayload}
    thumbnail={<ThumbHeaderHero />}
  />,
  <PresetCard
    key='product-card-single'
    label='Single Product'
    type={AdvancedType.SECTION}
    payload={singleProductCardPayload}
    thumbnail={<ThumbSingleProduct />}
  />,
  <PresetCard
    key='product-card'
    label='Products (3-up)'
    type={AdvancedType.SECTION}
    payload={productCardPayload}
    thumbnail={<ThumbProductCard />}
  />,
  <PresetCard
    key='testimonial'
    label='Testimonial'
    type={AdvancedType.SECTION}
    payload={quotePayload}
    thumbnail={<ThumbQuote />}
  />,
  <PresetCard
    key='footer'
    label='Footer'
    type={AdvancedType.WRAPPER}
    payload={footerPayload}
    thumbnail={<ThumbFooter />}
  />,
];
