use nom::{
    branch::alt,
    bytes::complete::{is_not, take_while, tag},
    character::complete::{char, digit1, space0},
    combinator::{map_res, recognize},
    sequence::{delimited, tuple},
    IResult,
};
use std::str::FromStr;

pub fn parse_u32(input: &str) -> IResult<&str, u32> {
    map_res(digit1, FromStr::from_str)(input)
}

pub fn parse_i64(input: &str) -> IResult<&str, i64> {
     map_res(
        recognize(tuple((
            alt((tag("-"), tag("+"), tag(""))),
            digit1
        ))),
        FromStr::from_str
    )(input)
}

pub fn parse_quoted_string(input: &str) -> IResult<&str, &str> {
    delimited(char('"'), is_not("\""), char('"'))(input)
}

pub fn parse_bracketed_string(input: &str) -> IResult<&str, &str> {
    delimited(char('['), is_not("]"), char(']'))(input)
}

// Simple IPv4 parser structure check
pub fn parse_ipv4(input: &str) -> IResult<&str, &str> {
    recognize(tuple((
        digit1, char('.'),
        digit1, char('.'),
        digit1, char('.'),
        digit1
    )))(input)
}

// Consume spaces
pub fn spacer(input: &str) -> IResult<&str, &str> {
    space0(input)
}

// Parse until space
pub fn parse_word(input: &str) -> IResult<&str, &str> {
    take_while(|c: char| !c.is_whitespace())(input)
}
