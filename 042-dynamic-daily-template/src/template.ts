import { WeatherData, CalendarEvent } from './types';
import moment from 'moment';

export class TemplateProcessor {
	process(
		template: string,
		weather: WeatherData | null,
		events: CalendarEvent[],
		tasks: string[],
		custom: Record<string, string | number | boolean> = {},
	): string {
		let result = template;

		// Weather
		if (weather) {
			result = result.replace(/{{weather.temp}}/g, weather.temp.toFixed(1));
			result = result.replace(/{{weather.condition}}/g, weather.condition);
			result = result.replace(/{{weather.location}}/g, weather.location);
		} else {
			result = result.replace(/{{weather.temp}}/g, 'N/A');
			result = result.replace(/{{weather.condition}}/g, 'N/A');
			result = result.replace(/{{weather.location}}/g, 'N/A');
		}

		// Calendar
		const eventList = events
			.map((e) => `- [ ] ${moment(e.start).format('HH:mm')} ${e.title}`)
			.join('\n');
		result = result.replace(
			/{{calendar.events}}/g,
			eventList || 'No events today.',
		);

		// Tasks
		const taskList = tasks.map((t) => `- [ ] ${t}`).join('\n');
		result = result.replace(
			/{{tasks.yesterday}}/g,
			taskList || 'No incomplete tasks.',
		);

		// Custom
		for (const key in custom) {
			const val = custom[key];
			const regex = new RegExp(`{{${key}}}`, 'g');
			result = result.replace(regex, String(val));
		}

		// Date placeholders (simple Moment.js integration)
		const now = moment();
		result = result.replace(/{{date}}/g, now.format('YYYY-MM-DD'));
		result = result.replace(/{{time}}/g, now.format('HH:mm'));

		return result;
	}
}
