import { BlockManager } from '../BlockManager';
import { BasicType } from '@core/constants';
import { createBlockDataByType } from '../createBlockDataByType';
import { backfillBlockIds } from '../block';

describe('Test createBlockItem', () => {
  it('should render as expected', () => {
    const { id, ...rest } = createBlockDataByType(BasicType.TEXT);
    expect(rest).toEqual(BlockManager.getBlockByType(BasicType.TEXT)!.create());
  });

  it('should assign a unique id to each created block', () => {
    const a = createBlockDataByType(BasicType.TEXT);
    const b = createBlockDataByType(BasicType.TEXT);
    expect(a.id).toBeTruthy();
    expect(a.id).not.toEqual(b.id);
  });

  it('should backfill missing data and data.value on legacy or pruned blocks', () => {
    const broken: any = {
      type: BasicType.PAGE,
      children: [
        { type: BasicType.SECTION, attributes: {}, children: [{ type: BasicType.TEXT, data: {} }] },
      ],
    };
    const normalized = backfillBlockIds(broken);
    expect(normalized.id).toBeTruthy();
    expect(normalized.data).toEqual({ value: {} });
    expect(normalized.children[0].data).toEqual({ value: {} });
    expect(normalized.children[0].children[0].data).toEqual({ value: {} });
    expect(normalized.children[0].children[0].children).toEqual([]);
  });
});
