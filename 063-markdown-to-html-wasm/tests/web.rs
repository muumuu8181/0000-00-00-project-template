use markdown_to_html_wasm::convert;
use wasm_bindgen_test::*;

wasm_bindgen_test_configure!(run_in_browser);

#[wasm_bindgen_test]
fn test_conversion_header() {
    let input = "# Hello World";
    let output = convert(input);
    assert!(output.contains("<h1>Hello World</h1>"));
}

#[wasm_bindgen_test]
fn test_conversion_formatting() {
    let input = "This is *italic* and this is **bold**.";
    let output = convert(input);
    assert!(output.contains("<em>italic</em>"));
    assert!(output.contains("<strong>bold</strong>"));
}

#[wasm_bindgen_test]
fn test_conversion_list() {
    let input = "- Item 1\n- Item 2";
    let output = convert(input);
    assert!(output.contains("<ul>"));
    assert!(output.contains("<li>Item 1</li>"));
    assert!(output.contains("<li>Item 2</li>"));
    assert!(output.contains("</ul>"));
}
