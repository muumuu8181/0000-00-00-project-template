import { describe, it, expect, beforeEach } from 'vitest';
import { Trie } from '../src/trie.js';

describe('Trie', () => {
  let trie: Trie<string>;

  beforeEach(() => {
    trie = new Trie<string>();
  });

  describe('insert and search', () => {
    it('should insert and search for a key', () => {
      trie.insert('apple', 'fruit');
      expect(trie.search('apple')).toBe('fruit');
    });

    it('should return undefined for non-existent key', () => {
      trie.insert('apple', 'fruit');
      expect(trie.search('app')).toBeUndefined();
      expect(trie.search('banana')).toBeUndefined();
    });

    it('should handle empty string key', () => {
      trie.insert('', 'empty');
      // Implementation allows empty string as a key (root node)
      expect(trie.search('')).toBe('empty');
    });

    it('should handle unicode characters', () => {
      trie.insert('こんにちは', 'hello');
      expect(trie.search('こんにちは')).toBe('hello');
      expect(trie.search('こん')).toBeUndefined();
    });

    it('should overwrite value for existing key', () => {
      trie.insert('key', 'value1');
      trie.insert('key', 'value2');
      expect(trie.search('key')).toBe('value2');
    });
  });

  describe('delete', () => {
    it('should delete an existing key', () => {
      trie.insert('apple', 'fruit');
      expect(trie.delete('apple')).toBe(true);
      expect(trie.search('apple')).toBeUndefined();
    });

    it('should return false when deleting non-existent key', () => {
      trie.insert('apple', 'fruit');
      expect(trie.delete('banana')).toBe(false);
      expect(trie.delete('app')).toBe(false);
    });

    it('should not delete prefix of another key', () => {
      trie.insert('apple', 'fruit');
      trie.insert('app', 'app_value');
      expect(trie.delete('app')).toBe(true);
      expect(trie.search('app')).toBeUndefined();
      expect(trie.search('apple')).toBe('fruit');
    });

    it('should not delete another key sharing prefix', () => {
      trie.insert('apple', 'fruit');
      trie.insert('apply', 'verb');
      expect(trie.delete('apple')).toBe(true);
      expect(trie.search('apple')).toBeUndefined();
      expect(trie.search('apply')).toBe('verb');
    });

    it('should delete key with undefined value', () => {
      const undefinedTrie = new Trie<string | undefined>();
      undefinedTrie.insert('key', undefined);
      expect(undefinedTrie.search('key')).toBeUndefined();
      expect(undefinedTrie.delete('key')).toBe(true);
      expect(undefinedTrie.search('key')).toBeUndefined();
      expect(undefinedTrie.delete('key')).toBe(false);
    });
  });

  describe('startsWith', () => {
    it('should return true if prefix exists', () => {
      trie.insert('apple', 'fruit');
      expect(trie.startsWith('app')).toBe(true);
      expect(trie.startsWith('apple')).toBe(true);
    });

    it('should return false if prefix does not exist', () => {
      trie.insert('apple', 'fruit');
      expect(trie.startsWith('ban')).toBe(false);
    });

    it('should return true for empty prefix', () => {
      trie.insert('apple', 'fruit');
      expect(trie.startsWith('')).toBe(true);
    });
  });

  describe('autocomplete', () => {
    it('should return all matches with ranking', () => {
      trie.insert('apple', 'fruit', 10);
      trie.insert('app', 'application', 5);
      trie.insert('apricot', 'fruit', 20);
      trie.insert('banana', 'fruit', 15);

      const results = trie.autocomplete('ap');
      expect(results).toHaveLength(3);
      // Expected order: apricot (20), apple (10), app (5)
      expect(results[0].key).toBe('apricot');
      expect(results[1].key).toBe('apple');
      expect(results[2].key).toBe('app');
    });

    it('should respect limit', () => {
      trie.insert('a1', 'v', 1);
      trie.insert('a2', 'v', 2);
      trie.insert('a3', 'v', 3);

      const results = trie.autocomplete('a', 2);
      expect(results).toHaveLength(2);
      expect(results[0].key).toBe('a3');
      expect(results[1].key).toBe('a2');
    });

    it('should return empty array for no matches', () => {
      trie.insert('apple', 'fruit');
      expect(trie.autocomplete('ban')).toEqual([]);
    });
  });

  describe('serialization', () => {
    it('should serialize and deserialize correctly', () => {
      trie.insert('apple', 'fruit', 10);
      trie.insert('app', 'app_val', 5);

      const json = trie.toJSON();
      const newTrie = Trie.fromJSON<string>(json);

      expect(newTrie.search('apple')).toBe('fruit');
      expect(newTrie.search('app')).toBe('app_val');

      const results = newTrie.autocomplete('ap');
      expect(results[0].key).toBe('apple');
      expect(results[0].score).toBe(10);
    });
  });
});
