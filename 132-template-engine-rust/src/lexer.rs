use logos::Logos;

#[derive(Debug, PartialEq, Clone)]
pub enum Token<'a> {
    Text(&'a str),
    Open,           // {{
    OpenUnescaped,  // {{{
    OpenBlock,      // {{#
    CloseBlock,     // {{/
    InvertBlock,    // {{^
    OpenPartial,    // {{>
    Close,          // }}
    CloseUnescaped, // }}}
    Identifier(&'a str),
}

#[derive(Logos, Debug, PartialEq)]
enum OuterToken {
    #[token("{{")]
    Open,

    #[token("{{{")]
    OpenUnescaped,

    #[token("{{#")]
    OpenBlock,

    #[token("{{/")]
    CloseBlock,

    #[token("{{^")]
    InvertBlock,

    #[token("{{>")]
    OpenPartial,

    #[regex(r"[^{]+")]
    Text,

    #[token("{")]
    Brace,
}

#[derive(Logos, Debug, PartialEq)]
enum InnerToken {
    #[token("}}")]
    Close,

    #[token("}}}")]
    CloseUnescaped,

    #[regex(r"[a-zA-Z0-9_./]+")]
    Identifier,

    #[regex(r"\s+", logos::skip)]
    Whitespace,
}

pub struct Lexer<'a> {
    source: &'a str,
    index: usize,
    in_tag: bool,
}

impl<'a> Lexer<'a> {
    pub fn new(source: &'a str) -> Self {
        Self {
            source,
            index: 0,
            in_tag: false,
        }
    }
}

impl<'a> Iterator for Lexer<'a> {
    type Item = Result<Token<'a>, String>;

    fn next(&mut self) -> Option<Self::Item> {
        if self.index >= self.source.len() {
            return None;
        }

        let slice = &self.source[self.index..];

        if !self.in_tag {
            let mut lexer = OuterToken::lexer(slice);

            match lexer.next() {
                Some(Ok(token)) => {
                    let span = lexer.span();
                    self.index += span.end;

                    match token {
                        OuterToken::Open => {
                            self.in_tag = true;
                            Some(Ok(Token::Open))
                        }
                        OuterToken::OpenUnescaped => {
                            self.in_tag = true;
                            Some(Ok(Token::OpenUnescaped))
                        }
                        OuterToken::OpenBlock => {
                            self.in_tag = true;
                            Some(Ok(Token::OpenBlock))
                        }
                        OuterToken::CloseBlock => {
                            self.in_tag = true;
                            Some(Ok(Token::CloseBlock))
                        }
                        OuterToken::InvertBlock => {
                            self.in_tag = true;
                            Some(Ok(Token::InvertBlock))
                        }
                        OuterToken::OpenPartial => {
                            self.in_tag = true;
                            Some(Ok(Token::OpenPartial))
                        }
                        OuterToken::Text => Some(Ok(Token::Text(lexer.slice()))),
                        OuterToken::Brace => Some(Ok(Token::Text("{"))),
                    }
                }
                Some(Err(_)) => {
                    let char_len = slice.chars().next().map_or(0, |c| c.len_utf8());
                    if char_len == 0 {
                        return None;
                    }

                    self.index += char_len;
                    Some(Ok(Token::Text(&slice[..char_len])))
                }
                None => None, // EOF
            }
        } else {
            let mut lexer = InnerToken::lexer(slice);

            match lexer.next() {
                Some(Ok(token)) => {
                    let span = lexer.span();
                    self.index += span.end; // This accounts for skipped whitespace because span.end is absolute offset in slice

                    match token {
                        InnerToken::Close => {
                            self.in_tag = false;
                            Some(Ok(Token::Close))
                        }
                        InnerToken::CloseUnescaped => {
                            self.in_tag = false;
                            Some(Ok(Token::CloseUnescaped))
                        }
                        InnerToken::Identifier => Some(Ok(Token::Identifier(lexer.slice()))),
                        InnerToken::Whitespace => {
                            // This should be unreachable if logos::skip is working
                            self.next()
                        }
                    }
                }
                Some(Err(_)) => {
                    let char_len = slice.chars().next().map_or(0, |c| c.len_utf8());
                    if char_len == 0 {
                        return None;
                    }

                    self.index += char_len;
                    Some(Err(format!(
                        "Unexpected character inside tag: {}",
                        &slice[..char_len]
                    )))
                }
                None => None,
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_lexer_simple() {
        let source = "Hello {{name}}!";
        let tokens: Vec<_> = Lexer::new(source).collect();
        assert_eq!(
            tokens,
            vec![
                Ok(Token::Text("Hello ")),
                Ok(Token::Open),
                Ok(Token::Identifier("name")),
                Ok(Token::Close),
                Ok(Token::Text("!"))
            ]
        );
    }

    #[test]
    fn test_lexer_complex() {
        let source = "<h1>{{#if true}}Yes{{/if}}</h1>";
        let tokens: Vec<_> = Lexer::new(source).collect();
        assert_eq!(
            tokens,
            vec![
                Ok(Token::Text("<h1>")),
                Ok(Token::OpenBlock),
                Ok(Token::Identifier("if")),
                Ok(Token::Identifier("true")),
                Ok(Token::Close),
                Ok(Token::Text("Yes")),
                Ok(Token::CloseBlock),
                Ok(Token::Identifier("if")),
                Ok(Token::Close),
                Ok(Token::Text("</h1>"))
            ]
        );
    }
}
