use crate::spinner::Spinner;
use crossterm::style::Color;

/// Defines the visual style of a progress bar.
#[derive(Debug, Clone)]
pub struct ProgressStyle {
    /// The width of the bar in characters.
    pub bar_width: usize,
    /// The character used for the completed part of the bar.
    pub complete_char: char,
    /// The character used for the incomplete part of the bar.
    pub incomplete_char: char,
    /// The starting character of the bar.
    pub start_char: char,
    /// The ending character of the bar.
    pub end_char: char,
    /// The color of the bar.
    pub bar_color: Option<Color>,
    /// The spinner animation to use.
    pub spinner: Option<Spinner>,
    /// The template string for rendering.
    /// Supported placeholders: `{bar}`, `{pos}`, `{len}`, `{eta}`, `{msg}`, `{spinner}`.
    pub template: String,
}

impl Default for ProgressStyle {
    fn default() -> Self {
        Self {
            bar_width: 40,
            complete_char: '=',
            incomplete_char: '-',
            start_char: '[',
            end_char: ']',
            bar_color: None,
            spinner: None,
            template: "{msg} {start_char}{bar}{end_char} {pos}/{len} ({eta})".to_string(),
        }
    }
}

impl ProgressStyle {
    /// Creates a new default `ProgressStyle`.
    pub fn new() -> Self {
        Self::default()
    }

    /// Sets the template string.
    pub fn with_template(mut self, template: &str) -> Self {
        self.template = template.to_string();
        self
    }

    /// Sets the characters used for the bar.
    pub fn with_bar_chars(mut self, complete: char, incomplete: char) -> Self {
        self.complete_char = complete;
        self.incomplete_char = incomplete;
        self
    }

    /// Sets the boundary characters.
    pub fn with_boundaries(mut self, start: char, end: char) -> Self {
        self.start_char = start;
        self.end_char = end;
        self
    }

    /// Sets the spinner.
    pub fn with_spinner(mut self, spinner: Spinner) -> Self {
        self.spinner = Some(spinner);
        self
    }

    /// Sets the bar color.
    pub fn with_color(mut self, color: Color) -> Self {
        self.bar_color = Some(color);
        self
    }
}
