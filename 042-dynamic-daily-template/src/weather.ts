import { Result, WeatherData } from './types';

export class WeatherService {
	constructor() {}

	async getWeather(
		apiKey: string,
		lat: number,
		lon: number,
	): Promise<Result<WeatherData>> {
		try {
			// Basic validation
			if (!apiKey) {
				return { ok: false, error: new Error('API Key is missing') };
			}

			const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

			const response = await fetch(url);
			if (!response.ok) {
				return {
					ok: false,
					error: new Error(`Weather API Error: ${response.statusText}`),
				};
			}

			const data = await response.json();
			return {
				ok: true,
				value: {
					temp: data.main.temp,
					condition: data.weather[0].main,
					location: data.name,
				},
			};
		} catch (error) {
			return {
				ok: false,
				error: error instanceof Error ? error : new Error(String(error)),
			};
		}
	}
}
