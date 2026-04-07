import { Plugin, Notice, TFile } from 'obsidian';
import moment from 'moment';
import {
	DynamicDailySettings,
	DEFAULT_SETTINGS,
	DynamicDailySettingTab,
} from './settings';
import { WeatherService } from './weather';
import { CalendarService } from './calendar';
import { TemplateProcessor } from './template';
import { WeatherData, CalendarEvent } from './types';

export default class DynamicDailyTemplatePlugin extends Plugin {
	settings!: DynamicDailySettings;
	weatherService!: WeatherService;
	calendarService!: CalendarService;
	templateProcessor!: TemplateProcessor;

	async onload() {
		await this.loadSettings();

		this.weatherService = new WeatherService();
		this.calendarService = new CalendarService();
		this.templateProcessor = new TemplateProcessor();

		this.addSettingTab(new DynamicDailySettingTab(this.app, this));

		this.addCommand({
			id: 'generate-dynamic-daily-note',
			name: 'Generate Dynamic Daily Note',
			callback: async () => {
				await this.generateDailyNote();
			},
		});
	}

	async generateDailyNote() {
		new Notice('Generating daily note...');

		// 1. Fetch Weather
		let weatherData: WeatherData | null = null;
		if (this.settings.weatherApiKey) {
			const weatherRes = await this.weatherService.getWeather(
				this.settings.weatherApiKey,
				parseFloat(this.settings.weatherLat),
				parseFloat(this.settings.weatherLon),
			);
			if (weatherRes.ok) {
				weatherData = weatherRes.value;
			} else {
				new Notice(`Weather Error: ${weatherRes.error.message}`);
			}
		}

		// 2. Fetch Calendar
		const events: CalendarEvent[] = [];
		if (this.settings.calendarApiKey && this.settings.calendarId) {
			let url = this.settings.calendarId;
			if (!url.startsWith('http')) {
				// Default to Google Calendar
				url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(this.settings.calendarId)}/events`;
			}

			const calendarRes = await this.calendarService.getEvents(
				url,
				this.settings.calendarApiKey,
			);
			if (calendarRes.ok) {
				events.push(...calendarRes.value);
			} else {
				new Notice(`Calendar Error: ${calendarRes.error.message}`);
			}
		}

		// 3. Get Yesterday's Tasks (Simple implementation)
		const yesterday = moment().subtract(1, 'days').format('YYYY-MM-DD');
		const yesterdayFile = this.app.vault.getAbstractFileByPath(
			`${yesterday}.md`,
		);
		const tasks: string[] = [];

		if (yesterdayFile instanceof TFile) {
			const content = await this.app.vault.read(yesterdayFile);
			const lines = content.split('\n');
			for (const line of lines) {
				if (line.match(/- \[ \] .+/)) {
					tasks.push(line.replace(/- \[ \] /, '').trim());
				}
			}
		}

		// 4. Process Template
		const content = this.templateProcessor.process(
			this.settings.template,
			weatherData,
			events,
			tasks,
		);

		// 5. Create Note
		const today = moment().format('YYYY-MM-DD');
		const filename = `${today}.md`;

		try {
			const existingFile = this.app.vault.getAbstractFileByPath(filename);
			if (existingFile instanceof TFile) {
				new Notice(`File ${filename} already exists.`);
				// Optionally append or overwrite, for now just notify
			} else {
				await this.app.vault.create(filename, content);
				new Notice(`Created ${filename}`);
			}
		} catch (err) {
			new Notice(`Error creating file: ${String(err)}`);
		}
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}
