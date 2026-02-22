package tests

import (
	"encoding/json"
	"testing"

	"github.com/generic/trie/src"
)

func TestInsertGet(t *testing.T) {
	tr := trie.New[int]()

	// Insert normal
	tr.Insert("apple", 1)
	if val, ok := tr.Get("apple"); !ok || val != 1 {
		t.Errorf("Expected 1, got %d (ok=%v)", val, ok)
	}

	// Insert overlapping prefix (split)
	tr.Insert("apply", 2)
	// Expect "apple" -> 1, "apply" -> 2
	if val, ok := tr.Get("apple"); !ok || val != 1 {
		t.Errorf("After split: Expected 1 for apple, got %d (ok=%v)", val, ok)
	}
	if val, ok := tr.Get("apply"); !ok || val != 2 {
		t.Errorf("After split: Expected 2 for apply, got %d (ok=%v)", val, ok)
	}

	// Insert prefix of existing
	tr.Insert("app", 3)
	if val, ok := tr.Get("app"); !ok || val != 3 {
		t.Errorf("Expected 3 for app, got %d (ok=%v)", val, ok)
	}

	// Insert extension of existing
	tr.Insert("applepie", 4)
	if val, ok := tr.Get("applepie"); !ok || val != 4 {
		t.Errorf("Expected 4 for applepie, got %d (ok=%v)", val, ok)
	}

	// Check missing
	if _, ok := tr.Get("apricot"); ok {
		t.Errorf("Expected false for apricot")
	}
}

func TestDelete(t *testing.T) {
	tr := trie.New[int]()
	tr.Insert("apple", 1)
	tr.Insert("apply", 2)
	tr.Insert("app", 3)

	// Delete "apply"
	if !tr.Delete("apply") {
		t.Error("Failed to delete apply")
	}
	if _, ok := tr.Get("apply"); ok {
		t.Error("apply should be gone")
	}
	if val, ok := tr.Get("apple"); !ok || val != 1 {
		t.Error("apple should remain")
	}
	if val, ok := tr.Get("app"); !ok || val != 3 {
		t.Error("app should remain")
	}

	// Delete "apple"
	if !tr.Delete("apple") {
		t.Error("Failed to delete apple")
	}
	// "app" should still exist.
	if val, ok := tr.Get("app"); !ok || val != 3 {
		t.Error("app should remain")
	}

	// Delete "app"
	if !tr.Delete("app") {
		t.Error("Failed to delete app")
	}
	if _, ok := tr.Get("app"); ok {
		t.Error("app should be gone")
	}
}

func TestDeleteMerge(t *testing.T) {
	tr := trie.New[int]()
	tr.Insert("apple", 1)
	tr.Insert("app", 2)

	// Delete "app" (node with child)
	tr.Delete("app")

	// "apple" should remain
	if val, ok := tr.Get("apple"); !ok || val != 1 {
		t.Error("apple should remain after deleting app prefix")
	}
	// "app" should be gone
	if _, ok := tr.Get("app"); ok {
		t.Error("app should be gone")
	}
}

func TestAutocomplete(t *testing.T) {
	tr := trie.New[int]()
	tr.Insert("apple", 1)
	tr.Insert("apply", 2)
	tr.Insert("apricot", 3)
	tr.Insert("banana", 4)

	// Prefix "app"
	res := tr.Autocomplete("app")
	// Expect "apple", "apply"
	if len(res) != 2 {
		t.Errorf("Expected 2 results for 'app', got %d: %v", len(res), res)
	} else {
		if res[0] != "apple" || res[1] != "apply" {
			t.Errorf("Unexpected order or values for 'app': %v", res)
		}
	}

	// Prefix "a"
	res = tr.Autocomplete("a")
	// Expect "apple", "apply", "apricot" (sorted)
	if len(res) != 3 {
		t.Errorf("Expected 3 results for 'a', got %d: %v", len(res), res)
	} else {
		if res[0] != "apple" || res[1] != "apply" || res[2] != "apricot" {
			t.Errorf("Unexpected order for 'a': %v", res)
		}
	}

	// Prefix "ban"
	res = tr.Autocomplete("ban")
	if len(res) != 1 || res[0] != "banana" {
		t.Errorf("Expected banana, got %v", res)
	}

	// Prefix "z"
	res = tr.Autocomplete("z")
	if len(res) != 0 {
		t.Errorf("Expected empty, got %v", res)
	}
}

func TestJSON(t *testing.T) {
	tr := trie.New[int]()
	tr.Insert("a", 1)
	tr.Insert("ab", 2)

	data, err := json.Marshal(tr)
	if err != nil {
		t.Errorf("Marshal failed: %v", err)
	}

	var tr2 trie.Trie[int]
	if err := json.Unmarshal(data, &tr2); err != nil {
		t.Errorf("Unmarshal failed: %v", err)
	}

	if val, ok := tr2.Get("a"); !ok || val != 1 {
		t.Errorf("Unmarshaled trie lost data for 'a'")
	}
	if val, ok := tr2.Get("ab"); !ok || val != 2 {
		t.Errorf("Unmarshaled trie lost data for 'ab'")
	}
}

func TestEdgeCases(t *testing.T) {
	tr := trie.New[string]()

	// Empty key
	tr.Insert("", "root")
	if val, ok := tr.Get(""); !ok || val != "root" {
		t.Errorf("Root value mismatch: %v, %v", val, ok)
	}

	// Insert "a"
	tr.Insert("a", "a-val")
	if val, ok := tr.Get("a"); !ok || val != "a-val" {
		t.Errorf("Expected a-val")
	}

	// Delete empty key
	if !tr.Delete("") {
		t.Errorf("Failed to delete root key")
	}
	if _, ok := tr.Get(""); ok {
		t.Errorf("Root key should be gone")
	}
	// "a" should remain
	if val, ok := tr.Get("a"); !ok || val != "a-val" {
		t.Errorf("Child a should remain")
	}

	// Delete non-existent
	if tr.Delete("z") {
		t.Errorf("Deleted non-existent key")
	}
}

func TestStructValue(t *testing.T) {
	type Data struct {
		ID int
	}
	tr := trie.New[Data]()
	tr.Insert("key", Data{ID: 1})

	if val, ok := tr.Get("key"); !ok || val.ID != 1 {
		t.Errorf("Struct value mismatch")
	}
}
