use crate::models::{LogEntry};
use crate::parsers::common::*;
use nom::{
    bytes::complete::tag,
    character::complete::{alpha1, char, digit1},
    sequence::{delimited, separated_pair},
    IResult,
};
use std::collections::HashMap;
use serde_json::Value;

// Matcher logic for runtime parser construction
type ParserFn = Box<dyn Fn(&str) -> IResult<&str, String> + Send + Sync>;

pub enum Matcher {
    Literal(String),
    Field(String, ParserFn), // name, parser
}

pub struct CustomLogParser {
    matchers: Vec<Matcher>,
}

impl CustomLogParser {
    pub fn new(pattern: &str) -> Result<Self, String> {
        let matchers = parse_pattern_string(pattern)
            .map_err(|e| format!("Invalid pattern: {}", e))?;
        Ok(Self { matchers })
    }

    pub fn parse(&self, input: &str) -> Result<LogEntry, String> {
        let mut current_input = input;
        let mut fields = HashMap::new();
        let mut message = String::new();

        for matcher in &self.matchers {
            match matcher {
                Matcher::Literal(s) => {
                    // Explicitly hint the error type for tag
                    let res: IResult<&str, &str, nom::error::Error<&str>> = tag(s.as_str())(current_input);
                    match res {
                        Ok((next, _)) => current_input = next,
                        Err(e) => return Err(format!("Failed to match literal '{}': {}", s, e)),
                    }
                }
                Matcher::Field(name, parser) => {
                    let (next_input, value) = parser(current_input)
                        .map_err(|e| format!("Failed to match field '{}': {}", name, e))?;
                    fields.insert(name.clone(), Value::String(value.clone()));
                    if name == "message" {
                        message = value;
                    }
                    current_input = next_input;
                }
            }
        }

        let mut entry = LogEntry::new(message);
        if let Some(Value::String(ts)) = fields.get("timestamp") {
            entry.timestamp = Some(ts.clone());
        }

        // Move fields to entry
        for (k, v) in fields {
            entry.fields.insert(k, v);
        }

        Ok(entry)
    }
}

// Parse the pattern string itself: e.g. "%{IP:ip} - - [%{BRACKET:ts}]"
// This returns a list of Matchers.
fn parse_pattern_string(input: &str) -> Result<Vec<Matcher>, String> {
    let mut matchers = Vec::new();
    let mut cursor = input;

    while !cursor.is_empty() {
        if let Ok((rem, (type_str, name))) = parse_token(cursor) {
            let parser: ParserFn = match type_str {
                "IP" => Box::new(|i| parse_ipv4(i).map(|(r, v)| (r, v.to_string()))),
                "WORD" => Box::new(|i| parse_word(i).map(|(r, v)| (r, v.to_string()))),
                "INT" => Box::new(|i| parse_digits(i).map(|(r, v)| (r, v.to_string()))),
                "QUOTED" => Box::new(|i| parse_quoted_string(i).map(|(r, v)| (r, v.to_string()))),
                "BRACKET" => Box::new(|i| parse_bracketed_string(i).map(|(r, v)| (r, v.to_string()))),
                "REST" => Box::new(|i| nom::combinator::rest(i).map(|(r, v)| (r, v.to_string()))),
                _ => return Err(format!("Unknown type: {}", type_str)),
            };
            matchers.push(Matcher::Field(name.to_string(), parser));
            cursor = rem;
        } else if let Ok((rem, lit)) = parse_literal(cursor) {
             matchers.push(Matcher::Literal(lit.to_string()));
             cursor = rem;
        } else {
            return Err("Failed to parse pattern".to_string());
        }
    }

    Ok(matchers)
}

fn parse_token(input: &str) -> IResult<&str, (&str, &str)> {
    // %{TYPE:name}
    delimited(
        tag("%{"),
        separated_pair(alpha1, char(':'), alpha1), // TYPE:name
        char('}')
    )(input)
}

fn parse_literal(input: &str) -> IResult<&str, &str> {
    // Take until %
    if input.starts_with("%{") {
        // Should have been handled by parse_token
         return Err(nom::Err::Error(nom::error::Error::new(input, nom::error::ErrorKind::Tag)));
    }
    if input.is_empty() {
         return Err(nom::Err::Error(nom::error::Error::new(input, nom::error::ErrorKind::Eof)));
    }

    // Take until next %{ or end
    let (input, lit) = take_until_token_or_end(input)?;
    Ok((input, lit))
}

fn take_until_token_or_end(input: &str) -> IResult<&str, &str> {
    // If input contains %{, take until that. Else take all.
    if let Some(pos) = input.find("%{") {
        if pos == 0 {
             return Err(nom::Err::Error(nom::error::Error::new(input, nom::error::ErrorKind::Tag)));
        }
        return Ok((&input[pos..], &input[..pos]));
    }
    Ok(("", input))
}

fn parse_digits(input: &str) -> IResult<&str, &str> {
    digit1(input)
}
