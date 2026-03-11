use crate::models::{LogEntry, LogLevel};
use std::collections::HashMap;

pub struct LogStats {
    pub total_count: usize,
    pub level_counts: HashMap<LogLevel, usize>,
    pub service_counts: HashMap<String, usize>,
    /// Field name -> Value -> Count
    pub field_counts: HashMap<String, HashMap<String, usize>>,
}

impl Default for LogStats {
    fn default() -> Self {
        Self::new()
    }
}

impl LogStats {
    pub fn new() -> Self {
        Self {
            total_count: 0,
            level_counts: HashMap::new(),
            service_counts: HashMap::new(),
            field_counts: HashMap::new(),
        }
    }

    pub fn add_entry(&mut self, entry: &LogEntry) {
        self.total_count += 1;

        if let Some(level) = &entry.level {
            *self.level_counts.entry(level.clone()).or_insert(0) += 1;
        }

        if let Some(service) = &entry.service {
            *self.service_counts.entry(service.clone()).or_insert(0) += 1;
        }

        for (k, v) in &entry.fields {
            let val_str = if let Some(s) = v.as_str() {
                s.to_string()
            } else {
                v.to_string()
            };

            self.increment_field(k, &val_str);
        }
    }

    fn increment_field(&mut self, field: &str, value: &str) {
        let field_map = self.field_counts.entry(field.to_string()).or_insert_with(HashMap::new);
        *field_map.entry(value.to_string()).or_insert(0) += 1;
    }
}
