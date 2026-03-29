import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getSnippets, addSnippet, deleteSnippet, getSnippet } from '../src/utils/storage';
import { LocalStorage } from '@raycast/api';

describe('Storage Logic', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('getSnippets', () => {
    it('should return empty array if no snippets', async () => {
      vi.spyOn(LocalStorage, 'getItem').mockResolvedValue(undefined);
      const snippets = await getSnippets();
      expect(snippets).toEqual([]);
    });

    it('should return snippets from local storage', async () => {
      const mockSnippets = [{ id: '1', title: 'Test', content: 'Content', tags: [], variables: [], createdAt: 0, updatedAt: 0 }];
      vi.spyOn(LocalStorage, 'getItem').mockResolvedValue(JSON.stringify(mockSnippets));
      const snippets = await getSnippets();
      expect(snippets).toEqual(mockSnippets);
    });

    it('should handle JSON parse error', async () => {
      vi.spyOn(LocalStorage, 'getItem').mockResolvedValue('invalid json');
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const snippets = await getSnippets();
      expect(snippets).toEqual([]);
      expect(errorSpy).toHaveBeenCalled();
    });
  });

  describe('addSnippet', () => {
    it('should add a new snippet', async () => {
      vi.spyOn(LocalStorage, 'getItem').mockResolvedValue(undefined);
      const setItemSpy = vi.spyOn(LocalStorage, 'setItem').mockResolvedValue(undefined);

      const newSnippet = { id: '1', title: 'New', content: 'Content', tags: [], variables: [], createdAt: 0, updatedAt: 0 };
      await addSnippet(newSnippet);

      expect(setItemSpy).toHaveBeenCalledWith('snippets', JSON.stringify([newSnippet]));
    });

    it('should update an existing snippet', async () => {
      const existingSnippet = { id: '1', title: 'Old', content: 'Content', tags: [], variables: [], createdAt: 0, updatedAt: 0 };
      vi.spyOn(LocalStorage, 'getItem').mockResolvedValue(JSON.stringify([existingSnippet]));
      const setItemSpy = vi.spyOn(LocalStorage, 'setItem').mockResolvedValue(undefined);

      const updatedSnippet = { ...existingSnippet, title: 'Updated' };
      await addSnippet(updatedSnippet);

      expect(setItemSpy).toHaveBeenCalledWith('snippets', JSON.stringify([updatedSnippet]));
    });
  });

  describe('deleteSnippet', () => {
    it('should remove a snippet by id', async () => {
      const snippet1 = { id: '1', title: '1', content: '', tags: [], variables: [], createdAt: 0, updatedAt: 0 };
      const snippet2 = { id: '2', title: '2', content: '', tags: [], variables: [], createdAt: 0, updatedAt: 0 };
      vi.spyOn(LocalStorage, 'getItem').mockResolvedValue(JSON.stringify([snippet1, snippet2]));
      const setItemSpy = vi.spyOn(LocalStorage, 'setItem').mockResolvedValue(undefined);

      await deleteSnippet('1');

      expect(setItemSpy).toHaveBeenCalledWith('snippets', JSON.stringify([snippet2]));
    });
  });

  describe('getSnippet', () => {
    it('should return a snippet by id', async () => {
      const snippet = { id: '1', title: 'Test', content: '', tags: [], variables: [], createdAt: 0, updatedAt: 0 };
      vi.spyOn(LocalStorage, 'getItem').mockResolvedValue(JSON.stringify([snippet]));

      const found = await getSnippet('1');
      expect(found).toEqual(snippet);
    });

    it('should return undefined if not found', async () => {
      vi.spyOn(LocalStorage, 'getItem').mockResolvedValue(JSON.stringify([]));
      const found = await getSnippet('1');
      expect(found).toBeUndefined();
    });
  });
});
