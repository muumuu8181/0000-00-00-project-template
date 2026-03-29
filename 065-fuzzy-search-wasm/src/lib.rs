use aho_corasick::AhoCorasick;
use nucleo_matcher::pattern::{CaseMatching, Normalization, Pattern};
use nucleo_matcher::{Config, Matcher, Utf32Str};
use serde::{Deserialize, Serialize};
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn init_panic_hook() {
    console_error_panic_hook::set_once();
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct Document {
    pub id: String,
    pub content: String,
}

#[derive(Serialize, Deserialize, Debug, PartialEq)]
pub struct MatchResult {
    pub id: String,
    pub score: u32,
    pub content: String,
}

#[wasm_bindgen]
pub struct FuzzySearcher {
    matcher: Matcher,
    documents: Vec<Document>,
    buffer: Vec<char>, // Reusable buffer for Utf32Str conversion
}

impl Default for FuzzySearcher {
    fn default() -> Self {
        Self::new()
    }
}

#[wasm_bindgen]
impl FuzzySearcher {
    #[wasm_bindgen(constructor)]
    pub fn new() -> Self {
        init_panic_hook();
        Self {
            matcher: Matcher::new(Config::DEFAULT),
            documents: Vec::new(),
            buffer: Vec::new(),
        }
    }

    #[wasm_bindgen]
    pub fn add_document(&mut self, id: String, content: String) {
        self.documents.push(Document { id, content });
    }

    /// Fuzzy search using nucleo-matcher
    #[wasm_bindgen]
    pub fn search(&mut self, query: String) -> Result<JsValue, JsValue> {
        let results = self.search_internal(&query);
        Ok(serde_wasm_bindgen::to_value(&results)?)
    }

    /// Exact search using Aho-Corasick
    #[wasm_bindgen]
    pub fn search_exact(&self, query: String) -> Result<JsValue, JsValue> {
        let results = self
            .search_exact_internal(&query)
            .map_err(|e| e.to_string())?;
        Ok(serde_wasm_bindgen::to_value(&results)?)
    }
}

// Internal implementation for easier testing
impl FuzzySearcher {
    pub fn search_internal(&mut self, query: &str) -> Vec<MatchResult> {
        let pattern = Pattern::parse(query, CaseMatching::Smart, Normalization::Smart);
        let mut results: Vec<MatchResult> = Vec::new();
        let buffer = &mut self.buffer;
        let matcher = &mut self.matcher;

        for doc in &self.documents {
            buffer.clear();
            let haystack = Utf32Str::new(&doc.content, buffer);
            if let Some(score) = pattern.score(haystack, matcher) {
                results.push(MatchResult {
                    id: doc.id.clone(),
                    score,
                    content: doc.content.clone(),
                });
            }
        }
        results.sort_by(|a, b| b.score.cmp(&a.score));
        results
    }

    pub fn search_exact_internal(
        &self,
        query: &str,
    ) -> Result<Vec<MatchResult>, aho_corasick::BuildError> {
        let ac = AhoCorasick::new([query])?;
        let mut results: Vec<MatchResult> = Vec::new();

        for doc in &self.documents {
            if ac.find(&doc.content).is_some() {
                results.push(MatchResult {
                    id: doc.id.clone(),
                    score: 1000,
                    content: doc.content.clone(),
                });
            }
        }
        Ok(results)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_fuzzy_search() {
        let mut searcher = FuzzySearcher::new();
        searcher.add_document("1".into(), "hello world".into());
        searcher.add_document("2".into(), "fuzzy search".into());
        searcher.add_document("3".into(), "foo bar".into());

        let results = searcher.search_internal("fz");
        assert_eq!(results.len(), 1);
        assert_eq!(results[0].id, "2");
        assert!(results[0].score > 0);

        let results_hello = searcher.search_internal("lo");
        assert_eq!(results_hello.len(), 1);
        assert_eq!(results_hello[0].id, "1");
    }

    #[test]
    fn test_exact_search() {
        let mut searcher = FuzzySearcher::new();
        searcher.add_document("1".into(), "hello world".into());
        searcher.add_document("2".into(), "fuzzy search".into());

        let results = searcher.search_exact_internal("world").unwrap();
        assert_eq!(results.len(), 1);
        assert_eq!(results[0].id, "1");
        assert_eq!(results[0].score, 1000);

        let results_none = searcher.search_exact_internal("nomatch").unwrap();
        assert_eq!(results_none.len(), 0);
    }
}
