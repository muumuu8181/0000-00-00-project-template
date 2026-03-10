import { LogEntry, LogParser } from '../types';

export class JsonLogParser implements LogParser {
  /**
   * Parses a JSON log line.
   * @param line The raw JSON string.
   * @returns The parsed LogEntry, or null if parsing fails.
   */
  parse(line: string): LogEntry | null {
    if (!line || line.trim() === '') {
      return null;
    }

    try {
      const entry = JSON.parse(line);
      if (typeof entry === 'object' && entry !== null) {
        return entry as LogEntry;
      }
      return null;
    } catch (error) {
      return null;
    }
  }
}
