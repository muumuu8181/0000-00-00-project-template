import { App, PluginSettingTab, Setting } from 'obsidian';
import DynamicDailyTemplatePlugin from './main';

export interface DynamicDailySettings {
	weatherApiKey: string;
	weatherLat: string;
	weatherLon: string;
	calendarApiKey: string;
	calendarId: string;
	template: string;
}

export const DEFAULT_SETTINGS: DynamicDailySettings = {
	weatherApiKey: '',
	weatherLat: '35.6895',
	weatherLon: '139.6917',
	calendarApiKey: '',
	calendarId: '',
	template:
		'# Daily Note {{date}}\n\n## Weather\n{{weather.temp}}°C, {{weather.condition}} in {{weather.location}}\n\n## Events\n{{calendar.events}}\n\n## Tasks\n{{tasks.yesterday}}\n',
};

export class DynamicDailySettingTab extends PluginSettingTab {
	plugin: DynamicDailyTemplatePlugin;

	constructor(app: App, plugin: DynamicDailyTemplatePlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;

		containerEl.empty();

		new Setting(containerEl)
			.setName('Weather API Key')
			.setDesc('OpenWeatherMap API Key')
			.addText((text) =>
				text
					.setPlaceholder('Enter your API key')
					.setValue(this.plugin.settings.weatherApiKey)
					.onChange(async (value) => {
						this.plugin.settings.weatherApiKey = value;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl).setName('Weather Latitude').addText((text) =>
			text.setValue(this.plugin.settings.weatherLat).onChange(async (value) => {
				this.plugin.settings.weatherLat = value;
				await this.plugin.saveSettings();
			}),
		);

		new Setting(containerEl).setName('Weather Longitude').addText((text) =>
			text.setValue(this.plugin.settings.weatherLon).onChange(async (value) => {
				this.plugin.settings.weatherLon = value;
				await this.plugin.saveSettings();
			}),
		);

		new Setting(containerEl).setName('Calendar API Key').addText((text) =>
			text
				.setValue(this.plugin.settings.calendarApiKey)
				.onChange(async (value) => {
					this.plugin.settings.calendarApiKey = value;
					await this.plugin.saveSettings();
				}),
		);

		new Setting(containerEl).setName('Calendar ID').addText((text) =>
			text.setValue(this.plugin.settings.calendarId).onChange(async (value) => {
				this.plugin.settings.calendarId = value;
				await this.plugin.saveSettings();
			}),
		);

		new Setting(containerEl)
			.setName('Template')
			.setDesc('Template for the daily note')
			.addTextArea((text) =>
				text.setValue(this.plugin.settings.template).onChange(async (value) => {
					this.plugin.settings.template = value;
					await this.plugin.saveSettings();
				}),
			);
	}
}
