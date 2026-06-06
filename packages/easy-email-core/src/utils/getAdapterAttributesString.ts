import { IBlock } from '@core/typings';
import { EMAIL_BLOCK_CLASS_NAME } from '@core/constants';

import { isString } from 'lodash';

import { classnames } from '@core/utils/classnames';
import { getNodeIdxClassName, getNodeTypeClassName } from '@core/utils';

export function getAdapterAttributesString(
  params: Parameters<IBlock['render']>[0]
) {
  const { data, idx } = params;
  const isTest = params.mode === 'testing';
  const attributes = { ...data.attributes };
  const keepClassName = isTest ? params.keepClassName : false;

  if (isTest && idx) {
    attributes['css-class'] = classnames(
      attributes['css-class'],
      EMAIL_BLOCK_CLASS_NAME,
      getNodeIdxClassName(idx),
      getNodeTypeClassName(data.type)
    );
  }

  if (keepClassName) {
    attributes['css-class'] = classnames(
      attributes['css-class'],
      getNodeTypeClassName(data.type)
    );
  }

  // When `border` (shorthand) and separate `border-width`/`border-color` both exist,
  // compose them into the full border shorthand that MJML expects.
  if ('border' in attributes) {
    const style = attributes['border'] || '';
    const width = (attributes as any)['border-width'] || '';
    const color = (attributes as any)['border-color'] || '';
    if (style === 'none') {
      attributes['border'] = 'none';
    } else {
      const composed = [width, style, color].filter(Boolean).join(' ');
      if (composed) attributes['border'] = composed;
    }
    delete (attributes as any)['border-width'];
    delete (attributes as any)['border-color'];
  }

  let attributeStr = '';
  for (let key in attributes) {
    const keyName = key as keyof typeof attributes;
    const val = attributes[keyName];
    if (isString(val) && val) {
      const splitter = ' ';
      attributeStr += `${key}="${val.replace(/"/gm, '')}"` + splitter;
    }
  }

  return attributeStr;
}
