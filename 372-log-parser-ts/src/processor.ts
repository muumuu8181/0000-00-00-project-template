import { createInterface } from 'readline';
import { createReadStream } from 'fs';
import { Readable } from 'stream';
import { LogEntry, LogParser } from './types';

export class LogProcessor {
  private input: Readable;
  private parser: LogParser;
  private filters: ((entry: LogEntry) => boolean)[] = [];
  private mappers: ((entry: LogEntry) => LogEntry)[] = [];

  /**
   * Creates a new LogProcessor.
   * @param input A Readable stream or a file path string.
   * @param parser The LogParser to use for parsing lines.
   */
  constructor(input: Readable | string, parser: LogParser) {
    if (typeof input === 'string') {
      this.input = createReadStream(input, { encoding: 'utf-8' });
    } else {
      this.input = input;
    }
    this.parser = parser;
  }

  /**
   * Adds a filter predicate to the processing pipeline.
   * Entries for which the predicate returns false are discarded.
   * @param predicate A function that returns true to keep the entry.
   */
  filter(predicate: (entry: LogEntry) => boolean): LogProcessor {
    this.filters.push(predicate);
    return this;
  }

  /**
   * Adds a transformation function to the processing pipeline.
   * The function receives a LogEntry and must return a LogEntry (modified or new).
   * @param transform A function that transforms the entry.
   */
  map(transform: (entry: LogEntry) => LogEntry): LogProcessor {
    this.mappers.push(transform);
    return this;
  }

  /**
   * Iterates over the log entries, applying filters and mappers.
   */
  async *[Symbol.asyncIterator](): AsyncGenerator<LogEntry> {
    const rl = createInterface({
      input: this.input,
      crlfDelay: Infinity,
      terminal: false,
    });

    for await (const line of rl) {
      let entry = this.parser.parse(line);

      // Skip lines that couldn't be parsed
      if (!entry) {
        continue;
      }

      // Apply filters
      let include = true;
      for (const filter of this.filters) {
        if (!filter(entry)) {
          include = false;
          break;
        }
      }
      if (!include) {
        continue;
      }

      // Apply mappers
      for (const mapper of this.mappers) {
        entry = mapper(entry);
      }

      yield entry;
    }
  }

  /**
   * Collects all processed entries into an array.
   * Warning: This loads all data into memory.
   */
  async collect(): Promise<LogEntry[]> {
    const results: LogEntry[] = [];
    for await (const entry of this) {
      results.push(entry);
    }
    return results;
  }

  /**
   * Aggregates the processed entries into a single value.
   * @param reducer A function that accumulates the result.
   * @param initialValue The initial value for the accumulator.
   */
  async aggregate<T>(
    reducer: (acc: T, entry: LogEntry) => T,
    initialValue: T
  ): Promise<T> {
    let acc = initialValue;
    for await (const entry of this) {
      acc = reducer(acc, entry);
    }
    return acc;
  }
}
