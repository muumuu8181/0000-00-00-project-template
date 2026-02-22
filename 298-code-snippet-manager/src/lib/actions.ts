'use server';

import db from './db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export interface Snippet {
  id: number;
  title: string;
  code: string;
  language: string;
  tags: string; // Stored as comma separated string
  description: string;
  created_at: string;
}

export async function getSnippets(searchQuery?: string, tag?: string) {
  let query = 'SELECT * FROM snippets';
  const params: any[] = [];

  const conditions: string[] = [];
  if (searchQuery) {
    conditions.push('(title LIKE ? OR description LIKE ? OR tags LIKE ?)');
    params.push(`%${searchQuery}%`, `%${searchQuery}%`, `%${searchQuery}%`);
  }
  if (tag) {
    conditions.push('tags LIKE ?');
    params.push(`%${tag}%`);
  }

  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }

  query += ' ORDER BY created_at DESC';

  const stmt = db.prepare(query);
  return stmt.all(...params) as Snippet[];
}

export async function getSnippetById(id: number) {
  const stmt = db.prepare('SELECT * FROM snippets WHERE id = ?');
  return stmt.get(id) as Snippet | undefined;
}

export async function createSnippet(prevState: any, formData: FormData) {
  try {
    const title = formData.get('title') as string;
    const code = formData.get('code') as string;
    const language = formData.get('language') as string;
    const tags = formData.get('tags') as string;
    const description = formData.get('description') as string;

    if (!title || !code || !language) {
      return { message: 'Missing required fields' };
    }

    const stmt = db.prepare(`
      INSERT INTO snippets (title, code, language, tags, description)
      VALUES (?, ?, ?, ?, ?)
    `);

    stmt.run(title, code, language, tags, description);
  } catch (e) {
    return { message: 'Failed to create snippet' };
  }

  revalidatePath('/');
  redirect('/');
}

export async function updateSnippet(id: number, prevState: any, formData: FormData) {
  try {
    const title = formData.get('title') as string;
    const code = formData.get('code') as string;
    const language = formData.get('language') as string;
    const tags = formData.get('tags') as string;
    const description = formData.get('description') as string;

    if (!title || !code || !language) {
      return { message: 'Missing required fields' };
    }

    const stmt = db.prepare(`
      UPDATE snippets
      SET title = ?, code = ?, language = ?, tags = ?, description = ?
      WHERE id = ?
    `);

    stmt.run(title, code, language, tags, description, id);
  } catch (e) {
    return { message: 'Failed to update snippet' };
  }

  revalidatePath('/');
  redirect('/');
}

export async function deleteSnippet(id: number) {
  const stmt = db.prepare('DELETE FROM snippets WHERE id = ?');
  stmt.run(id);
  revalidatePath('/');
}
