use csv::StringRecord;
use crate::error::CsvError;

/// Helper functions for creating common operations.
pub struct Ops;

impl Ops {
    /// Creates a filter closure that keeps records where `column` equals `value`.
    pub fn filter_eq(
        headers: &StringRecord,
        column: &str,
        value: String,
    ) -> Result<impl Fn(&StringRecord) -> Result<Option<StringRecord>, CsvError> + Send + Sync, CsvError> {
        let idx = headers
            .iter()
            .position(|h| h == column)
            .ok_or_else(|| CsvError::Processing(format!("Column {} not found", column)))?;

        Ok(move |rec: &StringRecord| {
            match rec.get(idx) {
                Some(v) if v == value => Ok(Some(rec.clone())),
                _ => Ok(None),
            }
        })
    }

    /// Creates a generic transform closure.
    pub fn map<F>(
        func: F,
    ) -> impl Fn(&StringRecord) -> Result<Option<StringRecord>, CsvError> + Send + Sync
    where
        F: Fn(&StringRecord) -> Result<StringRecord, CsvError> + Send + Sync,
    {
        move |rec: &StringRecord| func(rec).map(Some)
    }
}
