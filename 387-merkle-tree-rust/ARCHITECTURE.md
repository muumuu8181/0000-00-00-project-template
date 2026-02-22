# Architecture

This document describes the internal design and algorithms of the Merkle Tree library.

## Data Structure

The `MerkleTree` struct stores the tree as a vector of levels:
- Level 0 contains the hashes of the original leaves.
- Level `i` contains the hashes of the children of level `i+1`.
- The last level contains the single root hash.

Each hash is a 32-byte SHA-256 digest.

## Hashing Strategy

To prevent second preimage attacks, domain separation is enforced:

1.  **Leaf Nodes:**
    `Hash(0x00 || LeafData)`

2.  **Internal Nodes:**
    `Hash(0x01 || LeftChildHash || RightChildHash)`

## Tree Construction

The tree is built bottom-up.
1.  All input leaves are hashed using the Leaf Node strategy to form Level 0.
2.  Nodes are paired `(Left, Right)`.
3.  If a level has an odd number of nodes, the last node is duplicated to form a pair `(Last, Last)`.
4.  Each pair is hashed using the Internal Node strategy to form the next level.
5.  This process repeats until a single root remains.

**Complexity:** O(n) time and space.

## Proof Generation

An inclusion proof consists of the sibling hashes along the path from the leaf to the root.

Algorithm:
1.  Start at the given leaf index.
2.  For each level up to the root:
    - Determine the sibling index (neighbor).
    - If the sibling index is out of bounds (due to odd length), the sibling is the node itself (duplicate).
    - Add the sibling hash to the proof.
    - Move to the parent index (`index / 2`).

**Complexity:** O(log n).

## Partial Updates

The library supports efficient partial updates without rebuilding the entire tree.

Algorithm:
1.  Update the leaf data and recompute its hash.
2.  For each level up to the root:
    - Retrieve the sibling hash (handling duplication if needed).
    - Recompute the parent hash using the new current hash and the sibling.
    - Update the parent node in the next level.
    - Move to the parent index.

**Complexity:** O(log n).

## Memory Layout

The implementation uses `Vec<Vec<Vec<u8>>>` to store levels. While this involves multiple allocations, it simplifies index calculations and handles arbitrary tree sizes without padding the entire tree to a power of 2. Being `no_std` compatible, it relies on the `alloc` crate.
