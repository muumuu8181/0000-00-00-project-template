package trie

import (
	"sort"
	"strings"
)

// Node represents a node in the compressed radix trie.
type Node[T any] struct {
	// Path is the key segment associated with this node.
	Path string `json:"path"`

	// Children maps the first character of the child's path to the child node.
	// Using a map allows for O(1) lookup of the correct child edge.
	Children map[byte]*Node[T] `json:"children,omitempty"`

	// Value holds the data associated with this node.
	// Valid only if IsTerm is true.
	Value T `json:"value,omitempty"`

	// IsTerm indicates if this node represents the end of a valid key.
	IsTerm bool `json:"is_term"`
}

// Trie represents a generic compressed radix trie.
type Trie[T any] struct {
	Root *Node[T] `json:"root"`
}

// New creates and returns a new empty Trie.
func New[T any]() *Trie[T] {
	return &Trie[T]{
		Root: &Node[T]{
			Path:     "",
			Children: make(map[byte]*Node[T]),
		},
	}
}

// longestCommonPrefix returns the length of the longest common prefix of two strings.
func longestCommonPrefix(a, b string) int {
	i := 0
	maxLen := min(len(a), len(b))
	for i < maxLen && a[i] == b[i] {
		i++
	}
	return i
}

// Insert adds or updates a key-value pair in the trie.
func (t *Trie[T]) Insert(key string, value T) {
	if t.Root == nil {
		t.Root = &Node[T]{Children: make(map[byte]*Node[T])}
	}
	node := t.Root
	search := key

	for {
		// If search is empty, we are updating the current node (e.g. root or after full traversal)
		if len(search) == 0 {
			node.Value = value
			node.IsTerm = true
			return
		}

		child, ok := node.Children[search[0]]
		if !ok {
			// No matching child, create new leaf
			node.Children[search[0]] = &Node[T]{
				Path:     search,
				Children: make(map[byte]*Node[T]),
				Value:    value,
				IsTerm:   true,
			}
			return
		}

		// Determine common prefix
		common := longestCommonPrefix(search, child.Path)

		// Case 1: Full match of child's path
		if common == len(child.Path) {
			search = search[common:]
			node = child
			continue
		}

		// Case 2: Partial match - Split the child node
		// Example: child.Path = "apple", search = "apply", common = 4 ("appl")

		// Create new node for the remaining part of existing path (e.g., "e")
		suffix := child.Path[common:]

		// New node inherits child's children, value, and term status
		newChild := &Node[T]{
			Path:     suffix,
			Children: child.Children,
			Value:    child.Value,
			IsTerm:   child.IsTerm,
		}

		// Update existing child to be the prefix node (e.g., "appl")
		child.Path = child.Path[:common]
		child.Children = make(map[byte]*Node[T])
		child.Children[suffix[0]] = newChild

		// The prefix node is not a term unless the new key ends here
		child.IsTerm = false
		var zero T
		child.Value = zero

		// Check if the new key ends at this split point
		if common == len(search) {
			child.IsTerm = true
			child.Value = value
		} else {
			// Key continues beyond split point (e.g., "y")
			remaining := search[common:]
			child.Children[remaining[0]] = &Node[T]{
				Path:     remaining,
				Children: make(map[byte]*Node[T]),
				Value:    value,
				IsTerm:   true,
			}
		}
		return
	}
}

// Get retrieves a value for a given key.
// Returns the value and true if found, otherwise zero value and false.
func (t *Trie[T]) Get(key string) (T, bool) {
	node := t.Root
	search := key
	var zero T

	if node == nil {
		return zero, false
	}

	for {
		if len(search) == 0 {
			if node.IsTerm {
				return node.Value, true
			}
			return zero, false
		}

		child, ok := node.Children[search[0]]
		if !ok {
			return zero, false
		}

		if !strings.HasPrefix(search, child.Path) {
			return zero, false
		}

		search = search[len(child.Path):]
		node = child
	}
}

// Delete removes a key from the trie.
// Returns true if the key was found and deleted, false otherwise.
func (t *Trie[T]) Delete(key string) bool {
	if t.Root == nil {
		return false
	}
	deleted, _ := deleteRecursive(t.Root, key, true)
	return deleted
}

func deleteRecursive[T any](node *Node[T], key string, isRoot bool) (bool, *Node[T]) {
	// Case 1: Key fully matched this node
	if len(key) == 0 {
		if !node.IsTerm {
			return false, node
		}
		node.IsTerm = false
		var zero T
		node.Value = zero

		// If leaf, remove (unless root)
		if len(node.Children) == 0 && !isRoot {
			return true, nil
		}
		// If one child, merge (unless root)
		if len(node.Children) == 1 && !isRoot {
			for _, child := range node.Children {
				child.Path = node.Path + child.Path
				return true, child
			}
		}
		return true, node
	}

	// Case 2: Traverse
	child, ok := node.Children[key[0]]
	if !ok || !strings.HasPrefix(key, child.Path) {
		return false, node
	}

	deleted, newChild := deleteRecursive(child, key[len(child.Path):], false)

	if deleted {
		// Update child reference
		if newChild == nil {
			delete(node.Children, key[0])
		} else if newChild != child {
			node.Children[key[0]] = newChild
		}

		// Post-delete cleanup for this node (merge check)
		if !node.IsTerm && !isRoot {
			if len(node.Children) == 0 {
				return true, nil
			}
			if len(node.Children) == 1 {
				for _, c := range node.Children {
					c.Path = node.Path + c.Path
					return true, c
				}
			}
		}
	}

	return deleted, node
}

// Walk traverses the trie in lexicographical order starting with the given prefix.
// The visit function is called for each key-value pair found.
// If visit returns false, traversal stops.
func (t *Trie[T]) Walk(prefix string, visit func(key string, value T) bool) {
	node := t.Root
	if node == nil {
		return
	}

	currentPath := ""
	search := prefix

	for len(search) > 0 {
		child, ok := node.Children[search[0]]
		if !ok {
			return // Prefix matches nothing
		}

		common := longestCommonPrefix(search, child.Path)

		// If the match consumes the remaining search prefix
		if common == len(search) {
			currentPath += child.Path
			node = child
			search = ""
			break
		}

		// If the match consumes the child path but search continues
		if common == len(child.Path) {
			currentPath += child.Path
			search = search[common:]
			node = child
			continue
		}

		// Mismatch
		return
	}

	t.walkRecursive(node, currentPath, visit)
}

func (t *Trie[T]) walkRecursive(node *Node[T], currentKey string, visit func(key string, value T) bool) bool {
	if node.IsTerm {
		if !visit(currentKey, node.Value) {
			return false
		}
	}

	// Collect and sort keys for deterministic order
	keys := make([]byte, 0, len(node.Children))
	for k := range node.Children {
		keys = append(keys, k)
	}
	sort.Slice(keys, func(i, j int) bool { return keys[i] < keys[j] })

	for _, k := range keys {
		child := node.Children[k]
		if !t.walkRecursive(child, currentKey+child.Path, visit) {
			return false
		}
	}
	return true
}

// Autocomplete returns a list of keys starting with the given prefix.
func (t *Trie[T]) Autocomplete(prefix string) []string {
	var results []string
	t.Walk(prefix, func(key string, value T) bool {
		results = append(results, key)
		return true
	})
	return results
}
