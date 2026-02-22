export interface LogEntry {
  [key: string]: any;
}

export interface LogParser {
  /**
   * Parses a single log line into a LogEntry object.
   * Returns null if the line cannot be parsed (e.g., format mismatch).
   * @param line The raw log line string.
   */
  parse(line: string): LogEntry | null;
}
