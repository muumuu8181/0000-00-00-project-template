import { App, TAbstractFile, TFile, WorkspaceLeaf } from 'obsidian';
import { getAgingClass, AgingConfig } from './AgingIndicator';

// Internal API types (simplified)
interface FileExplorerItem {
    el: HTMLElement;
    file: TAbstractFile;
    titleEl?: HTMLElement;
    titleInnerEl?: HTMLElement;
}

interface FileExplorerView {
    fileItems: Record<string, FileExplorerItem>;
}

export class FileExplorerDecorator {
    app: App;
    config: AgingConfig;

    constructor(app: App, config: AgingConfig) {
        this.app = app;
        this.config = config;
    }

    updateConfig(config: AgingConfig) {
        this.config = config;
        this.refreshAll();
    }

    refreshAll() {
        const leaves = this.app.workspace.getLeavesOfType('file-explorer');
        for (const leaf of leaves) {
            this.decorateLeaf(leaf);
        }
    }

    decorateLeaf(leaf: WorkspaceLeaf) {
        const view = leaf.view as unknown as FileExplorerView;

        if (!view || !view.fileItems) return;

        const fileItems = view.fileItems;

        for (const path in fileItems) {
            this.decorateItem(fileItems[path]);
        }
    }

    decorateItem(item: FileExplorerItem) {
        if (!item || !item.file || !(item.file instanceof TFile)) return;

        const file = item.file as TFile;
        const el = item.titleEl || item.el;

        if (!el) return;

        el.classList.remove('aging-30', 'aging-90', 'aging-180');

        const agingClass = getAgingClass(file.stat.mtime, this.config);
        if (agingClass) {
            el.classList.add(agingClass);
        }
    }

    updateFile(file: TAbstractFile) {
        if (!(file instanceof TFile)) return;

        const leaves = this.app.workspace.getLeavesOfType('file-explorer');
        for (const leaf of leaves) {
             const view = leaf.view as unknown as FileExplorerView;
             if (view && view.fileItems && view.fileItems[file.path]) {
                 this.decorateItem(view.fileItems[file.path]);
             }
        }
    }

    cleanup() {
        const leaves = this.app.workspace.getLeavesOfType('file-explorer');
        for (const leaf of leaves) {
            const view = leaf.view as unknown as FileExplorerView;
            if (!view || !view.fileItems) continue;

            for (const path in view.fileItems) {
                const item = view.fileItems[path];
                if (item) {
                     const el = item.titleEl || item.el;
                     if (el) {
                         el.classList.remove('aging-30', 'aging-90', 'aging-180');
                     }
                }
            }
        }
    }
}
