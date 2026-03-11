use core::fmt;

#[derive(Debug, PartialEq)]
pub enum TemplateError {
    LexerError(String),
    ParserError(String),
    RenderError(String),
    IoError(String),
}

impl fmt::Display for TemplateError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            TemplateError::LexerError(msg) => write!(f, "Lexer Error: {}", msg),
            TemplateError::ParserError(msg) => write!(f, "Parser Error: {}", msg),
            TemplateError::RenderError(msg) => write!(f, "Render Error: {}", msg),
            TemplateError::IoError(msg) => write!(f, "IO Error: {}", msg),
        }
    }
}

// Implement std::error::Error if std feature is enabled?
// For now, let's keep it simple.
#[cfg(feature = "std")]
impl std::error::Error for TemplateError {}
