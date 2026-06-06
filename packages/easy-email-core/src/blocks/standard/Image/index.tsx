import React, { CSSProperties } from 'react';
import { IBlock, IBlockData } from '@core/typings';
import { BasicType } from '@core/constants';
import { createBlock } from '@core/utils/createBlock';
import { merge } from 'lodash';
import { t } from '@core/utils';
import { BasicBlock } from '@core/components/BasicBlock';

const IMAGE_PLACEHOLDER_SRC = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="100" viewBox="0 0 600 100">
    <rect width="600" height="100" fill="#f4f2ef"/>
    <rect x="1" y="1" width="598" height="98" rx="4" fill="none" stroke="#dedad6" stroke-width="1.5" stroke-dasharray="8 4"/>
    <g transform="translate(286,29)">
      <rect width="28" height="22" rx="3" fill="none" stroke="#c8c4c0" stroke-width="1.5"/>
      <circle cx="8" cy="7" r="3" fill="#c8c4c0"/>
      <path d="M0 17 L9 11 L15 15 L20 9 L28 16 L28 22 L0 22Z" fill="#dedad6"/>
    </g>
    <text x="300" y="67" text-anchor="middle" font-family="Inter,sans-serif" font-size="11" font-weight="500" fill="#b5b1ac">Click to add image</text>
  </svg>`
)}`;

export type IImage = IBlockData<{
  alt?: string;
  src?: string;
  title?: string;
  href?: string;
  target?: string;
  border?: string;
  'border-width'?: string;
  'border-color'?: string;
  height?: string;
  'text-decoration'?: string;
  'text-transform'?: CSSProperties['textTransform'];
  align?: CSSProperties['textAlign'];
  'container-background-color'?: string;
  width?: string;
  padding?: string;
}>;

export const Image: IBlock<IImage> = createBlock({
  get name() {
    return t('Image');
  },
  type: BasicType.IMAGE,
  create: payload => {
    const defaultData: IImage = {
      type: BasicType.IMAGE,
      data: {
        value: {},
      },
      attributes: {
        align: 'center',
        height: 'auto',
        padding: '10px 25px 10px 25px',
        src: '',
        'container-background-color': '',
        width: '600px',
      },
      children: [],
    };
    return merge(defaultData, payload);
  },
  validParentType: [BasicType.COLUMN, BasicType.HERO],
  render(params) {
    const src = params.data.attributes.src;
    const effectiveSrc =
      params.mode === 'testing' && !src ? IMAGE_PLACEHOLDER_SRC : src;
    return (
      <BasicBlock
        params={{
          ...params,
          data: {
            ...params.data,
            attributes: { ...params.data.attributes, src: effectiveSrc },
          },
        }}
        tag='mj-image'
      />
    );
  },
});
