import { Result, CalendarEvent } from './types';

export class CalendarService {
	constructor() {}

	async getEvents(
		apiUrl: string,
		apiKey: string,
	): Promise<Result<CalendarEvent[]>> {
		try {
			if (!apiUrl) {
				return { ok: false, error: new Error('API URL is missing') };
			}

			// Example: specific logic for Google Calendar or generic JSON
			// For this implementation, we assume a generic JSON endpoint or similar
			// In a real plugin, this would handle OAuth or specific API shapes.

			const response = await fetch(`${apiUrl}?key=${apiKey}`);

			if (!response.ok) {
				return {
					ok: false,
					error: new Error(`Calendar API Error: ${response.statusText}`),
				};
			}

			const data = await response.json();

			// Simple parsing assuming a standard list of items
			// Adapting to Google Calendar structure as a common example
			// items: [ { summary, start: { dateTime }, end: { dateTime } } ]

			const events: CalendarEvent[] = [];

			if (data.items && Array.isArray(data.items)) {
				for (const item of data.items) {
					events.push({
						title: item.summary || 'No Title',
						start: new Date(item.start?.dateTime || item.start?.date),
						end: new Date(item.end?.dateTime || item.end?.date),
					});
				}
			} else if (Array.isArray(data)) {
				// Fallback for generic array
				for (const item of data) {
					events.push({
						title: item.title || item.name || 'No Title',
						start: new Date(item.date || item.start),
						end: new Date(item.end || item.date || item.start),
					});
				}
			}

			return { ok: true, value: events };
		} catch (error) {
			return {
				ok: false,
				error: error instanceof Error ? error : new Error(String(error)),
			};
		}
	}
}
