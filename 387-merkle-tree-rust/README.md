# Merkle Tree Rust Library

A simple, `no_std` compatible Merkle Tree implementation in Rust using SHA-256.

## Features

- **Standard Compliant:** Uses SHA-256 with domain separation (prefixes `0x00` for leaves, `0x01` for nodes) to prevent second preimage attacks.
- **Efficient Updates:** Supports O(log n) partial updates without rebuilding the entire tree.
- **Inclusion Proofs:** Generate and verify Merkle proofs.
- **`no_std` Compatible:** Suitable for embedded or blockchain environments (requires `alloc`).
- **Serde Support:** `Serialize` and `Deserialize` derived for all structures.

## Installation

Add the following to your `Cargo.toml`:

```toml
[dependencies]
merkle_tree = { path = "." }
```

## Usage

### Basic Example

```rust
use merkle_tree::MerkleTree;

fn main() {
    let leaves = vec![b"leaf1".to_vec(), b"leaf2".to_vec()];
    let mut tree = MerkleTree::new(&leaves).unwrap();

    // Get Root
    let root = tree.root().unwrap();
    println!("Root: {:?}", root);

    // Generate Proof
    let proof = tree.prove(0).unwrap();

    // Verify Proof
    assert!(proof.verify(&root, b"leaf1"));
}
```

### Partial Update

```rust
// Update leaf at index 0
tree.update(0, b"leaf1_new").unwrap();
let new_root = tree.root().unwrap();
```

## License

MIT
