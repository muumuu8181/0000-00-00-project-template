package merkle_test

import (
	"testing"

	merkle "github.com/jules/merkle-tree/src"
)

func TestNewTree(t *testing.T) {
	data := [][]byte{
		[]byte("a"),
		[]byte("b"),
		[]byte("c"),
	}

	tree, err := merkle.New(data)
	if err != nil {
		t.Fatalf("Failed to create tree: %v", err)
	}

	if tree.Root() == "" {
		t.Error("Root should not be empty")
	}

	// Verify tree structure
	// Level 0: 3 leaves
	// Level 1: 2 nodes (hash(a,b), hash(c,c))
	// Level 2: 1 root
	if len(tree.Levels) != 3 {
		t.Errorf("Expected 3 levels, got %d", len(tree.Levels))
	}
	if len(tree.Levels[0]) != 3 {
		t.Errorf("Expected 3 leaves, got %d", len(tree.Levels[0]))
	}
	if len(tree.Levels[1]) != 2 {
		t.Errorf("Expected 2 nodes at level 1, got %d", len(tree.Levels[1]))
	}
}

func TestProof(t *testing.T) {
	data := [][]byte{
		[]byte("block1"),
		[]byte("block2"),
		[]byte("block3"),
		[]byte("block4"),
	}
	tree, err := merkle.New(data)
	if err != nil {
		t.Fatalf("Failed to create tree: %v", err)
	}

	root := tree.Root()

	// Test valid proof for index 1 (block2)
	proof, err := tree.GetProof(1)
	if err != nil {
		t.Fatalf("Failed to get proof: %v", err)
	}

	valid, err := merkle.VerifyProof([]byte("block2"), proof, root, 1)
	if err != nil {
		t.Fatalf("VerifyProof error: %v", err)
	}
	if !valid {
		t.Error("Proof verification failed for valid data")
	}

	// Test invalid data
	valid, err = merkle.VerifyProof([]byte("tampered"), proof, root, 1)
	if err == nil && valid {
		t.Error("Proof verified for tampered data")
	}

	// Test invalid index
	valid, err = merkle.VerifyProof([]byte("block2"), proof, root, 0)
	if err == nil && valid {
		t.Error("Proof verified for wrong index") // Sometimes this *might* pass by collision but unlikely, structurally it hashes differently usually.
	}
    // Actually, proving block2 at index 0 means:
    // hash(block2) + proof[0] ...
    // proof[0] for index 1 is hash(block1) (left sibling).
    // proof[0] for index 0 is hash(block2) (right sibling).
    // So we would compute hash(block2 + hash(block1)).
    // Real root expects hash(hash(block1) + hash(block2)).
    // So it should fail unless hash(a+b) == hash(b+a), which is false for SHA256 usually (unless a==b).
}

func TestUpdate(t *testing.T) {
	data := [][]byte{
		[]byte("1"),
		[]byte("2"),
		[]byte("3"),
		[]byte("4"),
	}
	tree, err := merkle.New(data)
	if err != nil {
		t.Fatalf("Failed to create tree: %v", err)
	}

	oldRoot := tree.Root()

	// Update index 2 ("3") to "3_updated"
	err = tree.Update(2, []byte("3_updated"))
	if err != nil {
		t.Fatalf("Update failed: %v", err)
	}

	newRoot := tree.Root()
	if oldRoot == newRoot {
		t.Error("Root did not change after update")
	}

	// Verify proof for new data
	proof, err := tree.GetProof(2)
	if err != nil {
		t.Fatalf("GetProof failed: %v", err)
	}
	valid, err := merkle.VerifyProof([]byte("3_updated"), proof, newRoot, 2)
	if err != nil {
		t.Fatalf("VerifyProof failed: %v", err)
	}
	if !valid {
		t.Error("New proof failed verification")
	}

	// Verify old data fails
	valid, _ = merkle.VerifyProof([]byte("3"), proof, newRoot, 2)
	if valid {
		t.Error("Old data verified against new root")
	}
}

func TestEdgeCases(t *testing.T) {
	// Empty
	_, err := merkle.New(nil)
	if err == nil {
		t.Error("Expected error for empty data")
	}

	// Single leaf
	tree, err := merkle.New([][]byte{[]byte("single")})
	if err != nil {
		t.Fatalf("Failed to create single node tree: %v", err)
	}
	if len(tree.Levels) != 1 {
		t.Errorf("Expected 1 level, got %d", len(tree.Levels))
	}
    // Root is just the leaf hash?
    // Wait, my implementation:
    // New: levels append leaves. loop while len > 1.
    // If len=1, loop doesn't run.
    // So levels[0] is leaves. Root is levels[0][0].
    // This is correct.

    proof, err := tree.GetProof(0)
    if err != nil {
        t.Fatal(err)
    }
    if len(proof) != 0 {
        t.Errorf("Expected empty proof for single node, got %d elements", len(proof))
    }
    valid, err := merkle.VerifyProof([]byte("single"), proof, tree.Root(), 0)
    if !valid {
        t.Error("Failed to verify single node proof")
    }

	// Odd number (5)
    // Level 0: 5
    // Level 1: 3 (1+2, 3+4, 5+5)
    // Level 2: 2 ( (1+2)+(3+4), (5+5)+(5+5) )
    // Level 3: 1
	data := [][]byte{[]byte("1"), []byte("2"), []byte("3"), []byte("4"), []byte("5")}
	tree, err = merkle.New(data)
	if err != nil {
		t.Fatal(err)
	}
    if len(tree.Levels) != 4 {
        t.Errorf("Expected 4 levels for 5 leaves, got %d", len(tree.Levels))
    }
}
