use csv_processor::{CsvError, CsvProcessor, Ops};
use std::io::Write;
use tempfile::NamedTempFile;

// Helper to create a temp CSV file
fn create_temp_csv(content: &str) -> NamedTempFile {
    let mut file = NamedTempFile::new().expect("failed to create temp file");
    write!(file, "{}", content).expect("failed to write to temp file");
    file
}

#[test]
fn test_process_parallel_filter() -> Result<(), CsvError> {
    let content = "id,name,value\n1,Alice,10\n2,Bob,20\n3,Charlie,30\n";
    let file = create_temp_csv(content);
    let proc = CsvProcessor::new(file.path());

    let mut output = Vec::new();
    proc.process_parallel(&mut output, |rec| {
        let name = &rec[1];
        if name.starts_with('B') {
            Ok(Some(rec.clone()))
        } else {
            Ok(None)
        }
    })?;

    let output_str = String::from_utf8(output).unwrap();
    assert!(output_str.contains("id,name,value"));
    assert!(output_str.contains("2,Bob,20"));
    assert!(!output_str.contains("Alice"));
    assert!(!output_str.contains("Charlie"));

    Ok(())
}

#[test]
fn test_process_parallel_transform() -> Result<(), CsvError> {
    let content = "id,value\n1,10\n2,20\n";
    let file = create_temp_csv(content);
    let proc = CsvProcessor::new(file.path());

    let mut output = Vec::new();
    proc.process_parallel(&mut output, |rec| {
        let mut new_rec = rec.clone();
        let val: i32 = rec[1].parse().unwrap_or(0);
        new_rec.push_field(&(val * 2).to_string());
        Ok(Some(new_rec))
    })?;

    let output_str = String::from_utf8(output).unwrap();
    let lines: Vec<&str> = output_str.trim().lines().collect();
    // With flexible(true), the header is "id,value" (2 cols).
    // The data rows are "1,10,20" (3 cols).
    assert_eq!(lines[0], "id,value");
    assert!(output_str.contains("1,10,20"));
    assert!(output_str.contains("2,20,40"));

    Ok(())
}

#[test]
fn test_aggregate_parallel() -> Result<(), CsvError> {
    let content = "id,value\n1,10\n2,20\n3,30\n";
    let file = create_temp_csv(content);
    let proc = CsvProcessor::new(file.path());

    let sum = proc.aggregate_parallel(
        0,
        |acc, rec| {
            let val: i32 = rec[1].parse().unwrap_or(0);
            acc + val
        },
        |a, b| a + b,
    )?;

    assert_eq!(sum, 60);
    Ok(())
}

#[test]
fn test_join() -> Result<(), CsvError> {
    let content1 = "id,name\n1,Alice\n2,Bob\n3,Charlie\n";
    let file1 = create_temp_csv(content1);

    let content2 = "user_id,dept\n1,Engineering\n3,Sales\n4,Marketing\n";
    let file2 = create_temp_csv(content2);

    let proc = CsvProcessor::new(file1.path());
    let mut output = Vec::new();

    proc.join(file2.path(), "id", "user_id", &mut output)?;

    let output_str = String::from_utf8(output).unwrap();
    assert!(output_str.contains("id,name,user_id,dept"));
    assert!(output_str.contains("1,Alice,1,Engineering"));
    assert!(output_str.contains("3,Charlie,3,Sales"));
    assert!(!output_str.contains("Bob"));
    assert!(!output_str.contains("Marketing"));

    Ok(())
}

#[test]
fn test_mmap_option() -> Result<(), CsvError> {
    let content = "id,val\n1,A\n2,B\n";
    let file = create_temp_csv(content);
    let proc = CsvProcessor::new(file.path()).with_mmap(true);

    let mut output = Vec::new();
    proc.process_stream(&mut output, |rec| Ok(Some(rec.clone())))?;

    let output_str = String::from_utf8(output).unwrap();
    assert_eq!(output_str.trim(), content.trim());
    Ok(())
}

#[test]
fn test_edge_cases() -> Result<(), CsvError> {
    // Empty file
    let content = "";
    let file = create_temp_csv(content);
    let proc = CsvProcessor::new(file.path()).has_headers(false);
    let mut output = Vec::new();
    proc.process_stream(&mut output, |_| Ok(None))?;
    assert_eq!(output.len(), 0);

    // Headers only
    let content = "id,name\n";
    let file = create_temp_csv(content);
    let proc = CsvProcessor::new(file.path());
    let mut output = Vec::new();
    proc.process_parallel(&mut output, |rec| Ok(Some(rec.clone())))?;
    let output_str = String::from_utf8(output).unwrap();
    assert_eq!(output_str.trim(), "id,name");

    Ok(())
}

#[test]
fn test_ops_helper() -> Result<(), CsvError> {
    let content = "id,name,value\n1,Alice,10\n2,Bob,20\n3,Charlie,30\n";
    let file = create_temp_csv(content);
    let proc = CsvProcessor::new(file.path());
    let headers = proc.headers()?;

    let filter = Ops::filter_eq(&headers, "name", "Bob".to_string())?;

    let mut output = Vec::new();
    proc.process_parallel(&mut output, |rec| filter(rec))?;

    let output_str = String::from_utf8(output).unwrap();
    assert!(output_str.contains("Bob"));
    assert!(!output_str.contains("Alice"));
    Ok(())
}
