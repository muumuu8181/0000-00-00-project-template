use wasm_bindgen::prelude::*;
use serde::{Serialize, Deserialize};
use aho_corasick::AhoCorasick;
use nucleo_matcher::{Matcher, Config, Utf32Str};
use nucleo_matcher::pattern::{Pattern, CaseMatching, Normalization};

#[derive(Serialize, Deserialize)]
pub struct SearchResult {
    pub id: String,
    pub score: u32,
}

#[derive(Serialize, Deserialize)]
pub struct ExactMatchResult {
    pub id: String,
    pub pattern_index: usize,
    pub start: usize,
    pub end: usize,
}

#[wasm_bindgen]
pub struct SearchEngine {
    docs: Vec<(String, String)>,
}

impl Default for SearchEngine {
    fn default() -> Self {
        Self::new()
    }
}

#[wasm_bindgen]
impl SearchEngine {
    #[wasm_bindgen(constructor)]
    pub fn new() -> Self {
        console_error_panic_hook::set_once();
        Self { docs: Vec::new() }
    }

    /// Add a document to the index
    pub fn add_document(&mut self, id: String, content: String) {
        self.docs.push((id, content));
    }

    /// Perform a fuzzy search using Nucleo
    pub fn fuzzy_search(&self, query: &str) -> Result<JsValue, JsValue> {
        let mut matcher = Matcher::new(Config::DEFAULT);
        let pattern = Pattern::parse(query, CaseMatching::Smart, Normalization::Smart);

        let mut results = Vec::new();
        let mut buf = Vec::new(); // Utf32Str buffer

        for (id, content) in &self.docs {
            let haystack = Utf32Str::new(content, &mut buf);
            if let Some(score) = pattern.score(haystack, &mut matcher) {
                if score > 0 {
                    results.push(SearchResult {
                        id: id.clone(),
                        score,
                    });
                }
            }
        }

        // Sort by score descending
        results.sort_by(|a, b| b.score.cmp(&a.score));

        Ok(serde_wasm_bindgen::to_value(&results)?)
    }

    /// Perform an exact match search using Aho-Corasick
    pub fn exact_match(&self, patterns: JsValue) -> Result<JsValue, JsValue> {
        let patterns: Vec<String> = serde_wasm_bindgen::from_value(patterns)?;
        if patterns.is_empty() {
            return Ok(serde_wasm_bindgen::to_value(
                &Vec::<ExactMatchResult>::new(),
            )?);
        }

        let ac = AhoCorasick::new(&patterns).map_err(|e| JsValue::from_str(&e.to_string()))?;

        let mut results = Vec::new();

        for (id, content) in &self.docs {
            for mat in ac.find_iter(content) {
                let start_utf16 = content[..mat.start()].encode_utf16().count();
                let end_utf16 = content[..mat.end()].encode_utf16().count();

                results.push(ExactMatchResult {
                    id: id.clone(),
                    pattern_index: mat.pattern().as_usize(),
                    start: start_utf16,
                    end: end_utf16,
                });
            }
        }

        Ok(serde_wasm_bindgen::to_value(&results)?)
    }
}
