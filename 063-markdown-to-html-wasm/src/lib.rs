use pulldown_cmark::{html, Options, Parser};
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn init_panic_hook() {
    console_error_panic_hook::set_once();
}

/// Converts a Markdown string to an HTML string.
///
/// # Arguments
///
/// * `input` - A string slice that holds the Markdown input.
///
/// # Returns
///
/// * A `String` containing the rendered HTML.
#[wasm_bindgen]
pub fn markdown_to_html(input: &str) -> String {
    let mut options = Options::empty();
    options.insert(Options::ENABLE_TABLES);
    options.insert(Options::ENABLE_FOOTNOTES);
    options.insert(Options::ENABLE_STRIKETHROUGH);
    options.insert(Options::ENABLE_TASKLISTS);

    let parser = Parser::new_ext(input, options);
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
        let output = markdown_to_html(input);
        assert!(output.contains("<h1>Hello</h1>"));
    }

    #[test]
    fn test_bold_text() {
        let input = "**Bold**";
        let output = markdown_to_html(input);
        // Depending on pulldown-cmark version, it might be <strong> or <b>. Usually <strong> in HTML5.
        // But verifying logic:
        assert!(output.contains("<strong>Bold</strong>"));
    }

    #[test]
    fn test_empty_string() {
        let input = "";
        let output = markdown_to_html(input);
        assert_eq!(output, "");
    }

    #[test]
    fn test_tables() {
        let input = "| A | B |\n|---|---|\n| 1 | 2 |";
        let output = markdown_to_html(input);
        assert!(output.contains("<table>"));
        assert!(output.contains("<td>1</td>"));
    }
}
