use csv_parser_wasm::WasmCsvParser;
use wasm_bindgen_test::*;

#[wasm_bindgen_test]
fn test_wasm_parser_basic() {
    let mut parser = WasmCsvParser::new(b',');
    let chunk = b"name,age\nAlice,30\n";
    let res = parser.push_chunk(chunk).expect("Should parse successfully");

    // Validate result is an array
    assert!(js_sys::Array::is_array(&res));
    let array = js_sys::Array::from(&res);
    assert_eq!(array.length(), 1);
}

#[wasm_bindgen_test]
fn test_wasm_parser_streaming() {
    let mut parser = WasmCsvParser::new(b',');

    // Chunk 1
    let chunk1 = b"col1,col2\nval1";
    let res1 = parser.push_chunk(chunk1).unwrap();
    let arr1 = js_sys::Array::from(&res1);
    assert_eq!(arr1.length(), 0);

    // Chunk 2
    let chunk2 = b",val2\n";
    let res2 = parser.push_chunk(chunk2).unwrap();
    let arr2 = js_sys::Array::from(&res2);
    assert_eq!(arr2.length(), 1);
}
