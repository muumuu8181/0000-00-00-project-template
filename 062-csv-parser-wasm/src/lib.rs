use csv::ReaderBuilder;
use csv_core::{ReadRecordResult, Reader as CoreReader, ReaderBuilder as CoreReaderBuilder};
use serde::Serialize;
use serde_json::{Map, Number, Value};
use std::io::Cursor;
use wasm_bindgen::prelude::*;

// --- CsvParser Implementation ---
#[wasm_bindgen]
pub struct CsvParser {
    delimiter: u8,
}

#[wasm_bindgen]
impl CsvParser {
    #[wasm_bindgen(constructor)]
    pub fn new(delimiter: String) -> Result<CsvParser, JsValue> {
        let bytes = delimiter.as_bytes();
        if bytes.len() != 1 {
            return Err(JsValue::from_str("Delimiter must be a single character"));
        }
        Ok(CsvParser {
            delimiter: bytes[0],
        })
    }

    pub fn parse(&self, data: &str, infer_types: bool) -> Result<JsValue, JsValue> {
        let result = self
            .parse_core(data, infer_types)
            .map_err(|e| JsValue::from_str(&e))?;
        let serializer = serde_wasm_bindgen::Serializer::new().serialize_maps_as_objects(true);
        result
            .serialize(&serializer)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    }
}

impl CsvParser {
    pub fn parse_core(&self, data: &str, infer_types: bool) -> Result<Vec<Value>, String> {
        let mut rdr = ReaderBuilder::new()
            .delimiter(self.delimiter)
            .from_reader(Cursor::new(data));

        let headers = rdr.headers().map_err(|e| e.to_string())?.clone();

        let mut result = Vec::new();

        for record in rdr.records() {
            let record = record.map_err(|e| e.to_string())?;
            let mut row = Map::new();

            for (i, field) in record.iter().enumerate() {
                let header = headers.get(i).unwrap_or_default();
                let val = if infer_types {
                    infer(field)
                } else {
                    Value::String(field.to_string())
                };
                row.insert(header.to_string(), val);
            }
            result.push(Value::Object(row));
        }
        Ok(result)
    }
}

fn infer(val: &str) -> Value {
    if let Ok(i) = val.parse::<i64>() {
        return Value::Number(Number::from(i));
    }
    if let Ok(f) = val.parse::<f64>() {
        if let Some(n) = Number::from_f64(f) {
            return Value::Number(n);
        }
    }
    if let Ok(b) = val.parse::<bool>() {
        return Value::Bool(b);
    }
    Value::String(val.to_string())
}

// --- StreamParser Implementation ---
#[wasm_bindgen]
pub struct StreamParser {
    reader: CoreReader,
    headers: Option<Vec<String>>,
    input_buffer: Vec<u8>,
    output_buffer: Vec<u8>,
    ends_buffer: Vec<usize>,
    output_pos: usize,
    ends_pos: usize,
}

#[wasm_bindgen]
impl StreamParser {
    #[wasm_bindgen(constructor)]
    pub fn new(delimiter: String) -> Result<StreamParser, JsValue> {
        let bytes = delimiter.as_bytes();
        if bytes.len() != 1 {
            return Err(JsValue::from_str("Delimiter must be a single character"));
        }
        let mut builder = CoreReaderBuilder::new();
        builder.delimiter(bytes[0]);
        Ok(StreamParser {
            reader: builder.build(),
            headers: None,
            input_buffer: Vec::new(),
            output_buffer: vec![0; 4096],
            ends_buffer: vec![0; 128],
            output_pos: 0,
            ends_pos: 0,
        })
    }

    pub fn feed(&mut self, chunk: &[u8]) -> Result<JsValue, JsValue> {
        let result = self.feed_core(chunk).map_err(|e| JsValue::from_str(&e))?;
        let serializer = serde_wasm_bindgen::Serializer::new().serialize_maps_as_objects(true);
        result
            .serialize(&serializer)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    }

    pub fn finish(&mut self) -> Result<JsValue, JsValue> {
        let result = self.finish_core().map_err(|e| JsValue::from_str(&e))?;
        let serializer = serde_wasm_bindgen::Serializer::new().serialize_maps_as_objects(true);
        result
            .serialize(&serializer)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    }
}

impl StreamParser {
    pub fn feed_core(&mut self, chunk: &[u8]) -> Result<Vec<Value>, String> {
        self.input_buffer.extend_from_slice(chunk);

        let mut results = Vec::new();

        loop {
            if self.input_buffer.is_empty() {
                break;
            }

            let (result, nread, nwrite, nends) = self.reader.read_record(
                &self.input_buffer,
                &mut self.output_buffer[self.output_pos..],
                &mut self.ends_buffer[self.ends_pos..],
            );

            // Consume input
            self.input_buffer.drain(0..nread);

            // Advance output pointers
            self.output_pos += nwrite;
            self.ends_pos += nends;

            match result {
                ReadRecordResult::Record => {
                    let mut fields = Vec::new();
                    let mut start = 0;
                    for &end in &self.ends_buffer[0..self.ends_pos] {
                        let field_bytes = &self.output_buffer[start..end];
                        let field = std::str::from_utf8(field_bytes).unwrap_or_default();
                        fields.push(field.to_string());
                        start = end;
                    }

                    if self.headers.is_none() {
                        self.headers = Some(fields);
                    } else {
                        let headers = self.headers.as_ref().unwrap();
                        let mut row = Map::new();
                        for (i, field) in fields.iter().enumerate() {
                            let header = headers.get(i).unwrap_or(&String::new()).clone();
                            row.insert(header, infer(field));
                        }
                        results.push(Value::Object(row));
                    }

                    self.output_pos = 0;
                    self.ends_pos = 0;
                }
                ReadRecordResult::InputEmpty => {
                    break;
                }
                ReadRecordResult::OutputFull => {
                    let new_len = self.output_buffer.len() * 2;
                    self.output_buffer.resize(new_len, 0);
                    continue;
                }
                ReadRecordResult::OutputEndsFull => {
                    let new_len = self.ends_buffer.len() * 2;
                    self.ends_buffer.resize(new_len, 0);
                    continue;
                }
                ReadRecordResult::End => {
                    break;
                }
            }
        }
        Ok(results)
    }

    pub fn finish_core(&mut self) -> Result<Vec<Value>, String> {
        // Feed a newline to ensure last record is flushed
        self.feed_core(b"\n")
    }
}

// --- Tests ---
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_basic_parse() {
        let parser = CsvParser::new(",".to_string()).unwrap();
        let data = "name,age\nAlice,30\nBob,25";
        let result = parser.parse_core(data, true).unwrap();

        assert_eq!(result.len(), 2);
        assert_eq!(result[0]["name"], "Alice");
        assert_eq!(result[0]["age"], 30);
    }

    #[test]
    fn test_infer_types() {
        let parser = CsvParser::new(",".to_string()).unwrap();
        let data = "val1,val2,val3\n123,45.67,true";
        let result = parser.parse_core(data, true).unwrap();

        assert_eq!(result[0]["val1"], 123);
        assert_eq!(result[0]["val2"], 45.67);
        assert_eq!(result[0]["val3"], true);
    }

    #[test]
    fn test_custom_delimiter() {
        let parser = CsvParser::new(";".to_string()).unwrap();
        let data = "a;b\n1;2";
        let result = parser.parse_core(data, true).unwrap();

        assert_eq!(result[0]["a"], 1);
        assert_eq!(result[0]["b"], 2);
    }

    #[test]
    fn test_stream_parser() {
        let mut parser = StreamParser::new(",".to_string()).unwrap();
        let data = "name,val\nA,1\nB,2";
        let chunks = data.as_bytes().chunks(4); // Split into small chunks

        let mut all_results = Vec::new();
        for chunk in chunks {
            let res = parser.feed_core(chunk).unwrap();
            all_results.extend(res);
        }
        let res = parser.finish_core().unwrap();
        all_results.extend(res);

        assert_eq!(all_results.len(), 2);
        assert_eq!(all_results[0]["name"], "A");
        assert_eq!(all_results[0]["val"], 1);
        assert_eq!(all_results[1]["name"], "B");
        assert_eq!(all_results[1]["val"], 2);
    }

    #[test]
    fn test_stream_partial_record() {
        let mut parser = StreamParser::new(",".to_string()).unwrap();
        // Send header
        let _ = parser.feed_core(b"name,val\n").unwrap();

        // Send partial
        let res1 = parser.feed_core(b"Ali").unwrap();
        assert!(res1.is_empty());

        // Send rest
        let res2 = parser.feed_core(b"ce,100\n").unwrap();
        assert_eq!(res2.len(), 1);
        assert_eq!(res2[0]["name"], "Alice");
        assert_eq!(res2[0]["val"], 100);
    }
}
