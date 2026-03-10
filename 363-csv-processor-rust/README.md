# CSV Processor (Rust)

A high-performance streaming CSV processor library in Rust.

## Features
-   **Streaming Processing**: Process large CSV files efficiently.
-   **Parallel Processing**: Filter and transform records in parallel using `rayon`.
-   **Aggregation**: Aggregate data with map-reduce style parallelism.
-   **Join**: Perform inner hash joins with other CSV files.
-   **Memory Mapping**: Optional memory-mapped I/O for speed.
-   **Flexible**: Supports custom delimiters, headers, and more.

## Installation
Add this to your `Cargo.toml`:

```toml
[dependencies]
csv-processor = { path = "363-csv-processor-rust" }
```

(Or compile and use as a standalone binary if implemented).

## Usage

### Basic Processing
```rust
use csv_processor::CsvProcessor;
use std::fs::File;

let processor = CsvProcessor::new("data.csv");
let output = File::create("output.csv")?;

processor.process_parallel(output, |record| {
    // Filter logic
    if record[1] == "target_value" {
        Ok(Some(record.clone()))
    } else {
        Ok(None)
    }
})?;
```

### Transformation
```rust
processor.process_parallel(output, |record| {
    let mut new_record = record.clone();
    new_record.push_field("new_column");
    Ok(Some(new_record))
})?;
```

### Aggregation
```rust
let sum: i32 = processor.aggregate_parallel(
    0,
    |acc, record| acc + record[1].parse::<i32>().unwrap_or(0),
    |a, b| a + b
)?;
println!("Sum: {}", sum);
```

### Join
Join `orders.csv` with `customers.csv` on `customer_id`.
```rust
let processor = CsvProcessor::new("orders.csv");
let output = File::create("joined.csv")?;

processor.join("customers.csv", "customer_id", "id", output)?;
```

### Memory Mapping
For potentially faster reads on large files:
```rust
let processor = CsvProcessor::new("large_file.csv").with_mmap(true);
```

## Running Tests
To run the integration tests:
```bash
cargo test
```

## License
MIT
