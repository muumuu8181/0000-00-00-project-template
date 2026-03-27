import { Plugin } from 'obsidian';
import { NoteAgingSettings, DEFAULT_SETTINGS, NoteAgingSettingTab } from './settings';
import { FileExplorerDecorator } from './FileExplorerDecorator';

export default class NoteAgingPlugin extends Plugin {
    settings!: NoteAgingSettings;
    decorator!: FileExplorerDecorator;

    async onload() {
        await this.loadSettings();

        this.decorator = new FileExplorerDecorator(this.app, this.settings);

        this.addSettingTab(new NoteAgingSettingTab(this.app, this));

        // Wait for layout to be ready
        this.app.workspace.onLayoutReady(() => {
            this.decorator.refreshAll();
        });

        // Listen for file changes
        this.registerEvent(
            this.app.vault.on('modify', (file) => {
                this.decorator.updateFile(file);
            })
        );

        // Listen for layout changes (e.g. opening file explorer)
        this.registerEvent(
            this.app.workspace.on('layout-change', () => {
                this.decorator.refreshAll();
            })
        );

        this.registerEvent(
            this.app.vault.on('rename', (_file) => {
                 this.decorator.refreshAll();
            })
        );
    }

    onunload() {
        if (this.decorator) {
            this.decorator.cleanup();
        }
    }

    async loadSettings() {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    }

    async saveSettings() {
        await this.saveData(this.settings);
        this.decorator.updateConfig(this.settings);
    }
}
