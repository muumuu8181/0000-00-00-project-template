import { formatInTimeZone } from 'date-fns-tz';

export const getCurrentTime = (): Date => {
  // Use current date but interpreted in the specific timezone
  // Actually, Date object in JS is always UTC timestamp.
  // We just need the "now" date.
  return new Date();
};

export const formatTime = (date: Date, timezone: string, formatStr: string = 'yyyy-MM-dd HH:mm:ss'): string => {
  try {
    return formatInTimeZone(date, timezone, formatStr);
  } catch (error) {
    console.error(`Error formatting time for ${timezone}:`, error);
    return 'Invalid Timezone';
  }
};

export const getTimezoneOffset = (timezone: string, date: Date = new Date()): string => {
  try {
    return formatInTimeZone(date, timezone, 'xxx');
  } catch (error) {
    return '';
  }
};

export const getTimezoneAbbr = (timezone: string, date: Date = new Date()): string => {
  try {
    return formatInTimeZone(date, timezone, 'zzz');
  } catch {
    return '';
  }
};
