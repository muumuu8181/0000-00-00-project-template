use core::fmt;

#[derive(Debug, PartialEq)]
pub enum MerkleError {
    EmptyTree,
    IndexOutOfBounds,
    InvalidProof,
    HashMismatch,
}

impl fmt::Display for MerkleError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            MerkleError::EmptyTree => write!(f, "Tree cannot be empty"),
            MerkleError::IndexOutOfBounds => write!(f, "Index out of bounds"),
            MerkleError::InvalidProof => write!(f, "Invalid proof"),
            MerkleError::HashMismatch => write!(f, "Hash mismatch"),
        }
    }
}
