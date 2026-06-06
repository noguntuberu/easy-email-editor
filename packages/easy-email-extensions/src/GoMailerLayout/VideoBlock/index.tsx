import {
  BasicType,
  AdvancedType,
  IBlockData,
  createCustomBlock,
  mergeBlock,
  getPreviewClassName,
} from '@go-mailer/easy-email-core';
import { components } from '@go-mailer/easy-email-core';
import React from 'react';

const { Image } = components;

export const VideoBlockType = 'go-mailer-video';

export type IVideoBlock = IBlockData<
  {
    src: string;
    href: string;
    width: string;
    height: string;
    'container-background-color': string;
  },
  Record<string, never>
>;

const VIDEO_PLACEHOLDER_SRC = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="100" viewBox="0 0 600 100">
    <rect width="600" height="100" fill="#f4f2ef"/>
    <rect x="1" y="1" width="598" height="98" rx="4" fill="none" stroke="#dedad6" stroke-width="1.5" stroke-dasharray="8 4"/>
    <g transform="translate(286,29)">
      <rect width="28" height="22" rx="3" fill="none" stroke="#c8c4c0" stroke-width="1.5"/>
      <polygon points="10,5 10,17 21,11" fill="#c8c4c0"/>
    </g>
    <text x="300" y="67" text-anchor="middle" font-family="Inter,sans-serif" font-size="11" font-weight="500" fill="#b5b1ac">Click to add video thumbnail</text>
  </svg>`
)}`;

export const VideoBlock = createCustomBlock<IVideoBlock>({
  name: 'Video',
  type: VideoBlockType,
  validParentType: [BasicType.COLUMN, BasicType.HERO, BasicType.WRAPPER, AdvancedType.COLUMN, AdvancedType.HERO, AdvancedType.WRAPPER],
  create: payload => {
    const defaultData: IVideoBlock = {
      type: VideoBlockType,
      data: { value: {} },
      attributes: {
        src: '',
        href: '',
        width: '600px',
        height: 'auto',
        'container-background-color': '',
      },
      children: [],
    };
    return mergeBlock(defaultData, payload);
  },
  render: ({ data, idx, mode }) => {
    const { src, href, width, height } = data.attributes;
    const effectiveSrc = mode === 'testing' && !src ? VIDEO_PLACEHOLDER_SRC : src;

    return (
      <Image
        css-class={mode === 'testing' ? getPreviewClassName(idx!, data.type) : ''}
        src={effectiveSrc}
        href={href || undefined}
        target='_blank'
        width={width}
        height={height || undefined}
        padding='0px'
        align='center'
        container-background-color={data.attributes['container-background-color']}
      />
    );
  },
});
