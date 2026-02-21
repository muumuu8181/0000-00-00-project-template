import { describe, it, expect, vi, beforeEach } from 'vitest';
import { updateBlockRules } from '../src/lib/blocker';

vi.mock('../src/lib/storage', () => ({
  getBlockList: vi.fn(() => Promise.resolve(['example.com'])),
}));

describe('Blocker Logic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should add rules when blocking is enabled', async () => {
    // Mock getDynamicRules to return empty array
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (global.chrome.declarativeNetRequest.getDynamicRules as any).mockResolvedValue([]);

    await updateBlockRules(true);

    expect(global.chrome.declarativeNetRequest.updateDynamicRules).toHaveBeenCalledWith(
      expect.objectContaining({
        addRules: expect.arrayContaining([
          expect.objectContaining({
            condition: expect.objectContaining({ urlFilter: 'example.com' }),
          }),
        ]),
      })
    );
  });

  it('should remove rules first', async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (global.chrome.declarativeNetRequest.getDynamicRules as any).mockResolvedValue([{ id: 123 }]);

    await updateBlockRules(true);

    expect(global.chrome.declarativeNetRequest.updateDynamicRules).toHaveBeenCalledWith(
      expect.objectContaining({
        removeRuleIds: [123],
      })
    );
  });
});
