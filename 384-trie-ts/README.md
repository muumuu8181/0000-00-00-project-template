# 384-trie-ts

A robust, generic Trie (Prefix Tree) data structure implementation in TypeScript.

## Features

- **Generic Values**: Store any type of value associated with keys.
- **Prefix Search**: Quickly check if any key starts with a given prefix.
- **Autocomplete**: Find all keys starting with a prefix, ranked by score.
- **Scoring**: Associate scores with keys for relevance ranking.
- **Serialization**: Convert the Trie to JSON and back.
- **Type Safety**: Written in TypeScript with strict mode enabled.
- **No Dependencies**: Pure TypeScript/JavaScript implementation (dev dependencies only).

## Installation

```bash
npm install 384-trie-ts
```

## Usage

```typescript
import { Trie } from '384-trie-ts';

// Create a new Trie
const trie = new Trie<string>();

// Insert keys with values and optional scores
trie.insert('apple', 'fruit', 10);
trie.insert('app', 'application', 5);
trie.insert('banana', 'fruit', 8);

// Search
console.log(trie.search('apple')); // 'fruit'
console.log(trie.search('orange')); // undefined

// Prefix search
console.log(trie.startsWith('app')); // true

// Autocomplete (returns keys and values sorted by score descending)
const results = trie.autocomplete('app');
// [
//   { key: 'apple', value: 'fruit', score: 10 },
//   { key: 'app', value: 'application', score: 5 }
// ]

// Delete
trie.delete('apple');
console.log(trie.search('apple')); // undefined
```

## API

### `class Trie<T>`

#### `insert(key: string, value: T, score?: number): void`
Inserts a key-value pair into the Trie with an optional score (default 0).

#### `search(key: string): T | undefined`
Returns the value associated with the key, or `undefined` if not found.

#### `delete(key: string): boolean`
Removes a key from the Trie. Returns `true` if the key was found and deleted, `false` otherwise.

#### `startsWith(prefix: string): boolean`
Returns `true` if any key in the Trie starts with the given prefix.

#### `autocomplete(prefix: string, limit?: number): AutocompleteResult<T>[]`
Returns an array of matches starting with the prefix, sorted by score in descending order. `limit` (default 10) controls the maximum number of results.

#### `toJSON(): TrieJSON<T>`
Serializes the Trie to a JSON-compatible object.

#### `static fromJSON<T>(json: TrieJSON<T>): Trie<T>`
Creates a new Trie instance from a serialized JSON object.

## Development

```bash
# Install dependencies
make install

# Run tests
make test

# Lint code
make lint

# Build
make build
```

## License

MIT
