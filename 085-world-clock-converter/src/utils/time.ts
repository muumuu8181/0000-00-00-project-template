import { toZonedTime, formatInTimeZone } from 'date-fns-tz';

/**
 * Returns the current time in the specified timezone.
 * Returns a Date object shifted to represent the local time in that zone.
 */
export function getCurrentTime(timezone: string): Date {
  const now = new Date();
  try {
    return toZonedTime(now, timezone);
  } catch (error) {
    throw new Error(`Invalid timezone: ${timezone}`);
  }
}

/**
 * Formats a date string for a specific timezone.
 */
export function formatTime(date: Date, timezone: string, formatStr: string = 'yyyy-MM-dd HH:mm:ss'): string {
  try {
    return formatInTimeZone(date, timezone, formatStr);
  } catch (error) {
    throw new Error(`Invalid timezone or date: ${timezone}`);
  }
}

export function validateTimezone(timezone: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: timezone });
    return true;
  } catch (e) {
    return false;
  }
}

export function getOffset(timezone: string): string {
  const now = new Date();
  try {
    return formatInTimeZone(now, timezone, 'xxx');
  } catch {
    return '+00:00';
  }
}
