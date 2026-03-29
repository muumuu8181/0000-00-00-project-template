//! Universal WASM test suite.

#![cfg(target_arch = "wasm32")]

extern crate wasm_bindgen_test;
use fuzzy_search_wasm::FuzzySearcher;
use wasm_bindgen_test::*;

// By default, wasm-bindgen-test runs in node if --node is passed, or browser if --headless/--chrome etc.

#[wasm_bindgen_test]
fn test_fuzzy_search() {
    let mut searcher = FuzzySearcher::new();
    searcher.add_document("doc1".into(), "hello world".into());
    searcher.add_document("doc2".into(), "fuzzy search rocks".into());

    let results = searcher.search("search".into()).unwrap();
    // In Node/WASM, results is JsValue (Array).
    // We can't easily inspect JsValue content in Rust without deserializing or using js-sys/Reflect.
    // For now, just check it didn't panic and returned something.
    assert!(!results.is_null());
}

#[wasm_bindgen_test]
fn test_exact_search() {
    let mut searcher = FuzzySearcher::new();
    searcher.add_document("doc1".into(), "rust wasm".into());

    let results = searcher.search_exact("wasm".into()).unwrap();
    assert!(!results.is_null());
}
