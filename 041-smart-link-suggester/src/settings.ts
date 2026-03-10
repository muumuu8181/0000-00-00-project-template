import { App, PluginSettingTab, Setting } from 'obsidian';
import type SmartLinkSuggesterPlugin from './main';

export interface SmartLinkSuggesterSettings {
  debugMode: boolean;
  minScore: number;
}

export const DEFAULT_SETTINGS: SmartLinkSuggesterSettings = {
  debugMode: false,
  minScore: 0.1,
};

export class SmartLinkSuggesterSettingTab extends PluginSettingTab {
  plugin: SmartLinkSuggesterPlugin;

  constructor(app: App, plugin: SmartLinkSuggesterPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl('h2', { text: 'Smart Link Suggester Settings' });

    new Setting(containerEl)
      .setName('Minimum Score')
      .setDesc('Minimum similarity score to show suggestions (0.0 - 1.0)')
      .addSlider((slider) =>
        slider
          .setLimits(0, 1, 0.05)
          .setValue(this.plugin.settings.minScore)
          .setDynamicTooltip()
          .onChange(async (value) => {
            this.plugin.settings.minScore = value;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName('Debug Mode')
      .setDesc('Enable debug logging')
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.debugMode)
          .onChange(async (value) => {
            this.plugin.settings.debugMode = value;
            await this.plugin.saveSettings();
          }),
      );
  }
}
