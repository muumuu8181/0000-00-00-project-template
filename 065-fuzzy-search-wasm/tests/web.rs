use wasm_bindgen_test::*;
use fuzzy_search_wasm::{ExactMatchResult, SearchEngine, SearchResult};
use serde_wasm_bindgen::from_value;

// Run tests in node.js or browser
// wasm_bindgen_test_configure!(run_in_browser);

#[wasm_bindgen_test]
fn test_fuzzy_search_basic() {
    let mut engine = SearchEngine::new();
    engine.add_document("doc1".to_string(), "Hello world".to_string());
    engine.add_document("doc2".to_string(), "Fuzzy search is cool".to_string());
    engine.add_document("doc3".to_string(), "Another doc".to_string());

    // Search for "fuzzy"
    let results_js = engine.fuzzy_search("fuzzy").unwrap();
    let results: Vec<SearchResult> = from_value(results_js).unwrap();

    assert_eq!(results.len(), 1);
    assert_eq!(results[0].id, "doc2");
    assert!(results[0].score > 0);
}

#[wasm_bindgen_test]
fn test_fuzzy_search_ranking() {
    let mut engine = SearchEngine::new();
    engine.add_document("doc1".to_string(), "test".to_string());
    engine.add_document("doc2".to_string(), "testing".to_string());
    engine.add_document("doc3".to_string(), "est".to_string());

    // Search for "test"
    let results_js = engine.fuzzy_search("test").unwrap();
    let results: Vec<SearchResult> = from_value(results_js).unwrap();

    // Expect all to match
    assert!(results.len() >= 2);
    // Note: ranking depends on Nucleo algorithm. Exact match "test" should be high.
    assert_eq!(results[0].id, "doc1");
}

#[wasm_bindgen_test]
fn test_exact_match_multiple() {
    let mut engine = SearchEngine::new();
    engine.add_document("doc1".to_string(), "The quick brown fox".to_string());
    engine.add_document("doc2".to_string(), "jumps over the lazy dog".to_string());
    engine.add_document("doc3".to_string(), "quick dog".to_string());

    let patterns = serde_wasm_bindgen::to_value(&vec!["quick", "dog"]).unwrap();
    let results_js = engine.exact_match(patterns).unwrap();
    let results: Vec<ExactMatchResult> = from_value(results_js).unwrap();

    assert_eq!(results.len(), 4);

    let ids: Vec<String> = results.iter().map(|r| r.id.clone()).collect();
    assert!(ids.contains(&"doc1".to_string()));
    assert!(ids.contains(&"doc2".to_string()));
    assert!(ids.contains(&"doc3".to_string()));
}

#[wasm_bindgen_test]
fn test_empty_patterns() {
    let engine = SearchEngine::new();
    let patterns = serde_wasm_bindgen::to_value(&Vec::<String>::new()).unwrap();
    let results_js = engine.exact_match(patterns).unwrap();
    let results: Vec<ExactMatchResult> = from_value(results_js).unwrap();
    assert_eq!(results.len(), 0);
}

#[wasm_bindgen_test]
fn test_exact_match_multibyte() {
    let mut engine = SearchEngine::new();
    // "こんにちは世界" (Hello World in Japanese)
    // chars: 0 1 2 3 4 5 6
    // value: こ ん に ち は 世 界
    let content = "こんにちは世界";
    engine.add_document("doc1".to_string(), content.to_string());

    let patterns = serde_wasm_bindgen::to_value(&vec!["世界"]).unwrap();
    let results_js = engine.exact_match(patterns).unwrap();
    let results: Vec<ExactMatchResult> = from_value(results_js).unwrap();

    assert_eq!(results.len(), 1);
    // "世界" starts at char index 5 (UTF-16 code unit index 5 as these are BMP chars)
    assert_eq!(results[0].start, 5);
    assert_eq!(results[0].end, 7);
}
