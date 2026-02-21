import { LocalStorage } from '@raycast/api';
import { Snippet } from '../types';

const SNIPPETS_KEY = 'snippets';

export async function getSnippets(): Promise<Snippet[]> {
  const data = await LocalStorage.getItem<string>(SNIPPETS_KEY);
  if (!data) {
    return [];
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    console.error('Failed to parse snippets', e);
    return [];
  }
}

export async function saveSnippets(snippets: Snippet[]): Promise<void> {
  await LocalStorage.setItem(SNIPPETS_KEY, JSON.stringify(snippets));
}

export async function addSnippet(snippet: Snippet): Promise<void> {
  const snippets = await getSnippets();
  const existingIndex = snippets.findIndex((s) => s.id === snippet.id);
  if (existingIndex >= 0) {
    snippets[existingIndex] = snippet;
  } else {
    snippets.push(snippet);
  }
  await saveSnippets(snippets);
}

export async function deleteSnippet(id: string): Promise<void> {
  const snippets = await getSnippets();
  const filtered = snippets.filter((s) => s.id !== id);
  await saveSnippets(filtered);
}

export async function getSnippet(id: string): Promise<Snippet | undefined> {
  const snippets = await getSnippets();
  return snippets.find((s) => s.id === id);
}
