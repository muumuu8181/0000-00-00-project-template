use crate::ast::Node;
use crate::error::TemplateError;
use crate::parser::Parser;
use crate::renderer::Renderer;
use serde_json::Value;
use std::collections::HashMap;

pub mod ast;
pub mod error;
pub mod lexer;
pub mod parser;
pub mod renderer;

pub struct TemplateEngine<'a> {
    partials: HashMap<String, Vec<Node<'a>>>,
}

impl<'a> Default for TemplateEngine<'a> {
    fn default() -> Self {
        Self::new()
    }
}

impl<'a> TemplateEngine<'a> {
    pub fn new() -> Self {
        Self {
            partials: HashMap::new(),
        }
    }

    pub fn register_partial(
        &mut self,
        name: impl Into<String>,
        source: &'a str,
    ) -> Result<(), TemplateError> {
        let mut parser = Parser::new(source);
        let nodes = parser.parse()?;
        self.partials.insert(name.into(), nodes);
        Ok(())
    }

    // Helper registration is omitted for simplicity in this zero-copy implementation.
    // Custom helpers would require a more complex architecture to handle lifetimes and closures.

    pub fn render(&self, source: &'a str, data: &Value) -> Result<String, TemplateError> {
        let mut parser = Parser::new(source);
        let nodes = parser.parse()?;
        let mut renderer = Renderer::new(data, &self.partials);
        renderer.render(&nodes)
    }

    pub fn render_template(&self, name: &str, data: &Value) -> Result<String, TemplateError> {
        if let Some(nodes) = self.partials.get(name) {
            let mut renderer = Renderer::new(data, &self.partials);
            renderer.render(nodes)
        } else {
            Err(TemplateError::RenderError(format!(
                "Template not found: {}",
                name
            )))
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn test_engine_basic() {
        let engine = TemplateEngine::new();
        let output = engine
            .render("Hello {{name}}", &json!({"name": "World"}))
            .unwrap();
        assert_eq!(output, "Hello World");
    }

    #[test]
    fn test_engine_partial() {
        let mut engine = TemplateEngine::new();
        engine
            .register_partial("header", "<h1>{{title}}</h1>")
            .unwrap();

        let output = engine
            .render("{{> header}}", &json!({"title": "Home"}))
            .unwrap();
        assert_eq!(output, "<h1>Home</h1>");
    }
}
