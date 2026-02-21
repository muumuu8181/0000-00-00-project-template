import { compareStats } from '../src/comparator';
import { BundleStats } from '../src/types';

describe('compareStats', () => {
  const base: BundleStats = {
    assets: [
      { name: 'main.js', size: 100 },
      { name: 'vendor.js', size: 200 },
      { name: 'deleted.js', size: 50 },
    ],
  };

  const current: BundleStats = {
    assets: [
      { name: 'main.js', size: 120 }, // Increased
      { name: 'vendor.js', size: 200 }, // Same
      { name: 'new.js', size: 50 }, // New
    ],
  };

  test('calculates diff correctly', () => {
    const results = compareStats(base, current);

    const main = results.find((r) => r.assetName === 'main.js');
    expect(main).toBeDefined();
    expect(main!.diff).toBe(20);
    expect(main!.diffPercentage).toBe(20);
    expect(main!.isNew).toBe(false);

    const vendor = results.find((r) => r.assetName === 'vendor.js');
    expect(vendor).toBeDefined();
    expect(vendor!.diff).toBe(0);
    expect(vendor!.diffPercentage).toBe(0);

    const newFile = results.find((r) => r.assetName === 'new.js');
    expect(newFile).toBeDefined();
    expect(newFile!.diff).toBe(50);
    expect(newFile!.isNew).toBe(true);

    const deletedFile = results.find((r) => r.assetName === 'deleted.js');
    expect(deletedFile).toBeDefined();
    expect(deletedFile!.diff).toBe(-50);
    expect(deletedFile!.isDeleted).toBe(true);
  });
});
