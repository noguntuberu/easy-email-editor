import React from 'react';

/**
 * A consistent, dimensionally-uniform set of rich-text toolbar icons.
 *
 * Every icon shares the same 24×24 viewBox, 16px render size, 2px rounded
 * stroke and `currentColor` fill so they inherit the toolbar button color
 * (including the active/hover states). This keeps every button visually
 * aligned, unlike the previous mix of icon-font glyphs.
 */
export interface ToolIconProps {
  size?: number;
  style?: React.CSSProperties;
}

const Svg: React.FC<ToolIconProps & { children: React.ReactNode }> = ({
  size = 16,
  style,
  children,
}) => (
  <svg
    width={size}
    height={size}
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth={2}
    strokeLinecap='round'
    strokeLinejoin='round'
    style={{ display: 'block', ...style }}
    aria-hidden='true'
    focusable='false'
  >
    {children}
  </svg>
);

export const BoldIcon: React.FC<ToolIconProps> = props => (
  <Svg {...props}>
    <path d='M7 5h6.2a3.4 3.4 0 0 1 0 6.8H7z' />
    <path d='M7 11.8h7a3.6 3.6 0 0 1 0 7.2H7z' />
  </Svg>
);

export const ItalicIcon: React.FC<ToolIconProps> = props => (
  <Svg {...props}>
    <line
      x1='19'
      y1='5'
      x2='11'
      y2='5'
    />
    <line
      x1='13'
      y1='19'
      x2='5'
      y2='19'
    />
    <line
      x1='15'
      y1='5'
      x2='9'
      y2='19'
    />
  </Svg>
);

export const UnderlineIcon: React.FC<ToolIconProps> = props => (
  <Svg {...props}>
    <path d='M6 4v6a6 6 0 0 0 12 0V4' />
    <line
      x1='4'
      y1='20'
      x2='20'
      y2='20'
    />
  </Svg>
);

export const StrikeThroughIcon: React.FC<ToolIconProps> = props => (
  <Svg {...props}>
    <line
      x1='4'
      y1='12'
      x2='20'
      y2='12'
    />
    <path d='M16.5 6.5C15.5 5 13.8 4.5 12 4.5 9 4.5 7 6 7 8.2c0 1 .4 1.8 1.1 2.5' />
    <path d='M7.2 14c.2 2.1 2.2 3.5 5 3.5 3 0 5-1.4 5-3.8' />
  </Svg>
);

export const LinkIcon: React.FC<ToolIconProps> = props => (
  <Svg {...props}>
    <path d='M10 13a5 5 0 0 0 7.07 0l2.12-2.12a5 5 0 0 0-7.07-7.07L10.7 5.26' />
    <path d='M14 11a5 5 0 0 0-7.07 0l-2.12 2.12a5 5 0 0 0 7.07 7.07l1.4-1.4' />
  </Svg>
);

export const UnlinkIcon: React.FC<ToolIconProps> = props => (
  <Svg {...props}>
    <path d='M18.84 12.25l1-1a3.5 3.5 0 0 0-4.95-4.95l-1 1' />
    <path d='M5.17 11.75l-1 1a3.5 3.5 0 0 0 4.95 4.95l1-1' />
    <line
      x1='8'
      y1='2'
      x2='8'
      y2='5'
    />
    <line
      x1='2'
      y1='8'
      x2='5'
      y2='8'
    />
    <line
      x1='16'
      y1='19'
      x2='16'
      y2='22'
    />
    <line
      x1='19'
      y1='16'
      x2='22'
      y2='16'
    />
  </Svg>
);

export const AlignLeftIcon: React.FC<ToolIconProps> = props => (
  <Svg {...props}>
    <line
      x1='4'
      y1='6'
      x2='20'
      y2='6'
    />
    <line
      x1='4'
      y1='12'
      x2='14'
      y2='12'
    />
    <line
      x1='4'
      y1='18'
      x2='17'
      y2='18'
    />
  </Svg>
);

export const AlignCenterIcon: React.FC<ToolIconProps> = props => (
  <Svg {...props}>
    <line
      x1='4'
      y1='6'
      x2='20'
      y2='6'
    />
    <line
      x1='7'
      y1='12'
      x2='17'
      y2='12'
    />
    <line
      x1='5'
      y1='18'
      x2='19'
      y2='18'
    />
  </Svg>
);

export const AlignRightIcon: React.FC<ToolIconProps> = props => (
  <Svg {...props}>
    <line
      x1='4'
      y1='6'
      x2='20'
      y2='6'
    />
    <line
      x1='10'
      y1='12'
      x2='20'
      y2='12'
    />
    <line
      x1='7'
      y1='18'
      x2='20'
      y2='18'
    />
  </Svg>
);

export const AlignJustifyIcon: React.FC<ToolIconProps> = props => (
  <Svg {...props}>
    <line
      x1='4'
      y1='6'
      x2='20'
      y2='6'
    />
    <line
      x1='4'
      y1='12'
      x2='20'
      y2='12'
    />
    <line
      x1='4'
      y1='18'
      x2='20'
      y2='18'
    />
  </Svg>
);

export const ListOrderedIcon: React.FC<ToolIconProps> = props => (
  <Svg {...props}>
    <line
      x1='10'
      y1='6'
      x2='20'
      y2='6'
    />
    <line
      x1='10'
      y1='12'
      x2='20'
      y2='12'
    />
    <line
      x1='10'
      y1='18'
      x2='20'
      y2='18'
    />
    <path
      d='M4 5h1.2v4'
      strokeWidth={1.6}
    />
    <path
      d='M3.8 14.2c0-.6.5-1 1.1-1 .6 0 1.1.4 1.1 1 0 .9-2.2 1.4-2.2 2.8H6'
      strokeWidth={1.6}
    />
  </Svg>
);

export const ListUnorderedIcon: React.FC<ToolIconProps> = props => (
  <Svg {...props}>
    <line
      x1='9'
      y1='6'
      x2='20'
      y2='6'
    />
    <line
      x1='9'
      y1='12'
      x2='20'
      y2='12'
    />
    <line
      x1='9'
      y1='18'
      x2='20'
      y2='18'
    />
    <circle
      cx='4.5'
      cy='6'
      r='1.4'
      fill='currentColor'
      stroke='none'
    />
    <circle
      cx='4.5'
      cy='12'
      r='1.4'
      fill='currentColor'
      stroke='none'
    />
    <circle
      cx='4.5'
      cy='18'
      r='1.4'
      fill='currentColor'
      stroke='none'
    />
  </Svg>
);

export const HorizontalRuleIcon: React.FC<ToolIconProps> = props => (
  <Svg {...props}>
    <line
      x1='4'
      y1='12'
      x2='20'
      y2='12'
    />
    <line
      x1='6'
      y1='7'
      x2='18'
      y2='7'
      strokeWidth={1.3}
      opacity={0.45}
    />
    <line
      x1='6'
      y1='17'
      x2='18'
      y2='17'
      strokeWidth={1.3}
      opacity={0.45}
    />
  </Svg>
);

export const RemoveFormatIcon: React.FC<ToolIconProps> = props => (
  <Svg {...props}>
    <path d='M4 7V4h16v3' />
    <path d='M5 20h6' />
    <path d='M13 4 8 20' />
    <path d='m15 15 5 5' />
    <path d='m20 15-5 5' />
  </Svg>
);

export const FontColorIcon: React.FC<ToolIconProps> = props => (
  <Svg {...props}>
    <path d='M6 17 11 5l5 12' />
    <line
      x1='7.7'
      y1='13'
      x2='14.3'
      y2='13'
    />
  </Svg>
);

export const BgColorIcon: React.FC<ToolIconProps> = props => (
  <Svg {...props}>
    <path d='m9 11-6 6v3h4l5-5' />
    <path d='M13 6 18.5 11.5 13.5 16.5 8 11z' />
    <path d='m13 6 3-3 5 5-3 3' />
  </Svg>
);

export const MergeTagsIcon: React.FC<ToolIconProps> = props => (
  <Svg {...props}>
    <path d='M8 4a3 3 0 0 0-3 3v2.5L3 12l2 2.5V17a3 3 0 0 0 3 3' />
    <path d='M16 4a3 3 0 0 1 3 3v2.5L21 12l-2 2.5V17a3 3 0 0 1-3 3' />
  </Svg>
);

export const PersonalizationIcon: React.FC<ToolIconProps> = props => (
  <Svg {...props}>
    <circle
      cx='12'
      cy='8'
      r='3.2'
    />
    <path d='M5.5 20a6.5 6.5 0 0 1 13 0' />
  </Svg>
);
