#![no_std]

extern crate alloc;

pub mod error;

use alloc::vec::Vec;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use error::MerkleError;

/// A Merkle Tree implementation using SHA-256.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MerkleTree {
    /// The original leaves of the tree.
    pub leaves: Vec<Vec<u8>>,
    /// The tree levels. level[0] is the leaves (hashed), level[last] is the root.
    pub levels: Vec<Vec<Vec<u8>>>,
}

/// A Merkle Inclusion Proof.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MerkleProof {
    /// The sibling hashes needed to recompute the root.
    pub siblings: Vec<Vec<u8>>,
    /// The index of the leaf in the original list.
    pub index: usize,
    /// The root hash this proof is valid for.
    pub root: Vec<u8>,
}

impl MerkleTree {
    /// Creates a new Merkle Tree from a list of leaves.
    ///
    /// Leaves are hashed with a `0x00` prefix.
    /// Internal nodes are hashed with a `0x01` prefix.
    pub fn new(leaves: &[Vec<u8>]) -> Result<Self, MerkleError> {
        if leaves.is_empty() {
            return Err(MerkleError::EmptyTree);
        }

        let mut levels = Vec::new();
        let mut current_level: Vec<Vec<u8>> = leaves
            .iter()
            .map(|leaf| Self::hash_leaf(leaf))
            .collect();

        levels.push(current_level.clone());

        while current_level.len() > 1 {
            let mut next_level = Vec::new();
            for chunk in current_level.chunks(2) {
                let left = &chunk[0];
                let right = if chunk.len() > 1 {
                    &chunk[1]
                } else {
                    left // Duplicate last node if odd
                };
                next_level.push(Self::hash_node(left, right));
            }
            levels.push(next_level.clone());
            current_level = next_level;
        }

        Ok(MerkleTree {
            leaves: leaves.to_vec(),
            levels,
        })
    }

    /// Returns the root hash of the Merkle Tree.
    pub fn root(&self) -> Option<Vec<u8>> {
        self.levels.last().and_then(|level| level.first().cloned())
    }

    /// Generates a Merkle Proof for the leaf at the given index.
    pub fn prove(&self, index: usize) -> Result<MerkleProof, MerkleError> {
        if index >= self.leaves.len() {
            return Err(MerkleError::IndexOutOfBounds);
        }

        let mut siblings = Vec::new();
        let mut current_index = index;

        // Iterate through levels except the last one (root)
        for level in self.levels.iter().take(self.levels.len() - 1) {
            let sibling_index = if current_index % 2 == 0 {
                current_index + 1
            } else {
                current_index - 1
            };

            let sibling = if sibling_index < level.len() {
                level[sibling_index].clone()
            } else {
                level[current_index].clone()
            };
            siblings.push(sibling);

            current_index /= 2;
        }

        let root = self.root().ok_or(MerkleError::EmptyTree)?;

        Ok(MerkleProof {
            siblings,
            index,
            root,
        })
    }

    /// Updates a leaf at the given index and recalculates the path to the root.
    pub fn update(&mut self, index: usize, new_leaf: &[u8]) -> Result<(), MerkleError> {
        if index >= self.leaves.len() {
            return Err(MerkleError::IndexOutOfBounds);
        }

        // Update the original leaf
        self.leaves[index] = new_leaf.to_vec();

        // Update the leaf hash
        let mut current_hash = Self::hash_leaf(new_leaf);
        self.levels[0][index] = current_hash.clone();

        let mut current_index = index;

        // Propagate changes up
        // We iterate from level 0 to second-to-last level
        for i in 0..self.levels.len() - 1 {
            let sibling = {
                let level = &self.levels[i];
                let sibling_index = if current_index % 2 == 0 {
                    current_index + 1
                } else {
                    current_index - 1
                };

                if sibling_index < level.len() {
                    level[sibling_index].clone()
                } else {
                    level[current_index].clone() // duplicate
                }
            };

            let (left, right) = if current_index % 2 == 0 {
                (&current_hash, &sibling)
            } else {
                (&sibling, &current_hash)
            };

            current_hash = Self::hash_node(left, right);
            current_index /= 2;

            // Update the next level
            self.levels[i + 1][current_index] = current_hash.clone();
        }

        Ok(())
    }

    /// Computes the hash of a leaf node (0x00 || leaf).
    pub fn hash_leaf(leaf: &[u8]) -> Vec<u8> {
        let mut hasher = Sha256::new();
        hasher.update(&[0x00]);
        hasher.update(leaf);
        hasher.finalize().to_vec()
    }

    /// Computes the hash of an internal node (0x01 || left || right).
    pub fn hash_node(left: &[u8], right: &[u8]) -> Vec<u8> {
        let mut hasher = Sha256::new();
        hasher.update(&[0x01]);
        hasher.update(left);
        hasher.update(right);
        hasher.finalize().to_vec()
    }
}

impl MerkleProof {
    /// Verifies the proof against a provided root and leaf.
    pub fn verify(&self, root: &[u8], leaf: &[u8]) -> bool {
        if self.root != root {
            return false;
        }

        let mut current_hash = MerkleTree::hash_leaf(leaf);
        let mut current_index = self.index;

        for sibling in &self.siblings {
            let (left, right) = if current_index % 2 == 0 {
                (&current_hash, sibling)
            } else {
                (sibling, &current_hash)
            };
            current_hash = MerkleTree::hash_node(left, right);
            current_index /= 2;
        }

        current_hash == root
    }
}
