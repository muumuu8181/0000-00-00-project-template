# Merkle Tree (Go)

A simple and efficient Merkle Tree implementation in Go, featuring proof generation, verification, and partial updates.

## Features

- **SHA-256** with domain separation prefixes (`0x00` for leaves, `0x01` for nodes) to prevent second preimage attacks.
- **Inclusion Proofs**: Generate and verify Merkle proofs.
- **Partial Updates**: Update a leaf and recompute the root in $O(\log n)$ time without rebuilding the entire tree.
- **Handling of Odd Leaves**: Automatically duplicates the last node at each level if the count is odd.

## Installation

```bash
go get github.com/jules/merkle-tree
```

## Usage

### Create a Tree

```go
package main

import (
	"fmt"
	"log"

	merkle "github.com/jules/merkle-tree/src"
)

func main() {
	data := [][]byte{
		[]byte("block1"),
		[]byte("block2"),
		[]byte("block3"),
	}

	tree, err := merkle.New(data)
	if err != nil {
		log.Fatal(err)
	}

	fmt.Printf("Root Hash: %s\n", tree.Root())
}
```

### Generate and Verify Proof

```go
	// Get proof for "block2" (index 1)
	proof, err := tree.GetProof(1)
	if err != nil {
		log.Fatal(err)
	}

	// Verify proof
	valid, err := merkle.VerifyProof([]byte("block2"), proof, tree.Root(), 1)
	if err != nil {
		log.Fatal(err)
	}

	if valid {
		fmt.Println("Proof verified!")
	} else {
		fmt.Println("Proof invalid!")
	}
```

### Update Leaf

```go
	// Update index 1 to "block2_updated"
	err = tree.Update(1, []byte("block2_updated"))
	if err != nil {
		log.Fatal(err)
	}

	fmt.Printf("New Root Hash: %s\n", tree.Root())
```

## API Reference

### `func New(data [][]byte) (*MerkleTree, error)`
Creates a new Merkle Tree from the provided data blocks.

### `func (t *MerkleTree) Root() string`
Returns the hex-encoded root hash of the tree.

### `func (t *MerkleTree) GetProof(index int) ([]string, error)`
Generates a Merkle Proof (list of sibling hashes) for the leaf at the given index.

### `func VerifyProof(leaf []byte, proof []string, root string, index int) (bool, error)`
Verifies that a leaf is part of the tree defined by the root hash, using the provided proof.

### `func (t *MerkleTree) Update(index int, newLeaf []byte) error`
Updates the leaf at the specified index with new data and recalculates the affected path to the root.

## Testing

Run tests with coverage:

```bash
make test
```

## License

MIT
