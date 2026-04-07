import { describe, it, expect, beforeEach } from 'vitest';
import { TemplateProcessor } from '../src/template';
import { WeatherData, CalendarEvent } from '../src/types';
import moment from 'moment';

describe('TemplateProcessor', () => {
	let processor: TemplateProcessor;

	beforeEach(() => {
		processor = new TemplateProcessor();
	});

	it('should substitute weather data', () => {
		const template =
			'Temp: {{weather.temp}}C, Cond: {{weather.condition}}, Loc: {{weather.location}}';
		const weather: WeatherData = {
			temp: 25.5,
			condition: 'Sunny',
			location: 'Tokyo',
		};
		const result = processor.process(template, weather, [], []);
		expect(result).toBe('Temp: 25.5C, Cond: Sunny, Loc: Tokyo');
	});

	it('should handle missing weather data', () => {
		const template = 'Temp: {{weather.temp}}';
		const result = processor.process(template, null, [], []);
		expect(result).toBe('Temp: N/A');
	});

	it('should substitute calendar events', () => {
		const template = 'Events:\n{{calendar.events}}';
		const events: CalendarEvent[] = [
			{
				title: 'Meeting',
				start: new Date('2023-01-01T10:00:00Z'),
				end: new Date('2023-01-01T11:00:00Z'),
			},
		];
		const result = processor.process(template, null, events, []);

		// Note: Moment formatting might depend on timezone, so checks should be flexible or fix mocking
		// Since we use moment() in code, and we are in test env (UTC usually or local), result format might vary.
		// We just check if title is present and format looks roughly correct.
		expect(result).toContain('Meeting');
		expect(result).toMatch(/- \[ \] \d{2}:\d{2} Meeting/);
	});

	it('should handle no events', () => {
		const template = 'Events: {{calendar.events}}';
		const result = processor.process(template, null, [], []);
		expect(result).toBe('Events: No events today.');
	});

	it('should substitute tasks', () => {
		const template = 'Tasks:\n{{tasks.yesterday}}';
		const tasks = ['Task 1', 'Task 2'];
		const result = processor.process(template, null, [], tasks);
		expect(result).toContain('- [ ] Task 1');
		expect(result).toContain('- [ ] Task 2');
	});

	it('should substitute custom variables', () => {
		const template = 'Hello {{name}}';
		const custom = { name: 'World' };
		const result = processor.process(template, null, [], [], custom);
		expect(result).toBe('Hello World');
	});

	it('should substitute date and time', () => {
		const template = 'Date: {{date}}';
		const result = processor.process(template, null, [], []);
		const expectedDate = moment().format('YYYY-MM-DD');
		expect(result).toBe(`Date: ${expectedDate}`);
	});
});
