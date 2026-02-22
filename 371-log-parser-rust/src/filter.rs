use crate::models::{LogEntry, LogLevel};

#[derive(Debug, Clone)]
pub enum FilterCondition {
    /// Field value must equal string
    FieldEquals(String, String),
    /// Field value must contain string
    FieldContains(String, String),
    /// Log level must be greater than or equal to provided level
    LevelGe(LogLevel),
    /// Service name equals
    ServiceEquals(String),
}

#[derive(Debug)]
pub struct LogFilter {
    pub conditions: Vec<FilterCondition>,
}

impl Default for LogFilter {
    fn default() -> Self {
        Self::new()
    }
}

impl LogFilter {
    pub fn new() -> Self {
        Self { conditions: Vec::new() }
    }

    pub fn add_condition(&mut self, condition: FilterCondition) {
        self.conditions.push(condition);
    }

    pub fn matches(&self, entry: &LogEntry) -> bool {
        for condition in &self.conditions {
            match condition {
                FilterCondition::FieldEquals(field, value) => {
                    let v_opt = self.get_value(entry, field);
                    if let Some(s) = v_opt {
                         if s != *value { return false; }
                    } else {
                        return false;
                    }
                }
                FilterCondition::FieldContains(field, value) => {
                     let v_opt = self.get_value(entry, field);
                     if let Some(s) = v_opt {
                         if !s.contains(value) { return false; }
                     } else {
                        return false;
                     }
                }
                FilterCondition::LevelGe(level) => {
                    if let Some(l) = &entry.level {
                        if l < level { return false; }
                    } else {
                        return false;
                    }
                }
                FilterCondition::ServiceEquals(service) => {
                    if let Some(s) = &entry.service {
                        if s != service { return false; }
                    } else {
                        return false;
                    }
                }
            }
        }
        true
    }

    fn get_value(&self, entry: &LogEntry, field: &str) -> Option<String> {
        if field == "message" {
            return Some(entry.message.clone());
        }
        if field == "service" {
            return entry.service.clone();
        }
        if field == "timestamp" {
            return entry.timestamp.clone();
        }

        if let Some(v) = entry.fields.get(field) {
            if let Some(s) = v.as_str() {
                Some(s.to_string())
            } else {
                Some(v.to_string())
            }
        } else {
            None
        }
    }
}
