use std::collections::HashMap;
use std::fmt;
use std::sync::Arc;

#[derive(Clone)]
pub enum Value {
    String(String),
    Boolean(bool),
    Array(Vec<Value>),
    Map(HashMap<String, Value>),
    Lambda(Arc<dyn Fn(String) -> String + Send + Sync>),
}

impl fmt::Debug for Value {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Value::String(s) => write!(f, "String({:?})", s),
            Value::Boolean(b) => write!(f, "Boolean({:?})", b),
            Value::Array(a) => write!(f, "Array({:?})", a),
            Value::Map(m) => write!(f, "Map({:?})", m),
            Value::Lambda(_) => write!(f, "Lambda(...)"),
        }
    }
}

impl PartialEq for Value {
    fn eq(&self, other: &Self) -> bool {
        match (self, other) {
            (Value::String(a), Value::String(b)) => a == b,
            (Value::Boolean(a), Value::Boolean(b)) => a == b,
            (Value::Array(a), Value::Array(b)) => a == b,
            (Value::Map(a), Value::Map(b)) => a == b,
            _ => false,
        }
    }
}

impl From<&str> for Value {
    fn from(s: &str) -> Self {
        Value::String(s.to_string())
    }
}

impl From<String> for Value {
    fn from(s: String) -> Self {
        Value::String(s)
    }
}

impl From<bool> for Value {
    fn from(b: bool) -> Self {
        Value::Boolean(b)
    }
}

impl From<Vec<Value>> for Value {
    fn from(v: Vec<Value>) -> Self {
        Value::Array(v)
    }
}

impl From<HashMap<String, Value>> for Value {
    fn from(m: HashMap<String, Value>) -> Self {
        Value::Map(m)
    }
}

pub struct Context<'a> {
    stack: Vec<&'a Value>,
}

impl<'a> Context<'a> {
    pub fn new(root: &'a Value) -> Self {
        Context { stack: vec![root] }
    }

    pub fn push(&mut self, scope: &'a Value) {
        self.stack.push(scope);
    }

    pub fn pop(&mut self) {
        self.stack.pop();
    }

    pub fn get(&self, key: &str) -> Option<&'a Value> {
        if key == "." {
            return self.stack.last().copied();
        }

        // Look up in stack from top to bottom
        for scope in self.stack.iter().rev() {
            if let Value::Map(m) = scope {
                if let Some(val) = m.get(key) {
                    return Some(val);
                }
            }
        }
        None
    }
}
