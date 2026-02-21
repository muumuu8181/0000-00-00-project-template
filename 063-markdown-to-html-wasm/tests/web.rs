//! Test suite for the Web and headless browsers.

#![cfg(target_arch = "wasm32")]

extern crate wasm_bindgen_test;
use markdown_to_html_wasm::markdown_to_html;
use wasm_bindgen_test::*;

#[wasm_bindgen_test]
fn test_conversion_in_browser() {
    let input = "# Hello Wasm";
    let output = markdown_to_html(input);
    assert!(output.contains("<h1>Hello Wasm</h1>"));
}

#[wasm_bindgen_test]
fn test_html_tags_handling() {
    // CommonMark should escape HTML by default unless configured otherwise,
    // but pulldown-cmark default behavior preserves HTML unless `all_safety` is on.
    // Let's check default behavior of our function.
    let input = "<div>Content</div>";
    let output = markdown_to_html(input);
    // pulldown-cmark default is to pass through HTML.
    assert!(output.contains("<div>Content</div>"));
}
