use crate::errors::{Result, TransformerError};
use csv::{ReaderBuilder, StringRecord};
use std::collections::HashMap;

#[derive(Debug, Clone, Copy, PartialEq)]
pub enum JoinType {
    Inner,
    Left,
}

pub struct Joiner {
    pub left_path: String,
    pub right_path: String,
    pub on_column: String,
    pub join_type: JoinType,
}

impl Joiner {
    pub fn new(left: String, right: String, on: String, kind: JoinType) -> Self {
        Self {
            left_path: left,
            right_path: right,
            on_column: on,
            join_type: kind,
        }
    }

    pub fn execute<W: std::io::Write>(&self, writer: &mut csv::Writer<W>) -> Result<()> {
        // 1. Build Phase (Right side)
        let (right_headers, right_map) = self.build_right_map()?;

        // 2. Probe Phase (Left side)
        let mut left_rdr = ReaderBuilder::new().from_path(&self.left_path)?;
        let left_headers = left_rdr.headers()?.clone();

        let left_join_idx = left_headers
            .iter()
            .position(|h| h == self.on_column)
            .ok_or_else(|| {
                TransformerError::ColumnNotFound(format!(
                    "{} in {}",
                    self.on_column, self.left_path
                ))
            })?;

        // Construct Output Headers
        let mut output_headers = left_headers.clone();
        for h in &right_headers {
            output_headers.push_field(h);
        }
        writer.write_record(&output_headers)?;

        // 3. Stream and Join
        let mut record = StringRecord::new();
        while left_rdr.read_record(&mut record)? {
            let key = record.get(left_join_idx).unwrap_or("");

            match right_map.get(key) {
                Some(right_records) => {
                    for right_rec in right_records {
                        let mut joined_rec = record.clone();
                        for field in right_rec.iter() {
                            joined_rec.push_field(field);
                        }
                        writer.write_record(&joined_rec)?;
                    }
                }
                None => {
                    if self.join_type == JoinType::Left {
                        let mut joined_rec = record.clone();
                        // Pad with empty strings
                        for _ in 0..right_headers.len() {
                            joined_rec.push_field("");
                        }
                        writer.write_record(&joined_rec)?;
                    }
                }
            }
        }

        Ok(())
    }

    fn build_right_map(&self) -> Result<(StringRecord, HashMap<String, Vec<StringRecord>>)> {
        let mut rdr = ReaderBuilder::new().from_path(&self.right_path)?;
        let headers = rdr.headers()?.clone();
        let join_idx = headers
            .iter()
            .position(|h| h == self.on_column)
            .ok_or_else(|| {
                TransformerError::ColumnNotFound(format!(
                    "{} in {}",
                    self.on_column, self.right_path
                ))
            })?;

        let mut map: HashMap<String, Vec<StringRecord>> = HashMap::new();

        for result in rdr.records() {
            let record = result?;
            let key = record.get(join_idx).unwrap_or("").to_string();
            map.entry(key).or_default().push(record);
        }

        Ok((headers, map))
    }
}
