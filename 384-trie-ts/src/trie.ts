/**
 * Represents a node in the Trie.
 */
export class TrieNode<T> {
  children: Map<string, TrieNode<T>>;
  value: T | undefined;
  isEndOfWord: boolean;
  score: number;

  constructor() {
    this.children = new Map();
    this.value = undefined;
    this.isEndOfWord = false;
    this.score = 0;
  }
}

/**
 * Result of an autocomplete search.
 */
export interface AutocompleteResult<T> {
  key: string;
  value: T;
  score: number;
}

/**
 * Interface for JSON serialization.
 */
export interface TrieJSON<T> {
  children: { [key: string]: TrieJSON<T> };
  value?: T;
  isEndOfWord: boolean;
  score: number;
}

/**
 * A generic Trie (Prefix Tree) implementation.
 */
export class Trie<T> {
  private root: TrieNode<T>;

  constructor() {
    this.root = new TrieNode<T>();
  }

  /**
   * Inserts a key-value pair into the Trie.
   * @param key The key to insert.
   * @param value The value associated with the key.
   * @param score Optional score for ranking (default: 0).
   */
  insert(key: string, value: T, score: number = 0): void {
    if (key === null || key === undefined) return;
    let node = this.root;
    for (const char of key) {
      if (!node.children.has(char)) {
        node.children.set(char, new TrieNode<T>());
      }
      node = node.children.get(char)!;
    }
    node.isEndOfWord = true;
    node.value = value;
    node.score = score;
  }

  /**
   * Searches for a key in the Trie.
   * @param key The key to search for.
   * @returns The value if found, otherwise undefined.
   */
  search(key: string): T | undefined {
    if (key === null || key === undefined) return undefined;
    let node = this.root;
    for (const char of key) {
      if (!node.children.has(char)) {
        return undefined;
      }
      node = node.children.get(char)!;
    }
    return node.isEndOfWord ? node.value : undefined;
  }

  /**
   * Deletes a key from the Trie.
   * @param key The key to delete.
   * @returns True if the key was deleted, false otherwise.
   */
  delete(key: string): boolean {
    if (key === null || key === undefined) return false;

    let deleted = false;

    const _delete = (node: TrieNode<T>, depth: number): boolean => {
      if (depth === key.length) {
        if (!node.isEndOfWord) return false;
        node.isEndOfWord = false;
        node.value = undefined;
        node.score = 0;
        deleted = true;
        return node.children.size === 0;
      }

      const char = key[depth];
      const child = node.children.get(char);
      if (!child) return false;

      const shouldDeleteChild = _delete(child, depth + 1);
      if (shouldDeleteChild) {
        node.children.delete(char);
        return node.children.size === 0 && !node.isEndOfWord;
      }
      return false;
    };

    _delete(this.root, 0);
    return deleted;
  }

  /**
   * Checks if there is any key in the Trie that starts with the given prefix.
   * @param prefix The prefix to search for.
   * @returns True if a key starts with the prefix, false otherwise.
   */
  startsWith(prefix: string): boolean {
    if (prefix === null || prefix === undefined) return false;
    if (prefix === "") return true;

    let node = this.root;
    for (const char of prefix) {
      if (!node.children.has(char)) {
        return false;
      }
      node = node.children.get(char)!;
    }
    return true;
  }

  /**
   * Autocompletes based on a prefix, returning results sorted by score (descending).
   * @param prefix The prefix to complete.
   * @param limit Maximum number of results to return.
   * @returns An array of AutocompleteResult.
   */
  autocomplete(prefix: string, limit: number = 10): AutocompleteResult<T>[] {
    if (prefix === null || prefix === undefined) return [];

    const results: AutocompleteResult<T>[] = [];
    let node = this.root;

    // Navigate to the node representing the prefix
    for (const char of prefix) {
      if (!node.children.has(char)) {
        return [];
      }
      node = node.children.get(char)!;
    }

    // DFS to find all words
    const dfs = (currentNode: TrieNode<T>, currentKey: string) => {
      if (currentNode.isEndOfWord) {
        results.push({
          key: currentKey,
          value: currentNode.value!,
          score: currentNode.score,
        });
      }

      for (const [char, child] of currentNode.children) {
        dfs(child, currentKey + char);
      }
    };

    dfs(node, prefix);

    // Sort by score descending
    results.sort((a, b) => b.score - a.score);

    if (limit > 0) {
      return results.slice(0, limit);
    }
    return results;
  }

  /**
   * Serializes the Trie to a JSON-compatible object.
   */
  toJSON(): TrieJSON<T> {
    const serializeNode = (node: TrieNode<T>): TrieJSON<T> => {
      const children: { [key: string]: TrieJSON<T> } = {};
      for (const [key, child] of node.children) {
        children[key] = serializeNode(child);
      }
      const result: TrieJSON<T> = {
        children,
        isEndOfWord: node.isEndOfWord,
        score: node.score
      };
      if (node.value !== undefined) {
        result.value = node.value;
      }
      return result;
    };
    return serializeNode(this.root);
  }

  /**
   * Deserializes a JSON object into a Trie instance.
   * @param json The JSON object to deserialize.
   */
  static fromJSON<T>(json: TrieJSON<T>): Trie<T> {
    const trie = new Trie<T>();

    const deserializeNode = (nodeJSON: TrieJSON<T>): TrieNode<T> => {
      const node = new TrieNode<T>();
      node.isEndOfWord = nodeJSON.isEndOfWord;
      node.value = nodeJSON.value;
      node.score = nodeJSON.score;

      for (const [key, childJSON] of Object.entries(nodeJSON.children)) {
        node.children.set(key, deserializeNode(childJSON));
      }
      return node;
    };

    trie.root = deserializeNode(json);
    return trie;
  }
}
