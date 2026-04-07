export type Result<T, E = Error> =
	| { ok: true; value: T }
	| { ok: false; error: E };

export interface WeatherData {
	temp: number;
	condition: string;
	location: string;
}

export interface CalendarEvent {
	title: string;
	start: Date;
	end: Date;
}
