import { LogEntry, LogParser } from '../types';

export class RegexLogParser implements LogParser {
  private pattern: RegExp;
  private fields: string[];
  private transform: ((entry: LogEntry) => LogEntry) | undefined;

  /**
   * Creates a new RegexLogParser.
   * @param pattern The regular expression to match against log lines.
   * @param fields Optional array of field names corresponding to capturing groups (starting from index 1).
   * @param transform Optional function to post-process the parsed entry (e.g., type conversion).
   */
  constructor(
    pattern: RegExp,
    fields: string[] = [],
    transform?: (entry: LogEntry) => LogEntry
  ) {
    this.pattern = pattern;
    this.fields = fields;
    this.transform = transform;
  }

  parse(line: string): LogEntry | null {
    if (!line || line.trim() === '') {
      return null;
    }

    const match = this.pattern.exec(line);
    if (!match) {
      return null;
    }

    const entry: LogEntry = {};

    // Handle named capture groups
    if (match.groups) {
      Object.assign(entry, match.groups);
    }

    // Handle positional capture groups if fields are provided
    if (this.fields.length > 0) {
      this.fields.forEach((field, index) => {
        // match[0] is the full match, groups start at match[1]
        const value = match[index + 1];
        if (value !== undefined) {
          entry[field] = value;
        }
      });
    }

    // If no fields provided and no named groups, return strict match array?
    // No, standard behavior is usually map to object.
    // If we have neither, return basic match info?
    // Let's assume the user provided one or the other.
    // If empty object, maybe return null? No, maybe the match was successful but no groups?
    // But logs usually have content.

    if (this.transform) {
      return this.transform(entry);
    }

    return entry;
  }
}
