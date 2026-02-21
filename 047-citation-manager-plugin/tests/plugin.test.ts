import { describe, it, expect, vi } from 'vitest';
import CitationManagerPlugin from '../src/main';

// The 'obsidian' module is mocked via alias in vitest.config.ts pointing to tests/__mocks__/obsidian.ts

describe('CitationManagerPlugin', () => {
  it('instantiates correctly', () => {
    const appMock = {};
    const manifestMock = {};
    const plugin = new CitationManagerPlugin(appMock as any, manifestMock as any);
    expect(plugin).toBeDefined();
  });

  it('loads and registers commands', async () => {
    const appMock = {};
    const manifestMock = {};
    const plugin = new CitationManagerPlugin(appMock as any, manifestMock as any);

    // Spy on addCommand. Since addCommand is on the prototype (from the mock class), checking the instance method works.
    const addCommandSpy = vi.spyOn(plugin, 'addCommand');

    await plugin.onload();

    expect(addCommandSpy).toHaveBeenCalledWith(expect.objectContaining({
      id: 'insert-citation-doi',
      name: 'Insert Citation by DOI'
    }));
  });
});
