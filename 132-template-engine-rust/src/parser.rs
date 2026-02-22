use crate::ast::Node;
use crate::error::TemplateError;
use crate::lexer::{Lexer, Token};

pub struct Parser<'a> {
    lexer: Lexer<'a>,
    current_token: Option<Result<Token<'a>, String>>,
}

impl<'a> Parser<'a> {
    pub fn new(source: &'a str) -> Self {
        let mut lexer = Lexer::new(source);
        let current_token = lexer.next();
        Self {
            lexer,
            current_token,
        }
    }

    fn advance(&mut self) {
        self.current_token = self.lexer.next();
    }

    fn expect_token(&mut self, expected: Token<'a>) -> Result<(), TemplateError> {
        match &self.current_token {
            Some(Ok(token)) if *token == expected => {
                self.advance();
                Ok(())
            }
            Some(Ok(token)) => Err(TemplateError::ParserError(format!(
                "Expected {:?}, found {:?}",
                expected, token
            ))),
            Some(Err(msg)) => Err(TemplateError::LexerError(msg.clone())),
            None => Err(TemplateError::ParserError(format!(
                "Expected {:?}, found EOF",
                expected
            ))),
        }
    }

    fn parse_identifiers(&mut self) -> Result<Vec<&'a str>, TemplateError> {
        let mut parts = Vec::new();
        loop {
            match &self.current_token {
                Some(Ok(Token::Identifier(id))) => {
                    parts.push(*id);
                    self.advance();
                }
                Some(Ok(Token::Close))
                | Some(Ok(Token::CloseBlock))
                | Some(Ok(Token::CloseUnescaped)) => {
                    break;
                }
                Some(Err(msg)) => return Err(TemplateError::LexerError(msg.clone())),
                None => {
                    return Err(TemplateError::ParserError(
                        "Unexpected EOF inside tag".into(),
                    ))
                }
                _ => {
                    // unexpected token inside tag
                    return Err(TemplateError::ParserError(format!(
                        "Unexpected token inside tag: {:?}",
                        self.current_token
                    )));
                }
            }
        }
        if parts.is_empty() {
            // Is empty tag valid? {{}} usually empty. But minimal engine might assume at least one identifier?
            // Actually {{}} is often invalid.
            // But we return empty vec and let caller decide.
        }
        Ok(parts)
    }

    pub fn parse(&mut self) -> Result<Vec<Node<'a>>, TemplateError> {
        self.parse_nodes(false)
    }

    fn parse_nodes(&mut self, nested: bool) -> Result<Vec<Node<'a>>, TemplateError> {
        let mut nodes = Vec::new();

        loop {
            match &self.current_token {
                None => {
                    if nested {
                        return Err(TemplateError::ParserError("Unclosed block".into()));
                    } else {
                        return Ok(nodes);
                    }
                }
                Some(Ok(Token::CloseBlock)) => {
                    if nested {
                        return Ok(nodes);
                    } else {
                        return Err(TemplateError::ParserError("Unexpected close block".into()));
                    }
                }
                Some(Ok(Token::Text(text))) => {
                    nodes.push(Node::Text(text));
                    self.advance();
                }
                Some(Ok(Token::Open)) => {
                    self.advance();
                    let ids = self.parse_identifiers()?;
                    self.expect_token(Token::Close)?;
                    nodes.push(Node::Variable(ids));
                }
                Some(Ok(Token::OpenUnescaped)) => {
                    self.advance();
                    let ids = self.parse_identifiers()?;
                    self.expect_token(Token::CloseUnescaped)?;
                    nodes.push(Node::UnescapedVariable(ids));
                }
                Some(Ok(Token::OpenPartial)) => {
                    self.advance();
                    let ids = self.parse_identifiers()?;
                    self.expect_token(Token::Close)?;
                    if let Some(name) = ids.first() {
                        nodes.push(Node::Partial(name));
                    } else {
                        return Err(TemplateError::ParserError(
                            "Partial must have a name".into(),
                        ));
                    }
                }
                Some(Ok(Token::OpenBlock)) => {
                    self.advance();
                    let ids = self.parse_identifiers()?;
                    self.expect_token(Token::Close)?;

                    let children = self.parse_nodes(true)?;

                    // consume CloseBlock
                    match &self.current_token {
                        Some(Ok(Token::CloseBlock)) => self.advance(),
                        _ => return Err(TemplateError::ParserError("Expected CloseBlock".into())),
                    }

                    // Verify closing name matches?
                    // Handlebars: {{#if}} ... {{/if}}.
                    // Identifier inside close block.
                    let closing_ids = self.parse_identifiers()?;
                    self.expect_token(Token::Close)?;

                    if !ids.is_empty() && !closing_ids.is_empty() && ids[0] != closing_ids[0] {
                        return Err(TemplateError::ParserError(format!(
                            "Block mismatch: opened with {}, closed with {}",
                            ids[0], closing_ids[0]
                        )));
                    }

                    nodes.push(Node::Section(ids, children, false));
                }
                Some(Ok(Token::InvertBlock)) => {
                    self.advance();
                    let ids = self.parse_identifiers()?;
                    self.expect_token(Token::Close)?;

                    let children = self.parse_nodes(true)?;

                    match &self.current_token {
                        Some(Ok(Token::CloseBlock)) => self.advance(),
                        _ => return Err(TemplateError::ParserError("Expected CloseBlock".into())),
                    }

                    let closing_ids = self.parse_identifiers()?;
                    self.expect_token(Token::Close)?;

                    if !ids.is_empty() && !closing_ids.is_empty() && ids[0] != closing_ids[0] {
                        return Err(TemplateError::ParserError(format!(
                            "Block mismatch: opened with {}, closed with {}",
                            ids[0], closing_ids[0]
                        )));
                    }

                    nodes.push(Node::Section(ids, children, true));
                }
                Some(Err(msg)) => return Err(TemplateError::LexerError(msg.clone())),
                Some(Ok(token)) => {
                    // Unexpected token
                    return Err(TemplateError::ParserError(format!(
                        "Unexpected token: {:?}",
                        token
                    )));
                }
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_parse_text() {
        let source = "Hello World";
        let mut parser = Parser::new(source);
        let nodes = parser.parse().unwrap();
        assert_eq!(nodes, vec![Node::Text("Hello World")]);
    }

    #[test]
    fn test_parse_variable() {
        let source = "{{name}}";
        let mut parser = Parser::new(source);
        let nodes = parser.parse().unwrap();
        assert_eq!(nodes, vec![Node::Variable(vec!["name"])]);
    }

    #[test]
    fn test_parse_block() {
        let source = "{{#if true}}Yes{{/if}}";
        let mut parser = Parser::new(source);
        let nodes = parser.parse().unwrap();
        assert_eq!(
            nodes,
            vec![Node::Section(
                vec!["if", "true"],
                vec![Node::Text("Yes")],
                false
            )]
        );
    }

    #[test]
    fn test_parse_nested() {
        let source = "{{#a}}{{#b}}c{{/b}}{{/a}}";
        let mut parser = Parser::new(source);
        let nodes = parser.parse().unwrap();
        match &nodes[0] {
            Node::Section(name, children, _) => {
                assert_eq!(name, &vec!["a"]);
                match &children[0] {
                    Node::Section(name_b, children_b, _) => {
                        assert_eq!(name_b, &vec!["b"]);
                        assert_eq!(children_b[0], Node::Text("c"));
                    }
                    _ => panic!("Expected section b"),
                }
            }
            _ => panic!("Expected section a"),
        }
    }
}
