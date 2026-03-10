# Log Parser TS

A flexible, streaming log parser for Node.js written in TypeScript. It supports parsing Apache, Nginx, and JSON log formats, and provides a powerful chainable API for filtering, mapping, and aggregating log data.

## Features

-   **Streaming Processing**: Efficiently handles large log files using Node.js streams and `readline`.
-   **Multiple Formats**: Built-in support for JSON, Nginx/Apache Common, and Combined log formats.
-   **Custom Parsers**: easy to extend with custom Regex patterns.
-   **Chainable API**: Filter, map, and aggregate data in a functional style.
-   **TypeScript**: Fully typed for better developer experience.

## Installation

```bash
npm install 372-log-parser-ts
```

## Usage

### Basic Usage (JSON)

```typescript
import { LogProcessor, JsonLogParser } from '372-log-parser-ts';

const parser = new JsonLogParser();
const processor = new LogProcessor('/path/to/logfile.json', parser);

(async () => {
  const entries = await processor.collect();
  console.log(entries);
})();
```

### Streaming with Filtering and Aggregation

```typescript
import { LogProcessor, CombinedLogParser } from '372-log-parser-ts';

const parser = new CombinedLogParser();
const processor = new LogProcessor('/var/log/nginx/access.log', parser);

(async () => {
  const totalBytes = await processor
    .filter(entry => entry.status === 200)
    .aggregate<number>((acc, entry) => acc + (entry.body_bytes_sent as number), 0);

  console.log(`Total bytes sent: ${totalBytes}`);
})();
```

### Custom Regex Parser

```typescript
import { LogProcessor, RegexLogParser } from '372-log-parser-ts';

// Pattern: key=value
const parser = new RegexLogParser(/^(?<key>\w+)=(?<value>\d+)$/);
const processor = new LogProcessor('custom.log', parser);

// ...
```

## API Reference

### Parsers

-   **`JsonLogParser`**: Parses line-delimited JSON.
-   **`RegexLogParser(pattern: RegExp, fields?: string[], transform?: (entry) => entry)`**: Base class for regex-based parsing.
-   **`CommonLogParser`**: Pre-configured for Nginx/Apache Common Log Format.
-   **`CombinedLogParser`**: Pre-configured for Nginx/Apache Combined Log Format.

### `LogProcessor`

The core class for processing logs.

-   **`constructor(input: Readable | string, parser: LogParser)`**
-   **`filter(predicate: (entry: LogEntry) => boolean): LogProcessor`**: Adds a filter step.
-   **`map(transform: (entry: LogEntry) => LogEntry): LogProcessor`**: Adds a transformation step.
-   **`collect(): Promise<LogEntry[]>`**: Consumes the stream and returns all entries.
-   **`aggregate<T>(reducer: (acc: T, entry: LogEntry) => T, initialValue: T): Promise<T>`**: Consumes the stream and reduces it to a single value.
-   **`[Symbol.asyncIterator](): AsyncGenerator<LogEntry>`**: Allows `for await...of` iteration.

## License

MIT
