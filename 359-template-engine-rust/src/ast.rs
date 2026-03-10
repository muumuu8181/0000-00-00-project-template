#[derive(Debug, Clone, PartialEq)]
pub enum Node {
    Text(String),
    Variable(String),
    Section { key: String, children: Vec<Node> },
    Inverted { key: String, children: Vec<Node> },
    Partial(String),
}
