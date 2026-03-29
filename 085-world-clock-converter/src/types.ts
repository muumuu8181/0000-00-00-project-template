export interface TimezoneConfig {
  id: string;
  timezone: string;
  customLabel?: string;
}

export interface City {
  name: string;
  timezone: string;
  country?: string;
}
