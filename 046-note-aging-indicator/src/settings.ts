import { App, PluginSettingTab, Setting } from 'obsidian';
import type NoteAgingPlugin from './main';
import { AgingConfig } from './AgingIndicator';

export type NoteAgingSettings = AgingConfig;

export const DEFAULT_SETTINGS: NoteAgingSettings = {
    threshold30: 30,
    threshold90: 90,
    threshold180: 180
};

export class NoteAgingSettingTab extends PluginSettingTab {
    plugin: NoteAgingPlugin;

    constructor(app: App, plugin: NoteAgingPlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display(): void {
        const { containerEl } = this;
        containerEl.empty();
        containerEl.createEl('h2', { text: 'Note Aging Indicator Settings' });

        new Setting(containerEl)
            .setName('Threshold for 30 days')
            .setDesc('Number of days for the first aging level (default: 30)')
            .addText(text => text
                .setPlaceholder('30')
                .setValue(String(this.plugin.settings.threshold30))
                .onChange(async (value) => {
                    const parsed = parseInt(value);
                    if (!isNaN(parsed)) {
                        this.plugin.settings.threshold30 = parsed;
                        await this.plugin.saveSettings();
                    }
                }));

        new Setting(containerEl)
            .setName('Threshold for 90 days')
            .setDesc('Number of days for the second aging level (default: 90)')
            .addText(text => text
                .setPlaceholder('90')
                .setValue(String(this.plugin.settings.threshold90))
                .onChange(async (value) => {
                    const parsed = parseInt(value);
                    if (!isNaN(parsed)) {
                        this.plugin.settings.threshold90 = parsed;
                        await this.plugin.saveSettings();
                    }
                }));

        new Setting(containerEl)
            .setName('Threshold for 180 days')
            .setDesc('Number of days for the third aging level (default: 180)')
            .addText(text => text
                .setPlaceholder('180')
                .setValue(String(this.plugin.settings.threshold180))
                .onChange(async (value) => {
                    const parsed = parseInt(value);
                    if (!isNaN(parsed)) {
                        this.plugin.settings.threshold180 = parsed;
                        await this.plugin.saveSettings();
                    }
                }));
    }
}
