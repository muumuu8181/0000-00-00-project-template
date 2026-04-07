import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CalendarService } from '../src/calendar';

describe('CalendarService', () => {
	let service: CalendarService;

	beforeEach(() => {
		service = new CalendarService();
		vi.resetAllMocks();
	});

	it('should return events on success (Google Calendar style)', async () => {
		const mockResponse = {
			ok: true,
			json: async () => ({
				items: [
					{
						summary: 'Event 1',
						start: { dateTime: '2023-01-01T10:00:00Z' },
						end: { dateTime: '2023-01-01T11:00:00Z' },
					},
				],
			}),
		};
		global.fetch = vi.fn().mockResolvedValue(mockResponse);

		const result = await service.getEvents('https://api.example.com', 'apikey');

		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.value.length).toBe(1);
			expect(result.value[0].title).toBe('Event 1');
			expect(result.value[0].start).toBeInstanceOf(Date);
		}
	});

	it('should return events on success (Generic JSON)', async () => {
		const mockResponse = {
			ok: true,
			json: async () => [
				{
					title: 'Event 1',
					date: '2023-01-01T10:00:00Z',
				},
			],
		};
		global.fetch = vi.fn().mockResolvedValue(mockResponse);

		const result = await service.getEvents('https://api.example.com', 'apikey');

		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.value.length).toBe(1);
			expect(result.value[0].title).toBe('Event 1');
		}
	});

	it('should return error on fetch failure', async () => {
		const mockResponse = {
			ok: false,
			statusText: 'Forbidden',
		};
		global.fetch = vi.fn().mockResolvedValue(mockResponse);

		const result = await service.getEvents('https://api.example.com', 'apikey');

		expect(result.ok).toBe(false);
	});

	it('should return error if API URL is missing', async () => {
		const result = await service.getEvents('', 'apikey');
		expect(result.ok).toBe(false);
		if (!result.ok) {
			expect(result.error.message).toContain('API URL is missing');
		}
	});
});
