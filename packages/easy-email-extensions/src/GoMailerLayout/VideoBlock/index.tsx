import {
  BasicType,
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
    'container-background-color': string;
  },
  Record<string, never>
>;

// SVG placeholder — renders inline, no network request needed
const PLACEHOLDER =
  'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MDAiIGhlaWdodD0iNDAwIiB2aWV3Qm94PSIwIDAgNjAwIDQwMCI+PHJlY3Qgd2lkdGg9IjYwMCIgaGVpZ2h0PSI0MDAiIGZpbGw9IiNlOGU0ZTAiLz48cmVjdCB4PSIxODAiIHk9IjEyMCIgd2lkdGg9IjI0MCIgaGVpZ2h0PSIxNjAiIHJ4PSIxMiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjYzhjNGMwIiBzdHJva2Utd2lkdGg9IjQiLz48Y2lyY2xlIGN4PSIzMDAiIGN5PSIyMDAiIHI9IjQ4IiBmaWxsPSJyZ2JhKDI2LDI0LDIwLDAuMTIpIi8+PHBvbHlnb24gcG9pbnRzPSIyODAsMTcwIDI4MCwyMzAgMzQ4LDIwMCIgZmlsbD0iI2M4YzRjMCIvPjx0ZXh0IHg9IjMwMCIgeT0iMzIwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIyMiIgZmlsbD0iI2I4YjRiMCI+QWRkIGEgdGh1bWJuYWlsPC90ZXh0Pjwvc3ZnPg==';

export const VideoBlock = createCustomBlock<IVideoBlock>({
  name: 'Video',
  type: VideoBlockType,
  validParentType: [BasicType.COLUMN, 'advanced_column' as any],
  create: payload => {
    const defaultData: IVideoBlock = {
      type: VideoBlockType,
      data: { value: {} },
      attributes: {
        src: PLACEHOLDER,
        href: '',
        width: '600px',
        'container-background-color': '#ffffff',
      },
      children: [],
    };
    return mergeBlock(defaultData, payload);
  },
  render: ({ data, idx, mode }) => {
    const { src, href, width } = data.attributes;
    return (
      <Image
        css-class={mode === 'testing' ? getPreviewClassName(idx!, data.type) : ''}
        src={src}
        href={href || undefined}
        target='_blank'
        width={width}
        padding='0px'
        align='center'
        container-background-color={data.attributes['container-background-color']}
      />
    );
  },
});
