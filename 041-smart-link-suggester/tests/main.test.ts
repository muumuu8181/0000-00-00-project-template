/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { App, TFile } from 'obsidian';
import SmartLinkSuggesterPlugin from '../src/main';

describe('SmartLinkSuggesterPlugin', () => {
  let app: App;
  let plugin: SmartLinkSuggesterPlugin;
  let indexPromise: Promise<void> | undefined;

  beforeEach(() => {
    app = new App();
    // Spy on methods to allow mocking
    app.vault.getMarkdownFiles = vi.fn().mockReturnValue([]);
    app.vault.read = vi.fn().mockResolvedValue('');

    // Capture the promise from onLayoutReady callback
    app.workspace.onLayoutReady = vi.fn().mockImplementation((cb: any) => {
      indexPromise = cb();
    });

    app.metadataCache.getFileCache = vi.fn().mockReturnValue({});
    app.metadataCache.getFirstLinkpathDest = vi.fn().mockReturnValue(null);

    plugin = new SmartLinkSuggesterPlugin(app, {} as any);
  });

  it('should load settings on load', async () => {
    await plugin.onload();
    expect(plugin.settings).toBeDefined();
    expect(plugin.settings.minScore).toBe(0.1);
  });

  it('should index vault on load', async () => {
    const file1 = new TFile('note1.md');
    const file2 = new TFile('note2.md');
    vi.mocked(app.vault.getMarkdownFiles).mockReturnValue([file1, file2]);
    vi.mocked(app.vault.read).mockResolvedValue('content');

    await plugin.onload();
    if (indexPromise) await indexPromise;

    expect(app.vault.getMarkdownFiles).toHaveBeenCalled();
    expect(app.vault.read).toHaveBeenCalledTimes(2);
  });

  it('should get recommendations', async () => {
    // Setup vault with 2 files
    const currentFile = new TFile('current.md');
    const targetFile = new TFile('target.md');

    vi.mocked(app.vault.getMarkdownFiles).mockReturnValue([currentFile, targetFile]);
    vi.mocked(app.vault.read).mockImplementation((file: any) => {
      if (file.path === 'current.md') return Promise.resolve('apple banana');
      if (file.path === 'target.md') return Promise.resolve('apple orange'); // Similarity > 0
      return Promise.resolve('');
    });

    await plugin.onload();
    if (indexPromise) await indexPromise;

    const recommendations = await plugin.getRecommendations('', currentFile);

    expect(recommendations.length).toBe(1);
    expect(recommendations[0].path).toBe('target.md');
    expect(recommendations[0].score).toBeGreaterThan(0);
  });

  it('should filter by query', async () => {
    const currentFile = new TFile('current.md');
    const target1 = new TFile('apple.md');
    const target2 = new TFile('banana.md');

    vi.mocked(app.vault.getMarkdownFiles).mockReturnValue([currentFile, target1, target2]);
    vi.mocked(app.vault.read).mockResolvedValue('content');

    await plugin.onload();
    if (indexPromise) await indexPromise;

    const recommendations = await plugin.getRecommendations('app', currentFile);

    expect(recommendations.length).toBe(1);
    expect(recommendations[0].path).toBe('apple.md');
  });
});
