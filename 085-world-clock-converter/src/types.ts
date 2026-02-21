export interface City {
  name: string;
  timezone: string;
  country: string;
}

export interface TimezoneInfo {
  city: City;
  currentTime: Date;
  offset: string;
}
