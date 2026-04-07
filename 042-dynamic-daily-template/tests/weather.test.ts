import { describe, it, expect, vi, beforeEach } from 'vitest';
import { WeatherService } from '../src/weather';

describe('WeatherService', () => {
	let service: WeatherService;

	beforeEach(() => {
		service = new WeatherService();
		vi.resetAllMocks();
	});

	it('should return weather data on success', async () => {
		const mockResponse = {
			ok: true,
			json: async () => ({
				main: { temp: 20 },
				weather: [{ main: 'Clear' }],
				name: 'Tokyo',
			}),
		};
		global.fetch = vi.fn().mockResolvedValue(mockResponse);

		const result = await service.getWeather('apikey', 35, 139);

		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.value.temp).toBe(20);
			expect(result.value.condition).toBe('Clear');
			expect(result.value.location).toBe('Tokyo');
		}
	});

	it('should return error on fetch failure', async () => {
		const mockResponse = {
			ok: false,
			statusText: 'Not Found',
		};
		global.fetch = vi.fn().mockResolvedValue(mockResponse);

		const result = await service.getWeather('apikey', 35, 139);

		expect(result.ok).toBe(false);
		if (!result.ok) {
			expect(result.error.message).toContain('Weather API Error');
		}
	});

	it('should return error if API key is missing', async () => {
		const result = await service.getWeather('', 35, 139);
		expect(result.ok).toBe(false);
		if (!result.ok) {
			expect(result.error.message).toContain('API Key is missing');
		}
	});
});
