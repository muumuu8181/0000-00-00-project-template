package merkle

import (
	"crypto/sha256"
	"encoding/hex"
	"errors"
)

// MerkleTree implements a Merkle Tree structure.
// It stores the tree as a slice of levels, where each level is a slice of hashes.
// Level 0 contains the hashed leaves. The last level contains the root hash.
type MerkleTree struct {
	Levels [][][]byte
	// Leaves are not stored in raw form to save space, but can be managed externally.
}

// New creates a new Merkle Tree from the given data blocks.
// It returns an error if the input is empty.
func New(data [][]byte) (*MerkleTree, error) {
	if len(data) == 0 {
		return nil, errors.New("cannot create tree from empty data")
	}

	var levels [][][]byte

	// 1. Hash leaves
	var leaves [][]byte
	for _, d := range data {
		leaves = append(leaves, hashLeaf(d))
	}
	levels = append(levels, leaves)

	// 2. Build tree up to root
	currentLevel := leaves
	for len(currentLevel) > 1 {
		var nextLevel [][]byte
		for i := 0; i < len(currentLevel); i += 2 {
			left := currentLevel[i]
			var right []byte
			if i+1 < len(currentLevel) {
				right = currentLevel[i+1]
			} else {
				// Duplicate last node if odd
				right = left
			}
			nextLevel = append(nextLevel, hashNode(left, right))
		}
		levels = append(levels, nextLevel)
		currentLevel = nextLevel
	}

	return &MerkleTree{Levels: levels}, nil
}

// hashLeaf computes SHA256(0x00 + data)
func hashLeaf(data []byte) []byte {
	h := sha256.New()
	h.Write([]byte{0x00})
	h.Write(data)
	return h.Sum(nil)
}

// hashNode computes SHA256(0x01 + left + right)
func hashNode(left, right []byte) []byte {
	h := sha256.New()
	h.Write([]byte{0x01})
	h.Write(left)
	h.Write(right)
	return h.Sum(nil)
}

// Root returns the hex-encoded root hash of the tree.
func (t *MerkleTree) Root() string {
	if len(t.Levels) == 0 {
		return ""
	}
	lastLevel := t.Levels[len(t.Levels)-1]
	if len(lastLevel) == 0 {
		return ""
	}
	return hex.EncodeToString(lastLevel[0])
}

// GetProof generates a Merkle Proof for the leaf at the given index.
// The proof consists of sibling hashes required to reconstruct the root.
func (t *MerkleTree) GetProof(index int) ([]string, error) {
	if len(t.Levels) == 0 {
		return nil, errors.New("tree is empty")
	}
	if index < 0 || index >= len(t.Levels[0]) {
		return nil, errors.New("index out of bounds")
	}

	var proof []string
	currentIndex := index

	// Traverse up to the root level (exclusive)
	for i := 0; i < len(t.Levels)-1; i++ {
		level := t.Levels[i]
		var siblingIndex int
		if currentIndex%2 == 0 {
			siblingIndex = currentIndex + 1
		} else {
			siblingIndex = currentIndex - 1
		}

		if siblingIndex < len(level) {
			proof = append(proof, hex.EncodeToString(level[siblingIndex]))
		} else {
			// If sibling index is out of bounds, it means the current node is the last one in an odd-sized level.
			// In New(), we duplicate the last node.
			// So the sibling hash is the node itself.
			proof = append(proof, hex.EncodeToString(level[currentIndex]))
		}
		currentIndex /= 2
	}
	return proof, nil
}

// VerifyProof verifies that a leaf is part of the tree defined by root, given a proof and index.
func VerifyProof(leaf []byte, proof []string, root string, index int) (bool, error) {
	currentHash := hashLeaf(leaf)
	currentIndex := index

	for _, p := range proof {
		siblingHash, err := hex.DecodeString(p)
		if err != nil {
			return false, err
		}

		if currentIndex%2 == 0 {
			currentHash = hashNode(currentHash, siblingHash)
		} else {
			currentHash = hashNode(siblingHash, currentHash)
		}
		currentIndex /= 2
	}

	return hex.EncodeToString(currentHash) == root, nil
}

// Update updates the leaf at the given index with new data and recalculates the path to the root.
// This operation is O(log n).
func (t *MerkleTree) Update(index int, newLeaf []byte) error {
	if len(t.Levels) == 0 {
		return errors.New("tree is empty")
	}
	if index < 0 || index >= len(t.Levels[0]) {
		return errors.New("index out of bounds")
	}

	// Update leaf
	t.Levels[0][index] = hashLeaf(newLeaf)
	currentIndex := index

	// Recalculate path
	for i := 0; i < len(t.Levels)-1; i++ {
		level := t.Levels[i]

		// Find sibling to recompute parent
		var left, right []byte
		if currentIndex%2 == 0 {
			left = level[currentIndex]
			if currentIndex+1 < len(level) {
				right = level[currentIndex+1]
			} else {
				right = left // Duplicate
			}
		} else {
			right = level[currentIndex]
			left = level[currentIndex-1]
		}

		parentHash := hashNode(left, right)
		parentIndex := currentIndex / 2
		t.Levels[i+1][parentIndex] = parentHash
		currentIndex = parentIndex
	}
	return nil
}
