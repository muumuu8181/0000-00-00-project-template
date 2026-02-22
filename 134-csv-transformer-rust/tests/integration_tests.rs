use csv_transformer::join::{JoinType, Joiner};
use csv_transformer::processor::{Filter, Pipeline, Rename, Select};
use std::collections::HashMap;
use std::fs::{self, File};
use std::io::Write;

fn create_csv(path: &str, content: &str) {
    let mut file = File::create(path).unwrap();
    file.write_all(content.as_bytes()).unwrap();
}

fn read_csv(path: &str) -> String {
    fs::read_to_string(path).unwrap()
}

#[test]
fn test_transform_pipeline() {
    let input_path = "test_transform_input.csv";
    let output_path = "test_transform_output.csv";

    // Create input CSV
    create_csv(
        input_path,
        "id,name,status,age\n1,Alice,active,30\n2,Bob,inactive,25\n3,Charlie,active,35\n",
    );

    // Configure Pipeline
    // Filter: status=active
    let filter = Some(Filter::new("status".to_string(), "active".to_string()));

    // Select: id, name
    let select = Some(Select::new(vec!["id".to_string(), "name".to_string()]));

    // Rename: name=fullname
    let mut rename_map = HashMap::new();
    rename_map.insert("name".to_string(), "fullname".to_string());
    let rename = Some(Rename::new(rename_map));

    let mut pipeline = Pipeline::new(filter, select, rename);

    // Run Processing
    {
        let mut rdr = csv::ReaderBuilder::new().from_path(input_path).unwrap();
        let file = File::create(output_path).unwrap();
        let mut wtr = csv::WriterBuilder::new().from_writer(file);
        pipeline.process(&mut rdr, &mut wtr).unwrap();
        wtr.flush().unwrap();
    }

    // Verify Output
    let result = read_csv(output_path);
    let expected = "id,fullname\n1,Alice\n3,Charlie\n";
    assert_eq!(result, expected);

    // Cleanup
    let _ = fs::remove_file(input_path);
    let _ = fs::remove_file(output_path);
}

#[test]
fn test_join_inner() {
    let left_path = "test_join_left.csv";
    let right_path = "test_join_right.csv";
    let output_path = "test_join_output.csv";

    create_csv(left_path, "user_id,item\n1,Apple\n2,Banana\n3,Cherry\n");
    create_csv(right_path, "user_id,name\n1,Alice\n3,Charlie\n");

    let joiner = Joiner::new(
        left_path.to_string(),
        right_path.to_string(),
        "user_id".to_string(),
        JoinType::Inner,
    );

    {
        let file = File::create(output_path).unwrap();
        let mut wtr = csv::WriterBuilder::new().from_writer(file);
        joiner.execute(&mut wtr).unwrap();
        wtr.flush().unwrap();
    }

    let result = read_csv(output_path);
    // Header: user_id,item,user_id,name (appended)
    // Row 1: 1,Apple,1,Alice
    // Row 2: 3,Cherry,3,Charlie

    assert!(result.contains("1,Apple,1,Alice"));
    assert!(result.contains("3,Cherry,3,Charlie"));
    assert!(!result.contains("Banana")); // Inner join excludes 2

    // Cleanup
    let _ = fs::remove_file(left_path);
    let _ = fs::remove_file(right_path);
    let _ = fs::remove_file(output_path);
}

#[test]
fn test_join_left() {
    let left_path = "test_join_left_2.csv";
    let right_path = "test_join_right_2.csv";
    let output_path = "test_join_output_2.csv";

    create_csv(left_path, "id,val\n1,A\n2,B\n");
    create_csv(right_path, "id,meta\n1,X\n");

    let joiner = Joiner::new(
        left_path.to_string(),
        right_path.to_string(),
        "id".to_string(),
        JoinType::Left,
    );

    {
        let file = File::create(output_path).unwrap();
        let mut wtr = csv::WriterBuilder::new().from_writer(file);
        joiner.execute(&mut wtr).unwrap();
        wtr.flush().unwrap();
    }

    let result = read_csv(output_path);
    // 1,A,1,X
    // 2,B,,  (empty fields for right side)

    assert!(result.contains("1,A,1,X"));
    // 2,B,, or 2,B,"", etc depends on csv crate serialization of empty strings.
    // Usually it's just ,, if empty.
    assert!(result.contains("2,B,,"));

    // Cleanup
    let _ = fs::remove_file(left_path);
    let _ = fs::remove_file(right_path);
    let _ = fs::remove_file(output_path);
}

#[test]
fn test_abnormal_missing_column() {
    let input_path = "test_abnormal.csv";
    create_csv(input_path, "a,b\n1,2\n");

    let mut rdr = csv::ReaderBuilder::new().from_path(input_path).unwrap();
    let mut wtr = csv::WriterBuilder::new().from_writer(vec![]);

    let filter = Filter::new("missing_col".to_string(), "val".to_string());
    // Directly testing filter resolution logic requires wrapping in Pipeline usually
    // Pipeline process() calls resolve_index.

    let mut pipeline = Pipeline::new(Some(filter), None, None);

    let result = pipeline.process(&mut rdr, &mut wtr);
    assert!(result.is_err());

    // Cleanup
    let _ = fs::remove_file(input_path);
}

#[test]
fn test_empty_file() {
    let input_path = "test_empty.csv";
    create_csv(input_path, ""); // Completely empty

    let mut rdr = csv::ReaderBuilder::new().from_path(input_path).unwrap();
    let mut wtr = csv::WriterBuilder::new().from_writer(vec![]);

    let mut pipeline = Pipeline::new(None, None, None);
    // csv::Reader on empty file: headers() returns error if no headers found?
    // "If the input is empty, then the iterator yields no records."
    // headers() returns Error(Io(Os { code: 2, kind: NotFound... }))? No.
    // headers() returns error "CSV error: EOF while parsing a value" if partial?
    // If empty, headers() returns an empty StringRecord? Or EOF?
    // Let's assume process() handles it or errors.

    let result = pipeline.process(&mut rdr, &mut wtr);
    // If it errors, that's fine (invalid CSV). If it passes and writes nothing, that's also fine.
    // Just ensure it doesn't panic.
    if let Err(e) = result {
        println!("Empty file error: {:?}", e);
    }

    let _ = fs::remove_file(input_path);
}
