/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { App, TFile } from 'obsidian';
import { LinkSuggester } from '../../src/ui/LinkSuggester';
import SmartLinkSuggesterPlugin from '../../src/main';

describe('LinkSuggester', () => {
  let app: App;
  let plugin: SmartLinkSuggesterPlugin;
  let suggester: LinkSuggester;

  beforeEach(() => {
    app = new App();
    plugin = new SmartLinkSuggesterPlugin(app, {} as any);
    suggester = new LinkSuggester(app, plugin);
  });

  it('should trigger on [[', () => {
    const editor = {
      getLine: () => 'Check this [[',
      getCursor: () => ({ line: 0, ch: 13 }),
    } as any;

    const cursor = { line: 0, ch: 13 };
    const file = new TFile('test.md');

    const trigger = suggester.onTrigger(cursor, editor, file);

    expect(trigger).not.toBeNull();
    expect(trigger?.query).toBe('');
    expect(trigger?.start.ch).toBe(13);
  });

  it('should trigger on [[query', () => {
    const editor = {
      getLine: () => 'Check this [[link',
      getCursor: () => ({ line: 0, ch: 17 }),
    } as any;

    const cursor = { line: 0, ch: 17 };
    const file = new TFile('test.md');

    const trigger = suggester.onTrigger(cursor, editor, file);

    expect(trigger).not.toBeNull();
    expect(trigger?.query).toBe('link');
  });

  it('should not trigger without [[', () => {
    const editor = {
      getLine: () => 'Check this link',
      getCursor: () => ({ line: 0, ch: 15 }),
    } as any;

    const cursor = { line: 0, ch: 15 };
    const file = new TFile('test.md');

    const trigger = suggester.onTrigger(cursor, editor, file);

    expect(trigger).toBeNull();
  });

  it('should get suggestions from plugin', async () => {
    // Mock plugin.getRecommendations
    const mockRecommendations = [{ path: 'note.md', score: 0.8, reason: 'test' }];
    plugin.getRecommendations = vi.fn().mockResolvedValue(mockRecommendations);

    const context: any = {
      query: 'note',
      file: new TFile('current.md'),
    };

    const suggestions = await suggester.getSuggestions(context);
    expect(plugin.getRecommendations).toHaveBeenCalledWith('note', context.file);
    expect(suggestions).toEqual(mockRecommendations);
  });
});
