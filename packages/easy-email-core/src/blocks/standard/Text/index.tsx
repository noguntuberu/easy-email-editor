import React from 'react';
import { IBlockData } from '@core/typings';
import { BasicType } from '@core/constants';
import { createBlock } from '@core/utils/createBlock';
import { merge } from 'lodash';
import { BasicBlock } from '@core/components/BasicBlock';
import { t } from '@core/utils';

export type IText = IBlockData<
  {
    color?: string;
    'font-family'?: string;
    'font-size'?: string;
    'font-style'?: string;
    'font-weight'?: string;
    'line-height'?: string;
    'letter-spacing'?: string;
    height?: string;
    'text-decoration'?: string;
    'text-transform'?: string;
    align?: string;
    'container-background-color'?: string;
    width?: string;
    padding?: string;
    border?: string;
    'border-width'?: string;
    'border-color'?: string;
    'border-radius'?: string;
    'border-top'?: string;
    'border-right'?: string;
    'border-bottom'?: string;
    'border-left'?: string;
  },
  {
    content: string;
  }
>;

export const Text = createBlock<IText>({
  get name() {
    return t('Text');
  },
  type: BasicType.TEXT,
  create: payload => {
    const defaultData: IText = {
      type: BasicType.TEXT,
      data: {
        value: {
          content: t('Make it easy for everyone to compose emails!'),
        },
      },
      attributes: {
        padding: '10px 25px 10px 25px',
        align: 'left',
        'container-background-color': '',
      },
      children: [],
    };
    return merge(defaultData, payload);
  },
  validParentType: [BasicType.COLUMN, BasicType.HERO],
  render(params) {
    const { data } = params;
    const attrs = data.attributes as any;
    const borderStyle = attrs['border'];
    const borderWidth = attrs['border-width'];
    const borderColor = attrs['border-color'];
    const borderRadius = attrs['border-radius'];

    // Per-side borders (individual edit mode). Each holds a full CSS shorthand,
    // e.g. "1px solid #000".
    const sides = ['top', 'right', 'bottom', 'left'] as const;
    const sideEntries = sides
      .map(side => [side, attrs[`border-${side}`]] as const)
      .filter(([, value]) => value && value !== 'none');

    const hasShorthand = borderStyle && borderStyle !== 'none';
    const hasSideBorder = sideEntries.length > 0;
    const hasBorder = hasShorthand || hasSideBorder;

    const wrapperStyles: string[] = [];
    if (hasShorthand) {
      const borderShorthand = [borderWidth, borderStyle, borderColor]
        .filter(Boolean)
        .join(' ');
      wrapperStyles.push(`border:${borderShorthand}`);
    }
    // Per-side declarations override the shorthand for the matching side.
    for (const [side, value] of sideEntries) {
      wrapperStyles.push(`border-${side}:${value}`);
    }
    if (borderRadius) wrapperStyles.push(`border-radius:${borderRadius}`);

    // When a border is visible, move padding inside the border div so the user
    // can control the gap between the border and the content via the Padding field.
    const padding = attrs['padding'];
    if (hasBorder && padding) {
      wrapperStyles.push(`padding:${padding}`);
    }

    const content =
      wrapperStyles.length > 0
        ? `<div style="${wrapperStyles.join(';')}">${data.data.value.content}</div>`
        : data.data.value.content;

    // Strip border attrs (mj-text ignores them).
    const stripKeys = [
      'border',
      'border-width',
      'border-color',
      'border-radius',
      'border-top',
      'border-right',
      'border-bottom',
      'border-left',
    ];
    const cleanAttrs = Object.fromEntries(
      Object.entries(data.attributes).filter(([k]) => !stripKeys.includes(k)),
    ) as IText['attributes'];
    // When a border is active, the padding has been moved inside the border div
    // above. Force the outer mj-text padding to 0 — removing the attribute is not
    // enough because MJML falls back to its default mj-text padding (10px 25px),
    // which would push the border inward, leaving a gap between the block edge
    // and the border.
    if (hasBorder) (cleanAttrs as any).padding = '0px';
    const cleanParams = { ...params, data: { ...data, attributes: cleanAttrs } };

    return (
      <BasicBlock
        params={cleanParams}
        tag='mj-text'
      >
        {content}
      </BasicBlock>
    );
  },
});
