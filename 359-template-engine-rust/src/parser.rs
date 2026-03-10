use crate::ast::Node;
use nom::{
    branch::alt,
    bytes::complete::{tag, take_until, take_while1},
    character::complete::multispace0,
    combinator::{map, rest},
    multi::many0,
    sequence::delimited,
    IResult,
};

fn identifier(input: &str) -> IResult<&str, &str> {
    take_while1(|c: char| c.is_alphanumeric() || c == '_' || c == '.')(input)
}

fn parse_variable(input: &str) -> IResult<&str, Node> {
    map(
        delimited(
            tag("{{"),
            delimited(multispace0, identifier, multispace0),
            tag("}}"),
        ),
        |s: &str| Node::Variable(s.to_string()),
    )(input)
}

fn parse_partial(input: &str) -> IResult<&str, Node> {
    map(
        delimited(
            tag("{{>"),
            delimited(multispace0, identifier, multispace0),
            tag("}}"),
        ),
        |s: &str| Node::Partial(s.to_string()),
    )(input)
}

fn parse_section(input: &str) -> IResult<&str, Node> {
    let (input, key) = delimited(
        tag("{{#"),
        delimited(multispace0, identifier, multispace0),
        tag("}}"),
    )(input)?;

    let (input, children) = many0(parse_node)(input)?;

    let (input, _) = tag("{{/")(input)?;
    let (input, closing_key) = delimited(multispace0, identifier, multispace0)(input)?;
    let (input, _) = tag("}}")(input)?;

    if key != closing_key {
        return Err(nom::Err::Error(nom::error::Error::new(
            input,
            nom::error::ErrorKind::Verify,
        )));
    }

    Ok((
        input,
        Node::Section {
            key: key.to_string(),
            children,
        },
    ))
}

fn parse_inverted(input: &str) -> IResult<&str, Node> {
    let (input, key) = delimited(
        tag("{{^"),
        delimited(multispace0, identifier, multispace0),
        tag("}}"),
    )(input)?;

    let (input, children) = many0(parse_node)(input)?;

    let (input, _) = tag("{{/")(input)?;
    let (input, closing_key) = delimited(multispace0, identifier, multispace0)(input)?;
    let (input, _) = tag("}}")(input)?;

    if key != closing_key {
        return Err(nom::Err::Error(nom::error::Error::new(
            input,
            nom::error::ErrorKind::Verify,
        )));
    }

    Ok((
        input,
        Node::Inverted {
            key: key.to_string(),
            children,
        },
    ))
}

fn parse_text(input: &str) -> IResult<&str, Node> {
    if input.is_empty() {
        return Err(nom::Err::Error(nom::error::Error::new(
            input,
            nom::error::ErrorKind::Eof,
        )));
    }

    // Attempt to take until next tag start.
    // If not found, take the rest.
    let (input, text_val) = alt((take_until("{{"), rest))(input)?;

    if text_val.is_empty() {
        // If we found '{{' immediately, take_until returns empty.
        // This means we are at a tag (or section start/end).
        // But parse_node handles tags first.
        // If we are called, it means tags failed?
        // Wait, parse_node uses alt. If we are here, it's either text or error.
        return Err(nom::Err::Error(nom::error::Error::new(
            input,
            nom::error::ErrorKind::Verify,
        )));
    }

    Ok((input, Node::Text(text_val.to_string())))
}

fn parse_node(input: &str) -> IResult<&str, Node> {
    // Order matters.
    // Variable starts with {{ but not {{# or {{/ or {{^ or {{>
    // Section starts with {{#
    // Inverted starts with {{^
    // Partial starts with {{>
    // Text is anything else.

    // Also need to handle "end section" tag. It shouldn't be parsed as a Variable.
    // parse_variable checks for identifier. Identifier doesn't start with / or # or ^ or >.
    // But `{{/foo}}` matches `tag("{{")`? No, `parse_variable` expects `identifier`.
    // Identifier is alphanumeric. `/` is not alphanumeric.

    // However, if we encounter `{{/foo}}`, `parse_variable` will fail (good).
    // `parse_text` uses `take_until("{{")`. It will stop at `{{/foo}}`.
    // Then `parse_node` is called on `{{/foo}}`.
    // `parse_variable` fails. `parse_section` fails. `parse_inverted` fails. `parse_partial` fails.
    // `parse_text` takes until `{{`, returns empty, fails.

    // So `parse_node` will return Error.
    // `many0(parse_node)` will stop.
    // This allows the parent `parse_section` to consume the closing tag.

    alt((
        parse_section,
        parse_inverted,
        parse_partial,
        parse_variable,
        parse_text,
    ))(input)
}

pub fn parse_template(input: &str) -> Result<Vec<Node>, String> {
    match many0(parse_node)(input) {
        Ok((remainder, nodes)) => {
            if !remainder.is_empty() {
                // Should be empty if fully parsed.
                // If not empty, it might be a dangling {{/foo}} or something.
                return Err(format!("Unparsed remainder: {}", remainder));
            }
            Ok(nodes)
        }
        Err(e) => Err(format!("Parse error: {}", e)),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_variable() {
        let input = "{{ name }}";
        let (_, node) = parse_variable(input).unwrap();
        match node {
            Node::Variable(n) => assert_eq!(n, "name"),
            _ => panic!("Expected variable"),
        }
    }

    #[test]
    fn test_text() {
        let input = "Hello world";
        let (_, node) = parse_text(input).unwrap();
        match node {
            Node::Text(t) => assert_eq!(t, "Hello world"),
            _ => panic!("Expected text"),
        }
    }

    #[test]
    fn test_section() {
        let input = "{{# list }} item {{/ list }}";
        let (_, node) = parse_section(input).unwrap();
        match node {
            Node::Section { key, children } => {
                assert_eq!(key, "list");
                assert_eq!(children.len(), 1);
                match &children[0] {
                    Node::Text(t) => assert_eq!(t, " item "),
                    _ => panic!("Expected text child"),
                }
            }
            _ => panic!("Expected section"),
        }
    }

    #[test]
    fn test_full_template() {
        let input = "Hello {{name}}!";
        let nodes = parse_template(input).unwrap();
        assert_eq!(nodes.len(), 3);
        match &nodes[0] {
            Node::Text(t) => assert_eq!(t, "Hello "),
            _ => panic!(),
        }
        match &nodes[1] {
            Node::Variable(n) => assert_eq!(n, "name"),
            _ => panic!(),
        }
        match &nodes[2] {
            Node::Text(t) => assert_eq!(t, "!"),
            _ => panic!(),
        }
    }
}
