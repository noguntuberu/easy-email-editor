import React from 'react';
import { IBlock, IBlockData } from '@core/typings';
import { BasicType } from '@core/constants';
import { createBlock } from '@core/utils/createBlock';
import { mergeBlock } from '@core/utils/mergeBlock';
import { t } from '@core/utils';
import { BasicBlock } from '@core/components/BasicBlock';

export type ISocial = IBlockData<
  {
    align?: string;
    color?: string;
    'container-background-color'?: string;
    'border-radius'?: string;
    'icon-height'?: string;
    'icon-size'?: string;
    mode?: 'vertical' | 'horizontal';
    'icon-padding': string;
    'text-padding': string;
    'text-decoration'?: string;
    padding?: string;
    'inner-padding'?: string;
    'font-family'?: string;
    'font-size'?: string;
    'font-style'?: string;
    'font-weight'?: string;
    'line-height'?: string;
  },
  {
    elements: Array<{
      content: string;
      src: string;
      align?: string;
      alt?: string;
      'background-color'?: string;
      'border-radius'?: string;
      color?: string;
      'font-family'?: string;
      'font-size'?: string;
      'font-style'?: string;
      'font-weight'?: string;
      href?: string;
      'icon-height'?: string;
      'icon-size'?: string;
      'line-height'?: string;
      name?: string;
      padding?: string;
      'icon-padding'?: string;
      'text-padding'?: string;
      target?: string;
      title?: string;
      'text-decoration'?: string;
      'vertical-align'?: string;
    }>;
  }
>;

export const Social: IBlock<ISocial> = createBlock({
  get name() {
    return t('Social');
  },
  type: BasicType.SOCIAL,
  create: payload => {
    const defaultData: ISocial = {
      type: BasicType.SOCIAL,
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
            {
              href: 'https://tiktok.com',
              target: '_blank',
              src: 'https://files.go-mailer.com/images/e4b2abb3005acc98887f6b8bb70d3ca6_tik-tok.png',
              content: '',
            },
          ],
        },
      },
      attributes: {
        align: 'center',
        color: '#333333',
        mode: 'horizontal',
        'font-size': '13px',
        'font-weight': 'normal',
        'border-radius': '3px',
        padding: '10px 25px 10px 25px',
        'inner-padding': '4px 4px 4px 4px',
        'line-height': '22px',
        'text-padding': '4px 4px 4px 0px',
        'icon-padding': '0px',
        'icon-size': '20px',
        'container-background-color': '#ffffff',
      },
      children: [],
    };
    return mergeBlock(defaultData, payload);
  },
  validParentType: [BasicType.COLUMN],
  render(params) {
    const { data } = params;
    const elements = data.data.value.elements
      .map(element => {
        const elementAttributeStr = Object.keys(element)
          .filter(key => key !== 'content' && element[key as keyof typeof element] !== '') // filter att=""
          .map(key => `${key}="${element[key as keyof typeof element]}"`)
          .join(' ');
        return `
          <mj-social-element ${elementAttributeStr}>${element.content ?? ''}</mj-social-element>
          `;
      })
      .join('\n');
    return (
      <BasicBlock
        params={params}
        tag='mj-social'
      >
        {elements}
      </BasicBlock>
    );
  },
});
