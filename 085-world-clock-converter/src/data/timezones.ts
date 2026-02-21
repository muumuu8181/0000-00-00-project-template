import { City } from '../types';

export const POPULAR_CITIES: City[] = [
  { name: 'Tokyo', timezone: 'Asia/Tokyo', country: 'Japan' },
  { name: 'New York', timezone: 'America/New_York', country: 'USA' },
  { name: 'London', timezone: 'Europe/London', country: 'UK' },
  { name: 'Sydney', timezone: 'Australia/Sydney', country: 'Australia' },
  { name: 'Los Angeles', timezone: 'America/Los_Angeles', country: 'USA' },
  { name: 'Paris', timezone: 'Europe/Paris', country: 'France' },
  { name: 'Shanghai', timezone: 'Asia/Shanghai', country: 'China' },
  { name: 'Berlin', timezone: 'Europe/Berlin', country: 'Germany' },
  { name: 'Dubai', timezone: 'Asia/Dubai', country: 'UAE' },
  { name: 'Chicago', timezone: 'America/Chicago', country: 'USA' },
  { name: 'San Francisco', timezone: 'America/Los_Angeles', country: 'USA' },
  { name: 'Singapore', timezone: 'Asia/Singapore', country: 'Singapore' },
  { name: 'Hong Kong', timezone: 'Asia/Hong_Kong', country: 'Hong Kong' },
  { name: 'Seoul', timezone: 'Asia/Seoul', country: 'South Korea' },
  { name: 'Mumbai', timezone: 'Asia/Kolkata', country: 'India' },
  { name: 'Toronto', timezone: 'America/Toronto', country: 'Canada' },
  { name: 'São Paulo', timezone: 'America/Sao_Paulo', country: 'Brazil' },
  { name: 'Moscow', timezone: 'Europe/Moscow', country: 'Russia' },
  { name: 'Zurich', timezone: 'Europe/Zurich', country: 'Switzerland' },
  { name: 'Auckland', timezone: 'Pacific/Auckland', country: 'New Zealand' },
  { name: 'Cape Town', timezone: 'Africa/Johannesburg', country: 'South Africa' },
];

export const getAllTimezones = (): string[] => {
  if (typeof Intl !== 'undefined' && 'supportedValuesOf' in Intl) {
    try {
      return Intl.supportedValuesOf('timeZone');
    } catch (e) {
      console.warn('Intl.supportedValuesOf not supported', e);
    }
  }
  // Fallback unique list
  const zones = new Set(POPULAR_CITIES.map((c) => c.timezone));
  return Array.from(zones).sort();
};
