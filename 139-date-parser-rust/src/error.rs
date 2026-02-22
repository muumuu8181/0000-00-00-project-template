use thiserror::Error;

#[derive(Error, Debug)]
pub enum DateParserError {
    #[error("Failed to parse date string: {0}")]
    ParseError(String),

    #[error("Unknown timezone: {0}")]
    TimezoneError(String),

    #[error("Invalid format: {0}")]
    FormatError(String),
}
