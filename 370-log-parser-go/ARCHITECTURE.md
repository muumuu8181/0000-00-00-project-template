# Architecture

The log parser library is designed for performance, flexibility, and simplicity. It allows parsing of various log formats (Apache, Nginx, JSON) in a streaming fashion, making it suitable for processing large log files.

## Core Components

### 1. Parser Interface
The `Parser` interface defines a standard way to parse log lines.
- **RegexParser**: Uses compiled regular expressions with named capturing groups. This is efficient for structured text logs like Apache/Nginx.
- **JSONParser**: Uses `encoding/json` to parse structured JSON logs.

### 2. LogEntry
The `LogEntry` struct represents a parsed log line.
- **Timestamp**: Extracted using a customizable time format.
- **Level**: Extracted if available (e.g., "INFO", "ERROR").
- **Message**: The main log message.
- **Fields**: A generic `map[string]interface{}` for all other extracted fields.
- **Raw**: The original log line for debugging or fallback.

### 3. Streaming (bufio & channels)
Streaming is handled via `bufio.Scanner` to read large files line-by-line without loading the entire file into memory.
- `Stream(io.Reader, Parser)` returns a read-only channel of `ParseResult`.
- Errors are wrapped in `ParseResult` so the stream doesn't panic on a single bad line.
- The channel is closed automatically when the reader is exhausted.

### 4. Filtering & Aggregation
- **Filter**: Operates on the stream channel, applying a predicate function (`FilterFunc`) to each entry. It returns a new channel.
- **Aggregator**: Processes entries (via `Add`) and computes a result (via `Result`). Common implementations include `CountAggregator` and `FieldCountAggregator`.

## Design Decisions

- **Why Channels?** Channels provide a natural way to pipeline operations (Read -> Parse -> Filter -> Aggregate) concurrently.
- **Why Regex?** Regex provides the most flexibility for text logs. Pre-compiling regexes ensures performance.
- **Error Handling**: Errors are returned alongside data in `ParseResult` to allow the consumer to decide whether to skip, log, or abort.
- **Strict Typing**: While `Fields` is a map, core fields like `Timestamp` are strongly typed to ensure reliability in time-based operations.

## Future Improvements

- **Parallel Parsing**: For extremely high throughput, multiple parsers could run in parallel workers reading from the same channel.
- **Custom Time Formats**: Support more flexible time parsing logic (e.g., multiple formats).
- **Struct-based Unmarshaling**: Allow unmarshaling JSON directly into user-defined structs for better performance.
