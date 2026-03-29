use crate::errors::{Result, TransformerError};
use csv::StringRecord;
use std::collections::HashMap;

/// Represents a filter condition: column == value
pub struct Filter {
    pub column: String,
    pub value: String,
    pub column_index: usize,
}

impl Filter {
    pub fn new(column: String, value: String) -> Self {
        Self {
            column,
            value,
            column_index: 0, // Resolved later
        }
    }

    pub fn resolve_index(&mut self, headers: &StringRecord) -> Result<()> {
        self.column_index = headers
            .iter()
            .position(|h| h == self.column)
            .ok_or_else(|| TransformerError::ColumnNotFound(self.column.clone()))?;
        Ok(())
    }

    pub fn keep(&self, record: &StringRecord) -> bool {
        if let Some(val) = record.get(self.column_index) {
            val == self.value
        } else {
            false
        }
    }
}

/// Represents a column selection/reordering
pub struct Select {
    pub columns: Vec<String>,
    pub indices: Vec<usize>,
}

impl Select {
    pub fn new(columns: Vec<String>) -> Self {
        Self {
            columns,
            indices: Vec::new(),
        }
    }

    pub fn resolve_indices(&mut self, headers: &StringRecord) -> Result<()> {
        self.indices.clear();
        for col in &self.columns {
            let idx = headers
                .iter()
                .position(|h| h == col)
                .ok_or_else(|| TransformerError::ColumnNotFound(col.clone()))?;
            self.indices.push(idx);
        }
        Ok(())
    }

    pub fn transform_header(&self) -> StringRecord {
        StringRecord::from(self.columns.clone())
    }

    pub fn transform_record(&self, record: &StringRecord) -> StringRecord {
        let mut new_record =
            StringRecord::with_capacity(self.indices.len(), record.as_slice().len());
        for &idx in &self.indices {
            if let Some(val) = record.get(idx) {
                new_record.push_field(val);
            } else {
                new_record.push_field("");
            }
        }
        new_record
    }
}

/// Represents column renaming
pub struct Rename {
    pub mapping: HashMap<String, String>,
}

impl Rename {
    pub fn new(mapping: HashMap<String, String>) -> Self {
        Self { mapping }
    }

    pub fn transform_header(&self, headers: &StringRecord) -> StringRecord {
        let mut new_headers = StringRecord::new();
        for h in headers {
            if let Some(new_name) = self.mapping.get(h) {
                new_headers.push_field(new_name);
            } else {
                new_headers.push_field(h);
            }
        }
        new_headers
    }
}

/// Orchestrates the transformation pipeline
pub struct Pipeline {
    filter: Option<Filter>,
    select: Option<Select>,
    rename: Option<Rename>,
}

impl Pipeline {
    pub fn new(filter: Option<Filter>, select: Option<Select>, rename: Option<Rename>) -> Self {
        Self {
            filter,
            select,
            rename,
        }
    }

    pub fn process<R: std::io::Read, W: std::io::Write>(
        &mut self,
        rdr: &mut csv::Reader<R>,
        wtr: &mut csv::Writer<W>,
    ) -> Result<()> {
        let headers = rdr.headers()?.clone();

        // 1. Resolve indices against original headers
        if let Some(ref mut filter) = self.filter {
            filter.resolve_index(&headers)?;
        }
        if let Some(ref mut select) = self.select {
            select.resolve_indices(&headers)?;
        }

        // 2. Transform and write header
        let mut final_headers = headers.clone();

        // If Select is present, it dictates the output columns (reordering/filtering)
        if let Some(ref select) = self.select {
            final_headers = select.transform_header();
        }

        // If Rename is present, it modifies the names of the *output* columns.
        // Note: If Select happened, we are renaming the selected columns.
        // Wait, logic check: Rename usually applies to the *original* names or the *result*?
        // Standard CLI tools: usually rename happens on the output.
        // But if I select "id,name" and rename "name=fullname", it should work.
        // Let's assume rename applies to whatever headers we have at this point.
        if let Some(ref rename) = self.rename {
            final_headers = rename.transform_header(&final_headers);
        }

        wtr.write_record(&final_headers)?;

        // 3. Process records
        let mut record = StringRecord::new();
        while rdr.read_record(&mut record)? {
            // Apply Filter
            if let Some(ref filter) = self.filter {
                if !filter.keep(&record) {
                    continue;
                }
            }

            // Apply Select
            let final_record = if let Some(ref select) = self.select {
                select.transform_record(&record)
            } else {
                record.clone()
            };

            // Rename doesn't change data, only headers.

            wtr.write_record(&final_record)?;
        }

        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_filter() {
        let headers = StringRecord::from(vec!["id", "status"]);
        let mut filter = Filter::new("status".to_string(), "active".to_string());
        filter.resolve_index(&headers).unwrap();

        let rec1 = StringRecord::from(vec!["1", "active"]);
        let rec2 = StringRecord::from(vec!["2", "inactive"]);

        assert!(filter.keep(&rec1));
        assert!(!filter.keep(&rec2));
    }

    #[test]
    fn test_select() {
        let headers = StringRecord::from(vec!["id", "name", "age"]);
        let mut select = Select::new(vec!["age".to_string(), "id".to_string()]);
        select.resolve_indices(&headers).unwrap();

        let rec = StringRecord::from(vec!["1", "Alice", "30"]);
        let new_rec = select.transform_record(&rec);

        assert_eq!(new_rec, StringRecord::from(vec!["30", "1"]));
    }

    #[test]
    fn test_rename() {
        let headers = StringRecord::from(vec!["id", "name"]);
        let mut map = HashMap::new();
        map.insert("name".to_string(), "fullname".to_string());
        let rename = Rename::new(map);

        let new_headers = rename.transform_header(&headers);
        assert_eq!(new_headers, StringRecord::from(vec!["id", "fullname"]));
    }
}
