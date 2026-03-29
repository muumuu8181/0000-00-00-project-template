use wasm_bindgen_test::*;
use csv_parser_wasm::{CsvParser, StreamParser};
use js_sys::Array;

#[wasm_bindgen_test]
fn test_basic_parse_wasm() {
    let parser = CsvParser::new(",".to_string()).unwrap();
    let data = "name,age\nAlice,30";
    let result = parser.parse(data, true).unwrap();

    assert!(result.is_array());
    let arr = Array::from(&result);
    assert_eq!(arr.length(), 1);

    let row = arr.get(0);
    assert!(row.is_object());
}

#[wasm_bindgen_test]
fn test_stream_parser_wasm() {
    let mut parser = StreamParser::new(",".to_string()).unwrap();
    let _ = parser.feed(b"name,age\n").unwrap();

    // Feed partial
    let _ = parser.feed(b"Alice,").unwrap();
    // Finish record
    let res = parser.feed(b"30\n").unwrap();

    let arr = Array::from(&res);
    assert_eq!(arr.length(), 1);
}

#[wasm_bindgen_test]
fn test_custom_delimiter_wasm() {
    let parser = CsvParser::new(";".to_string()).unwrap();
    let data = "a;b\n1;2";
    let result = parser.parse(data, true).unwrap();

    let arr = Array::from(&result);
    assert_eq!(arr.length(), 1);
}
