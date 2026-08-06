import { BlockManager } from '../BlockManager';
import { BasicType } from '@core/constants';
import { createBlockDataByType } from '../createBlockDataByType';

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
});
