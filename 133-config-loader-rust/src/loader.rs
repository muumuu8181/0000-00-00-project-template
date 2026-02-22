use crate::error::ConfigError;
use serde::de::DeserializeOwned;
use serde_json::Value;
use std::env;
use std::fs;
use std::path::Path;

#[derive(Default)]
pub struct ConfigLoader {
    sources: Vec<Value>,
}

impl ConfigLoader {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn add_source(&mut self, source: Value) -> &mut Self {
        self.sources.push(source);
        self
    }

    pub fn add_file<P: AsRef<Path>>(&mut self, path: P) -> Result<&mut Self, ConfigError> {
        let path = path.as_ref();
        let content = fs::read_to_string(path)?;

        let value: Value = match path.extension().and_then(|s| s.to_str()) {
            Some("toml") => toml::from_str(&content)?,
            Some("yaml") | Some("yml") => serde_yaml::from_str(&content)?,
            Some("json") => serde_json::from_str(&content)?,
            _ => {
                return Err(ConfigError::Message(format!(
                    "Unsupported file extension or no extension: {:?}",
                    path
                )))
            }
        };

        self.sources.push(value);
        Ok(self)
    }

    pub fn add_env(&mut self, prefix: &str) -> &mut Self {
        dotenvy::dotenv().ok();

        let mut env_config = Value::Object(serde_json::Map::new());

        for (key, value) in env::vars() {
            if let Some(key_without_prefix) = key.strip_prefix(prefix) {
                let parts: Vec<&str> = key_without_prefix
                    .split("__")
                    .filter(|s| !s.is_empty())
                    .collect();

                Self::insert_env_value(&mut env_config, &parts, value);
            }
        }

        self.sources.push(env_config);
        self
    }

    fn insert_env_value(config: &mut Value, path: &[&str], value: String) {
        if path.is_empty() {
            return;
        }

        let key = path[0].to_lowercase();

        if path.len() == 1 {
            let parsed_value = if let Ok(b) = value.parse::<bool>() {
                Value::Bool(b)
            } else if let Ok(i) = value.parse::<i64>() {
                Value::Number(i.into())
            } else if let Ok(f) = value.parse::<f64>() {
                if let Some(n) = serde_json::Number::from_f64(f) {
                    Value::Number(n)
                } else {
                    Value::String(value)
                }
            } else {
                Value::String(value)
            };

            if let Value::Object(map) = config {
                map.insert(key, parsed_value);
            }
        } else if let Value::Object(map) = config {
            // Ensure key exists and is an object
            if !map.contains_key(&key) {
                map.insert(key.clone(), Value::Object(serde_json::Map::new()));
            } else if let Some(existing) = map.get(&key) {
                 // Check if existing value is object, if not, overwrite
                 if !existing.is_object() {
                     map.insert(key.clone(), Value::Object(serde_json::Map::new()));
                 }
            }

            if let Some(sub_config) = map.get_mut(&key) {
                Self::insert_env_value(sub_config, &path[1..], value);
            }
        }
    }

    pub fn build<T: DeserializeOwned>(&self) -> Result<T, ConfigError> {
        let mut merged = Value::Null;

        for source in &self.sources {
            Self::merge(&mut merged, source);
        }

        serde_json::from_value(merged).map_err(ConfigError::Json)
    }

    fn merge(a: &mut Value, b: &Value) {
        match (a, b) {
            (Value::Object(a_map), Value::Object(b_map)) => {
                for (k, v) in b_map {
                    Self::merge(a_map.entry(k).or_insert(Value::Null), v);
                }
            }
            (a, b) => {
                *a = b.clone();
            }
        }
    }
}
