#[derive(Debug, PartialEq)]
pub enum Node<'a> {
    Text(&'a str),
    Variable(Vec<&'a str>),
    UnescapedVariable(Vec<&'a str>),
    Section(Vec<&'a str>, Vec<Node<'a>>, bool), // bool true = inverted ({{^}})
    Partial(&'a str),
}
