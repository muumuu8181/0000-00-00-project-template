import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FileExplorerDecorator } from '../src/FileExplorerDecorator';
import { DEFAULT_CONFIG } from '../src/AgingIndicator';
import { TFile } from 'obsidian';

describe('FileExplorerDecorator', () => {
    let app: any;
    let decorator: FileExplorerDecorator;

    beforeEach(() => {
        app = {
            workspace: {
                getLeavesOfType: vi.fn(),
            },
            vault: {
                on: vi.fn(),
            }
        };
        decorator = new FileExplorerDecorator(app, DEFAULT_CONFIG);
    });

    it('should decorate leaf item correctly', () => {
        // Create mock file using our mocked TFile class
        const file = new TFile();
        file.path = 'test.md';
        file.stat.mtime = Date.now() - (1000 * 60 * 60 * 24 * 31); // 31 days

        const el = document.createElement('div');
        const item = {
            el,
            file,
            titleEl: el
        };

        const view = {
            fileItems: {
                'test.md': item
            }
        };

        const leaf = { view };
        app.workspace.getLeavesOfType.mockReturnValue([leaf]);

        decorator.refreshAll();

        expect(el.classList.contains('aging-30')).toBe(true);
    });

    it('should remove old classes', () => {
        const file = new TFile();
        file.path = 'test.md';
        file.stat.mtime = Date.now(); // recent

        const el = document.createElement('div');
        el.classList.add('aging-30'); // simulate old state

        const item = {
            el,
            file,
            titleEl: el
        };

        const view = {
            fileItems: {
                'test.md': item
            }
        };

        const leaf = { view };
        app.workspace.getLeavesOfType.mockReturnValue([leaf]);

        decorator.refreshAll();

        expect(el.classList.contains('aging-30')).toBe(false);
    });
});
