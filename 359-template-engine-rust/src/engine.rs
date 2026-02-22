use crate::ast::Node;
use crate::data::{Context, Value};
use crate::parser::parse_template;
use std::collections::HashMap;

#[derive(Debug, Clone)]
pub struct Template {
    nodes: Vec<Node>,
    partials: HashMap<String, Template>,
}

impl Default for Template {
    fn default() -> Self {
        Self::new()
    }
}

impl Template {
    pub fn new() -> Self {
        Template {
            nodes: Vec::new(),
            partials: HashMap::new(),
        }
    }

    pub fn compile(source: &str) -> Result<Self, String> {
        let nodes = parse_template(source)?;
        Ok(Template {
            nodes,
            partials: HashMap::new(),
        })
    }

    pub fn register_partial(&mut self, name: &str, template: Template) {
        self.partials.insert(name.to_string(), template);
    }

    pub fn render(&self, data: &Value) -> Result<String, String> {
        let mut context = Context::new(data);
        self.render_nodes(&self.nodes, &mut context)
    }

    fn render_nodes(&self, nodes: &[Node], context: &mut Context) -> Result<String, String> {
        let mut output = String::new();
        for node in nodes {
            match node {
                Node::Text(s) => output.push_str(s),
                Node::Variable(key) => {
                    if let Some(val) = context.get(key) {
                        match val {
                            Value::String(s) => output.push_str(s),
                            Value::Boolean(b) => output.push_str(&b.to_string()),
                            Value::Lambda(f) => {
                                // Variable lambda: render with empty string or similar
                                output.push_str(&(f)("".to_string()));
                            }
                            // For debugging/robustness, ignore others or print logic
                            _ => {}
                        }
                    }
                }
                Node::Section { key, children } => {
                    if let Some(val) = context.get(key) {
                        match val {
                            Value::Boolean(true) => {
                                output.push_str(&self.render_nodes(children, context)?);
                            }
                            Value::Boolean(false) => { /* skip */ }
                            Value::Array(arr) => {
                                for item in arr {
                                    context.push(item);
                                    output.push_str(&self.render_nodes(children, context)?);
                                    context.pop();
                                }
                            }
                            Value::Map(_) => {
                                context.push(val);
                                output.push_str(&self.render_nodes(children, context)?);
                                context.pop();
                            }
                            Value::Lambda(f) => {
                                // Render children first, then pass to lambda
                                let inner = self.render_nodes(children, context)?;
                                output.push_str(&(f)(inner));
                            }
                            _ => {
                                // Treat as truthy context if it exists and not false/empty?
                                // Mustache spec: if the value is not false, and not a list, it is used as the context.
                                context.push(val);
                                output.push_str(&self.render_nodes(children, context)?);
                                context.pop();
                            }
                        }
                    }
                }
                Node::Inverted { key, children } => {
                    let val = context.get(key);
                    let falsy = match val {
                        None => true,
                        Some(Value::Boolean(false)) => true,
                        Some(Value::Array(arr)) if arr.is_empty() => true,
                        _ => false,
                    };
                    if falsy {
                        output.push_str(&self.render_nodes(children, context)?);
                    }
                }
                Node::Partial(name) => {
                    if let Some(partial) = self.partials.get(name) {
                        output.push_str(&self.render_nodes(&partial.nodes, context)?);
                    }
                }
            }
        }
        Ok(output)
    }
}
