use crate::ast::Node;
use crate::error::TemplateError;
use serde_json::Value;
use std::collections::HashMap;

pub struct Renderer<'a> {
    context_stack: Vec<&'a Value>,
    partials: &'a HashMap<String, Vec<Node<'a>>>,
}

impl<'a> Renderer<'a> {
    pub fn new(root_context: &'a Value, partials: &'a HashMap<String, Vec<Node<'a>>>) -> Self {
        Self {
            context_stack: vec![root_context],
            partials,
        }
    }

    fn get_value(&self, path: &[&str]) -> Option<&'a Value> {
        let mut current = *self.context_stack.last()?;

        for part in path {
            for subpart in part.split('.') {
                if subpart == "this" || subpart == "." {
                    continue;
                }

                match current {
                    Value::Object(map) => {
                        if let Some(v) = map.get(subpart) {
                            current = v;
                        } else {
                            return None;
                        }
                    }
                    _ => return None,
                }
            }
        }
        Some(current)
    }

    pub fn render(&mut self, nodes: &[Node]) -> Result<String, TemplateError> {
        let mut output = String::new();
        for node in nodes {
            match node {
                Node::Text(text) => output.push_str(text),
                Node::Variable(path) => {
                    let val = self.get_value(path);
                    if let Some(v) = val {
                        if let Value::String(s) = v {
                            output.push_str(&html_escape(s));
                        } else {
                            output.push_str(&html_escape(&v.to_string()));
                        }
                    }
                }
                Node::UnescapedVariable(path) => {
                    let val = self.get_value(path);
                    if let Some(v) = val {
                        if let Value::String(s) = v {
                            output.push_str(s);
                        } else {
                            output.push_str(&v.to_string());
                        }
                    }
                }
                Node::Section(name, children, inverted) => {
                    let helper_name = name.first().copied().unwrap_or("");

                    match helper_name {
                        "if" => {
                            let arg = name.get(1).unwrap_or(&"");
                            let val = self.get_value(&[*arg]);
                            let is_truthy = is_truthy(val);
                            if is_truthy != *inverted {
                                output.push_str(&self.render(children)?);
                            }
                        }
                        "unless" => {
                            let arg = name.get(1).unwrap_or(&"");
                            let val = self.get_value(&[*arg]);
                            let is_truthy = is_truthy(val);
                            if is_truthy == *inverted {
                                output.push_str(&self.render(children)?);
                            }
                        }
                        "each" => {
                            let arg = name.get(1).unwrap_or(&"");
                            let val = self.get_value(&[*arg]);
                            if let Some(Value::Array(items)) = val {
                                if items.is_empty() == *inverted {
                                    for item in items {
                                        self.context_stack.push(item);
                                        let res = self.render(children);
                                        self.context_stack.pop();
                                        output.push_str(&res?);
                                    }
                                } else if *inverted {
                                    output.push_str(&self.render(children)?);
                                }
                            } else if *inverted {
                                output.push_str(&self.render(children)?);
                            }
                        }
                        "with" => {
                            let arg = name.get(1).unwrap_or(&"");
                            let val = self.get_value(&[*arg]);
                            if let Some(v) = val {
                                if !v.is_null() {
                                    self.context_stack.push(v);
                                    let res = self.render(children);
                                    self.context_stack.pop();
                                    output.push_str(&res?);
                                } else if *inverted {
                                    output.push_str(&self.render(children)?);
                                }
                            } else if *inverted {
                                output.push_str(&self.render(children)?);
                            }
                        }
                        _ => {
                            let val = self.get_value(name);
                            if let Some(v) = val {
                                match v {
                                    Value::Array(arr) => {
                                        if arr.is_empty() == *inverted {
                                            for item in arr {
                                                self.context_stack.push(item);
                                                let res = self.render(children);
                                                self.context_stack.pop();
                                                output.push_str(&res?);
                                            }
                                        } else if *inverted {
                                            output.push_str(&self.render(children)?);
                                        }
                                    }
                                    Value::Bool(b) => {
                                        if *b != *inverted {
                                            output.push_str(&self.render(children)?);
                                        }
                                    }
                                    Value::Null => {
                                        if *inverted {
                                            output.push_str(&self.render(children)?);
                                        }
                                    }
                                    _ => {
                                        if !*inverted {
                                            self.context_stack.push(v);
                                            let res = self.render(children);
                                            self.context_stack.pop();
                                            output.push_str(&res?);
                                        }
                                    }
                                }
                            } else if *inverted {
                                output.push_str(&self.render(children)?);
                            }
                        }
                    }
                }
                Node::Partial(name) => {
                    if let Some(partial_nodes) = self.partials.get(*name) {
                        output.push_str(&self.render(partial_nodes)?);
                    } else {
                        return Err(TemplateError::RenderError(format!(
                            "Partial not found: {}",
                            name
                        )));
                    }
                }
            }
        }
        Ok(output)
    }
}

fn html_escape(s: &str) -> String {
    s.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace("\"", "&quot;")
        .replace("'", "&#x27;")
}

fn is_truthy(val: Option<&Value>) -> bool {
    match val {
        Some(Value::Null) => false,
        Some(Value::Bool(b)) => *b,
        Some(Value::Array(a)) => !a.is_empty(),
        Some(Value::String(s)) => !s.is_empty(),
        Some(Value::Number(n)) => n.as_f64().map(|f| f != 0.0).unwrap_or(false),
        Some(Value::Object(_)) => true,
        None => false,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn test_render_variable() {
        let nodes = vec![Node::Text("Hello "), Node::Variable(vec!["name"])];
        let data = json!({"name": "World"});
        let partials = HashMap::new();
        let mut renderer = Renderer::new(&data, &partials);
        let output = renderer.render(&nodes).unwrap();
        assert_eq!(output, "Hello World");
    }

    #[test]
    fn test_render_nested_variable() {
        let nodes = vec![Node::Variable(vec!["user.name"])];
        let data = json!({"user": {"name": "Alice"}});
        let partials = HashMap::new();
        let mut renderer = Renderer::new(&data, &partials);
        let output = renderer.render(&nodes).unwrap();
        assert_eq!(output, "Alice");
    }

    #[test]
    fn test_render_if() {
        let nodes = vec![Node::Section(
            vec!["if", "is_admin"],
            vec![Node::Text("Admin")],
            false,
        )];
        let data = json!({"is_admin": true});
        let partials = HashMap::new();
        let mut renderer = Renderer::new(&data, &partials);
        let output = renderer.render(&nodes).unwrap();
        assert_eq!(output, "Admin");

        let data = json!({"is_admin": false});
        let mut renderer = Renderer::new(&data, &partials);
        let output = renderer.render(&nodes).unwrap();
        assert_eq!(output, "");
    }

    #[test]
    fn test_render_each() {
        let nodes = vec![Node::Section(
            vec!["each", "items"],
            vec![Node::Variable(vec!["this"]), Node::Text(" ")],
            false,
        )];
        let data = json!({"items": ["a", "b"]});
        let partials = HashMap::new();
        let mut renderer = Renderer::new(&data, &partials);
        let output = renderer.render(&nodes).unwrap();
        assert_eq!(output, "a b ");
    }
}
