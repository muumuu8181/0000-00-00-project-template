use thiserror::Error;

#[derive(Error, Debug)]
pub enum TransformerError {
    #[error("IO error: {0}")]
    Io(#[from] std::io::Error),

    #[error("CSV error: {0}")]
    Csv(#[from] csv::Error),

    #[error("Column '{0}' not found in CSV header")]
    ColumnNotFound(String),

    #[error("Invalid arguments: {0}")]
    InvalidArguments(String),

    #[error("Join error: {0}")]
    JoinError(String),
}

pub type Result<T> = std::result::Result<T, TransformerError>;
