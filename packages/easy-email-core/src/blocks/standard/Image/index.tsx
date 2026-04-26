import React, { CSSProperties } from 'react';
import { IBlock, IBlockData } from '@core/typings';
import { BasicType } from '@core/constants';
import { createBlock } from '@core/utils/createBlock';
import { merge } from 'lodash';
import { t } from '@core/utils';
import { BasicBlock } from '@core/components/BasicBlock';

export type IImage = IBlockData<{
  alt?: string;
  src?: string;
  title?: string;
  href?: string;
  target?: string;
  border?: string;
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
        src: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MDAiIGhlaWdodD0iNDAwIiB2aWV3Qm94PSIwIDAgNjAwIDQwMCI+PHJlY3Qgd2lkdGg9IjYwMCIgaGVpZ2h0PSI0MDAiIGZpbGw9IiNlOGU0ZTAiLz48cmVjdCB4PSIyMTUiIHk9IjEyNSIgd2lkdGg9IjE3MCIgaGVpZ2h0PSIxNTAiIHJ4PSIxMiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjYzhjNGMwIiBzdHJva2Utd2lkdGg9IjQiLz48Y2lyY2xlIGN4PSIyNTgiIGN5PSIxNjgiIHI9IjIwIiBmaWxsPSIjYzhjNGMwIi8+PHBhdGggZD0iTTIxNSAyNDAgTDI2OCAxOTIgTDMwOCAyMjIgTDM0NSAxOTggTDM4NSAyNDBaIiBmaWxsPSIjZDBjY2M4Ii8+PHRleHQgeD0iMzAwIiB5PSIzMTAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJzYW5zLXNlcmlmIiBmb250LXNpemU9IjIyIiBmaWxsPSIjYjhiNGIwIj5BZGQgYW4gaW1hZ2U8L3RleHQ+PC9zdmc+',
        'container-background-color': '#ffffff',
        width: '200px',
      },
      children: [],
    };
    return merge(defaultData, payload);
  },
  validParentType: [BasicType.COLUMN, BasicType.HERO],
  render(params) {
    return (
      <BasicBlock
        params={params}
        tag='mj-image'
      />
    );
  },
});
