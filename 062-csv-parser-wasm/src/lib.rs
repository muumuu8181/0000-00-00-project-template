use csv::{ReaderBuilder, StringRecord};
use serde_json::{Map, Number, Value};
use wasm_bindgen::prelude::*;

// Pure Rust implementation (Internal)
pub struct CsvParser {
    buffer: Vec<u8>,
    delimiter: u8,
    headers: Option<StringRecord>,
}

impl CsvParser {
    pub fn new(delimiter: u8) -> Self {
        CsvParser {
            buffer: Vec::new(),
            delimiter,
            headers: None,
        }
    }

    pub fn push_chunk(&mut self, chunk: &[u8]) -> Result<Vec<Value>, String> {
        self.buffer.extend_from_slice(chunk);

        // Find the last safe newline character (not inside quotes) to split the buffer
        let last_newline_pos = self.find_safe_newline();

        if let Some(pos) = last_newline_pos {
            let remainder = self.buffer.split_off(pos + 1);
            let valid_data = self.buffer.clone();
            self.buffer = remainder;
            self.parse_data(&valid_data)
        } else {
            Ok(Vec::new())
        }
    }

    fn find_safe_newline(&self) -> Option<usize> {
        let mut in_quotes = false;
        let mut last_newline = None;

        for (i, &b) in self.buffer.iter().enumerate() {
            if b == b'"' {
                in_quotes = !in_quotes;
            } else if b == b'\n' && !in_quotes {
                last_newline = Some(i);
            }
        }
        last_newline
    }

    pub fn finish(&mut self) -> Result<Vec<Value>, String> {
        if self.buffer.is_empty() {
            return Ok(Vec::new());
        }
        let data = self.buffer.clone();
        self.buffer.clear();
        self.parse_data(&data)
    }

    fn parse_data(&mut self, data: &[u8]) -> Result<Vec<Value>, String> {
        let mut rdr = ReaderBuilder::new()
            .delimiter(self.delimiter)
            .has_headers(self.headers.is_none())
            .from_reader(data);

        let mut results = Vec::new();

        if self.headers.is_none() {
            match rdr.headers() {
                Ok(h) => self.headers = Some(h.clone()),
                Err(e) => return Err(format!("Failed to read headers: {}", e)),
            }
        }

        let headers = self.headers.as_ref().unwrap().clone();

        for result in rdr.records() {
            match result {
                Ok(record) => results.push(record_to_json(&headers, &record)),
                Err(e) => return Err(format!("Failed to read record: {}", e)),
            }
        }

        Ok(results)
    }
}

fn record_to_json(headers: &StringRecord, record: &StringRecord) -> Value {
    let mut map = Map::new();
    for (i, field) in record.iter().enumerate() {
        let header = headers.get(i).unwrap_or("unknown");
        map.insert(header.to_string(), infer_type(field));
    }
    Value::Object(map)
}

fn infer_type(field: &str) -> Value {
    // Try to parse as integer
    if let Ok(i) = field.parse::<i64>() {
        return Value::Number(i.into());
    }
    // Try to parse as float
    if let Ok(f) = field.parse::<f64>() {
        if let Some(n) = Number::from_f64(f) {
            return Value::Number(n);
        }
    }
    // Try to parse as boolean
    if let Ok(b) = field.parse::<bool>() {
        return Value::Bool(b);
    }
    // Fallback to string
    Value::String(field.to_string())
}

// Wasm Wrapper
#[wasm_bindgen]
pub struct WasmCsvParser {
    inner: CsvParser,
}

#[wasm_bindgen]
impl WasmCsvParser {
    #[wasm_bindgen(constructor)]
    pub fn new(delimiter: u8) -> WasmCsvParser {
        WasmCsvParser {
            inner: CsvParser::new(delimiter),
        }
    }

    pub fn push_chunk(&mut self, chunk: &[u8]) -> Result<JsValue, JsValue> {
        match self.inner.push_chunk(chunk) {
            Ok(v) => {
                serde_wasm_bindgen::to_value(&v).map_err(|e| JsValue::from_str(&e.to_string()))
            }
            Err(e) => Err(JsValue::from_str(&e)),
        }
    }

    pub fn finish(&mut self) -> Result<JsValue, JsValue> {
        match self.inner.finish() {
            Ok(v) => {
                serde_wasm_bindgen::to_value(&v).map_err(|e| JsValue::from_str(&e.to_string()))
            }
            Err(e) => Err(JsValue::from_str(&e)),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_parsing_simple() {
        let mut parser = CsvParser::new(b',');
        let data = b"name,age\nAlice,30\nBob,25\n";
        let result = parser.push_chunk(data).unwrap();

        assert_eq!(result.len(), 2);
        assert_eq!(result[0]["name"], "Alice");
        assert_eq!(result[0]["age"], 30);
    }

    #[test]
    fn test_chunked_parsing() {
        let mut parser = CsvParser::new(b',');

        // Chunk 1: Header + partial first row
        let chunk1 = b"name,age,active\nAli";
        let res1 = parser.push_chunk(chunk1).unwrap();
        assert_eq!(res1.len(), 0);

        // Chunk 2: Finish first row + second row + partial third
        let chunk2 = b"ce,30,true\nBob,25,fal";
        let res2 = parser.push_chunk(chunk2).unwrap();
        assert_eq!(res2.len(), 1);
        assert_eq!(res2[0]["name"], "Alice");
        assert_eq!(res2[0]["age"], 30);
        assert_eq!(res2[0]["active"], true);

        // Chunk 3: Finish third row
        let chunk3 = b"se\n";
        let res3 = parser.push_chunk(chunk3).unwrap();
        assert_eq!(res3.len(), 1);
        assert_eq!(res3[0]["name"], "Bob");
        assert_eq!(res3[0]["age"], 25);
        assert_eq!(res3[0]["active"], false);
    }

    #[test]
    fn test_quoted_newlines() {
        let mut parser = CsvParser::new(b',');
        // "field1","field\n2"
        let chunk = b"col1,col2\n\"val1\",\"val\n2\"\n";
        let res = parser.push_chunk(chunk).unwrap();
        assert_eq!(res.len(), 1);
        assert_eq!(res[0]["col1"], "val1");
        assert_eq!(res[0]["col2"], "val\n2");
    }

    #[test]
    fn test_finish() {
        let mut parser = CsvParser::new(b',');
        parser.push_chunk(b"col1\nval1").unwrap();
        let res = parser.finish().unwrap();
        assert_eq!(res.len(), 1);
        assert_eq!(res[0]["col1"], "val1");
    }
}
