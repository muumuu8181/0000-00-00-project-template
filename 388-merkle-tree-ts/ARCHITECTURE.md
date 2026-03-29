# Merkle Tree Architecture

This document describes the design and algorithms used in the Merkle Tree implementation.

## Overview

A Merkle Tree is a binary tree where every leaf node is labeled with the cryptographic hash of a data block, and every non-leaf node is labeled with the cryptographic hash of the labels of its child nodes.

## Hashing Algorithm

We use **SHA-256** from the Web Crypto API (`crypto.subtle.digest`) for all hashing operations.
The output is always a 32-byte `Uint8Array`.

## Tree Construction

1.  **Leaf Nodes**: The input data array is hashed individually to form the bottom layer (Layer 0).
    - `L0[i] = SHA256(data[i])`

2.  **Internal Nodes**: The tree is built level by level from bottom to top.
    - Each layer is processed in pairs.
    - If a layer has an **even** number of nodes:
        - `parent = SHA256(left_child || right_child)`
        - where `||` denotes concatenation of bytes.
    - If a layer has an **odd** number of nodes:
        - The last node is duplicated to form a pair.
        - `parent = SHA256(last_node || last_node)`
        - This ensures the tree is always balanced in terms of binary structure at each level, effectively handling odd counts.

3.  **Root**: The process continues until a single node remains, which is the **Merkle Root**.

## Inclusion Proof

An inclusion proof allows verifying that a specific leaf data exists in the tree without needing the entire tree.

### Proof Generation (`getProof(index)`)

The proof consists of the sibling hashes along the path from the leaf to the root.

1.  Start at the given leaf index in Layer 0.
2.  Identify the sibling node (left or right).
    - If the current node is a left child (even index), the sibling is at `index + 1`.
    - If the current node is a right child (odd index), the sibling is at `index - 1`.
    - If the sibling index is out of bounds (odd layer length), the sibling is the node itself (due to duplication rule).
3.  Add the sibling hash and its position (`left` or `right`) to the proof.
4.  Move up to the parent layer (`index = floor(index / 2)`).
5.  Repeat until the root layer is reached.

### Proof Verification (`verify(proof, targetHash, root)`)

1.  Start with the `targetHash` (hash of the leaf data).
2.  Iterate through the proof steps.
3.  For each step:
    - If position is `left`: `currentHash = SHA256(siblingData || currentHash)`
    - If position is `right`: `currentHash = SHA256(currentHash || siblingData)`
4.  After processing all steps, compare `currentHash` with the `root`.
5.  If they match, the proof is valid.

## Complexity

- **Build**: O(n) where n is the number of leaves. (Total nodes ~ 2n)
- **Proof Generation**: O(log n) (Tree height).
- **Verification**: O(log n).
- **Space**: O(n) to store the tree.
