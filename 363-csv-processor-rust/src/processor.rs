use crate::error::CsvError;
use csv::{Reader, ReaderBuilder, StringRecord, WriterBuilder};
use memmap2::Mmap;
use rayon::prelude::*;
use std::collections::HashMap;
use std::fs::File;
use std::io::{BufReader, Read, Write};
use std::path::{Path, PathBuf};

/// Builder for configuring the CSV Processor
#[derive(Debug, Clone)]
pub struct CsvProcessor {
    input_path: PathBuf,
    use_mmap: bool,
    has_headers: bool,
    delimiter: u8,
    chunk_size: usize,
}

impl CsvProcessor {
    pub fn new<P: AsRef<Path>>(path: P) -> Self {
        Self {
            input_path: path.as_ref().to_path_buf(),
            use_mmap: false,
            has_headers: true,
            delimiter: b',',
            chunk_size: 10000,
        }
    }

    pub fn with_mmap(mut self, use_mmap: bool) -> Self {
        self.use_mmap = use_mmap;
        self
    }

    pub fn has_headers(mut self, has_headers: bool) -> Self {
        self.has_headers = has_headers;
        self
    }

    pub fn delimiter(mut self, delimiter: u8) -> Self {
        self.delimiter = delimiter;
        self
    }

    pub fn chunk_size(mut self, size: usize) -> Self {
        self.chunk_size = size;
        self
    }

    fn create_reader(&self) -> Result<Reader<Box<dyn Read + Send>>, CsvError> {
        let file = File::open(&self.input_path)?;
        let reader: Box<dyn Read + Send> = if self.use_mmap {
            // SAFETY: Caller ensures file is not modified while mapped.
            let mmap = unsafe { Mmap::map(&file)? };
            Box::new(std::io::Cursor::new(mmap))
        } else {
            Box::new(BufReader::new(file))
        };

        Ok(ReaderBuilder::new()
            .has_headers(self.has_headers)
            .delimiter(self.delimiter)
            .from_reader(reader))
    }

    /// Get the headers of the CSV file.
    pub fn headers(&self) -> Result<StringRecord, CsvError> {
        let mut reader = self.create_reader()?;
        Ok(reader.headers()?.clone())
    }

    /// Run a transformation pipeline in parallel chunks.
    pub fn process_parallel<F, W>(
        &self,
        output: W,
        op: F,
    ) -> Result<(), CsvError>
    where
        F: Fn(&StringRecord) -> Result<Option<StringRecord>, CsvError> + Sync + Send,
        W: Write,
    {
        let mut reader = self.create_reader()?;
        let mut writer = WriterBuilder::new()
            .flexible(true)
            .delimiter(self.delimiter)
            .from_writer(output);

        if self.has_headers {
            let headers = reader.headers()?.clone();
            writer.write_record(&headers)?;
        }

        let mut chunk = Vec::with_capacity(self.chunk_size);
        let mut records = reader.into_records();

        loop {
            chunk.clear();
            let mut done = false;

            for _ in 0..self.chunk_size {
                match records.next() {
                    Some(Ok(rec)) => chunk.push(rec),
                    Some(Err(e)) => return Err(CsvError::Csv(e)),
                    None => {
                        done = true;
                        break;
                    }
                }
            }

            if chunk.is_empty() {
                break;
            }

            let results: Result<Vec<Option<StringRecord>>, CsvError> = chunk
                .par_iter()
                .map(&op)
                .collect();

            let processed_chunk = results?;

            for rec in processed_chunk.into_iter().flatten() {
                writer.write_record(&rec)?;
            }

            if done {
                break;
            }
        }

        writer.flush()?;
        Ok(())
    }

    /// Run a transformation pipeline sequentially.
    pub fn process_stream<F, W>(
        &self,
        output: W,
        mut op: F,
    ) -> Result<(), CsvError>
    where
        F: FnMut(&StringRecord) -> Result<Option<StringRecord>, CsvError>,
        W: Write,
    {
        let mut reader = self.create_reader()?;
        let mut writer = WriterBuilder::new()
            .flexible(true)
            .delimiter(self.delimiter)
            .from_writer(output);

        if self.has_headers {
            let headers = reader.headers()?.clone();
            writer.write_record(&headers)?;
        }

        let mut record = StringRecord::new();
        while reader.read_record(&mut record)? {
            match op(&record) {
                Ok(Some(processed)) => writer.write_record(&processed)?,
                Ok(None) => {}, // filtered
                Err(e) => return Err(e),
            }
        }
        writer.flush()?;
        Ok(())
    }

    /// Run an aggregation pipeline in parallel.
    pub fn aggregate_parallel<T, F, R>(
        &self,
        init: T,
        fold_op: F,
        reduce_op: R,
    ) -> Result<T, CsvError>
    where
        T: Send + Sync + Clone,
        F: Fn(T, &StringRecord) -> T + Sync + Send,
        R: Fn(T, T) -> T + Sync + Send,
    {
        let reader = self.create_reader()?;
        let mut chunk = Vec::with_capacity(self.chunk_size);
        let mut records = reader.into_records();

        // We accumulate the final result
        let mut final_result = init.clone();

        loop {
            chunk.clear();
            let mut done = false;

            for _ in 0..self.chunk_size {
                match records.next() {
                    Some(Ok(rec)) => chunk.push(rec),
                    Some(Err(e)) => return Err(CsvError::Csv(e)),
                    None => {
                        done = true;
                        break;
                    }
                }
            }

            if chunk.is_empty() {
                break;
            }

            let chunk_result = chunk
                .par_iter()
                .fold(|| init.clone(), &fold_op)
                .reduce(|| init.clone(), &reduce_op);

            final_result = reduce_op(final_result, chunk_result);

            if done {
                break;
            }
        }

        Ok(final_result)
    }

    /// Perform an inner hash join with another CSV file.
    pub fn join<P, W>(
        &self,
        other_path: P,
        self_col: &str,
        other_col: &str,
        output: W,
    ) -> Result<(), CsvError>
    where
        P: AsRef<Path>,
        W: Write,
    {
        // 1. Load other file into HashMap
        // We use a separate reader for the other file
        let file = File::open(other_path)?;
        let mut other_reader = ReaderBuilder::new()
            .has_headers(self.has_headers)
            .delimiter(self.delimiter)
            .from_reader(BufReader::new(file));

        let other_headers = other_reader.headers()?.clone();
        let other_idx = other_headers
            .iter()
            .position(|h| h == other_col)
            .ok_or_else(|| CsvError::Join(format!("Column {} not found in other file", other_col)))?;

        let mut lookup: HashMap<String, Vec<StringRecord>> = HashMap::new();
        for result in other_reader.records() {
            let record = result?;
            if let Some(val) = record.get(other_idx) {
                lookup.entry(val.to_string()).or_default().push(record.clone());
            }
        }

        // 2. Stream self
        let mut reader = self.create_reader()?;
        let self_headers = reader.headers()?.clone();
        let self_idx = self_headers
            .iter()
            .position(|h| h == self_col)
            .ok_or_else(|| CsvError::Join(format!("Column {} not found in input file", self_col)))?;

        let mut writer = WriterBuilder::new()
            .flexible(true)
            .delimiter(self.delimiter)
            .from_writer(output);

        // Merge headers
        let mut new_headers = self_headers.clone();
        new_headers.extend(&other_headers);
        writer.write_record(&new_headers)?;

        // Reuse buffer
        let mut record = StringRecord::new();
        while reader.read_record(&mut record)? {
            if let Some(val) = record.get(self_idx) {
                if let Some(other_records) = lookup.get(val) {
                    for other_record in other_records {
                        let mut new_record = record.clone();
                        new_record.extend(other_record);
                        writer.write_record(&new_record)?;
                    }
                }
            }
        }

        writer.flush()?;
        Ok(())
    }
}
