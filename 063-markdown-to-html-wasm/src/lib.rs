use pulldown_cmark::{html, Options, Parser};
use wasm_bindgen::prelude::*;

#[cfg(feature = "wee_alloc")]
#[global_allocator]
static ALLOC: wee_alloc::WeeAlloc = wee_alloc::WeeAlloc::INIT;

#[wasm_bindgen]
pub fn convert(markdown_input: &str) -> String {
    let mut options = Options::empty();
    options.insert(Options::ENABLE_STRIKETHROUGH);
    options.insert(Options::ENABLE_TABLES);
    options.insert(Options::ENABLE_FOOTNOTES);
    options.insert(Options::ENABLE_TASKLISTS);
    options.insert(Options::ENABLE_SMART_PUNCTUATION);

    let parser = Parser::new_ext(markdown_input, options);

    let mut html_output = String::new();
    html::push_html(&mut html_output, parser);

    html_output
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_basic_conversion() {
        let input = "# Hello";
        let output = convert(input);
        assert!(output.contains("<h1>Hello</h1>"));
    }

    #[test]
    fn test_strikethrough() {
        let input = "~~strike~~";
        let output = convert(input);
        assert!(output.contains("<del>strike</del>"));
    }

    #[test]
    fn test_empty_string() {
        let input = "";
        let output = convert(input);
        assert_eq!(output, "");
    }

    #[test]
    fn test_script_tag_handling() {
        // Markdown generally allows raw HTML, so this tests behavior rather than sanitization
        // unless we explicitly sanitize (which isn't in requirements, but good to know).
        let input = "<script>alert('xss')</script>";
        let output = convert(input);
        assert!(output.contains("<script>alert('xss')</script>"));
    }
}
