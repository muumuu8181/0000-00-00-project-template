# Architecture

This document describes the design and implementation of the Merkle Tree library.

## Data Structure

The Merkle Tree is implemented as a slice of levels (`[][][]byte`).
- **Level 0**: Contains the hashed leaves.
- **Level K**: Contains the root hash (where K is the height of the tree).

This structure allows for efficient $O(1)$ access to any node by level and index, facilitating quick updates and proof generation.

## Hashing Strategy

To prevent second preimage attacks, we use domain separation prefixes compatible with RFC 6962:
- **Leaf Hash**: `SHA256(0x00 || leaf_data)`
- **Node Hash**: `SHA256(0x01 || left_child_hash || right_child_hash)`

## Handling Odd Number of Leaves

If a level has an odd number of nodes, the last node is duplicated to form a pair with itself.
For example, if a level has nodes `[A, B, C]`:
1. Hash `A` and `B` -> `H(A, B)`
2. Hash `C` and `C` -> `H(C, C)`
The next level will contain `[H(A, B), H(C, C)]`.

## Algorithms

### Construction
The tree is built from the bottom up.
1. All leaves are hashed.
2. Levels are built iteratively by pairing nodes.
3. If a level has an odd number of nodes, the last one is duplicated.
4. The process repeats until a single root node remains.
**Complexity**: $O(N)$

### Proof Generation
To prove inclusion of a leaf at `index`:
1. Traverse from the leaf to the root.
2. At each level, identify the sibling node ( `index ^ 1` ).
3. Collect sibling hashes.
**Complexity**: $O(\log N)$

### Proof Verification
To verify a proof:
1. Start with the hash of the leaf.
2. Iterate through the proof hashes.
3. At each step, combine the current hash with the proof hash (order depends on index parity).
4. Check if the final computed hash matches the root.
**Complexity**: $O(\log N)$

### Partial Update
To update a leaf at `index`:
1. Update the leaf hash at Level 0.
2. Recompute the parent hash at Level 1.
3. Propagate the change up to the root.
Only the nodes on the path to the root are recomputed.
**Complexity**: $O(\log N)$
