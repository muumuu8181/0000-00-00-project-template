'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import db from './db';
import { randomUUID } from 'crypto';

export interface Article {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string;
  created_at: string;
  updated_at: string;
}

export interface HistoryEntry {
  id: string;
  article_id: string;
  title: string;
  content: string;
  category: string;
  tags: string;
  changed_at: string;
}

export async function getArticles(query?: string, category?: string) {
  let sql = 'SELECT * FROM articles';
  const params: any[] = [];
  const conditions: string[] = [];

  if (query) {
    // Search using FTS
    // Note: FTS5 query syntax is specific. simpler to use a subquery or join if we want full row.
    // However, since we sync rowid, we can join.
    // Or simpler: SELECT * FROM articles WHERE rowid IN (SELECT rowid FROM articles_fts WHERE articles_fts MATCH ?)

    // We'll use a simple LIKE for now if FTS proves complex with standard SQL binding,
    // but we set up FTS, so let's try to use it.
    // "articles_fts MATCH ?"

    conditions.push(`rowid IN (SELECT rowid FROM articles_fts WHERE articles_fts MATCH ?)`);
    params.push(query);
  }

  if (category) {
    conditions.push('category = ?');
    params.push(category);
  }

  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }

  sql += ' ORDER BY updated_at DESC';

  try {
    const stmt = db.prepare(sql);
    const articles = stmt.all(...params) as Article[];
    return articles;
  } catch (error) {
    // If FTS fails (e.g. invalid syntax), fallback to LIKE
    console.error("Search error, falling back to LIKE", error);
    if (query) {
       sql = 'SELECT * FROM articles WHERE (title LIKE ? OR content LIKE ?)';
       const likeQuery = `%${query}%`;
       params.length = 0; // clear
       params.push(likeQuery, likeQuery);
       if (category) {
         sql += ' AND category = ?';
         params.push(category);
       }
       sql += ' ORDER BY updated_at DESC';
       return db.prepare(sql).all(...params) as Article[];
    }
    throw error;
  }
}

export async function getArticle(id: string): Promise<Article | undefined> {
  const stmt = db.prepare('SELECT * FROM articles WHERE id = ?');
  return stmt.get(id) as Article | undefined;
}

export async function createArticle(formData: { title: string; category: string; tags: string; content: string }) {
  const id = randomUUID();
  const stmt = db.prepare(`
    INSERT INTO articles (id, title, content, category, tags)
    VALUES (?, ?, ?, ?, ?)
  `);

  stmt.run(id, formData.title, formData.content, formData.category, formData.tags);

  revalidatePath('/');
  return id;
}

export async function updateArticle(id: string, formData: { title: string; category: string; tags: string; content: string }) {
  const current = await getArticle(id);
  if (!current) throw new Error('Article not found');

  const historyId = randomUUID();

  const transaction = db.transaction(() => {
    // Save to history
    db.prepare(`
      INSERT INTO history (id, article_id, title, content, category, tags, changed_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(historyId, id, current.title, current.content, current.category, current.tags, new Date().toISOString()); // Use ISO string explicitly to match better-sqlite3 expectations if needed, though default was CURRENT_TIMESTAMP in SQL. JS date is safer for consistent ordering.

    // Update article
    db.prepare(`
      UPDATE articles
      SET title = ?, content = ?, category = ?, tags = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(formData.title, formData.content, formData.category, formData.tags, id);
  });

  transaction();
  revalidatePath(`/articles/${id}`);
  revalidatePath('/');
}

export async function getHistory(articleId: string): Promise<HistoryEntry[]> {
  const stmt = db.prepare('SELECT * FROM history WHERE article_id = ? ORDER BY changed_at DESC');
  return stmt.all(articleId) as HistoryEntry[];
}

export async function getRelatedArticles(articleId: string): Promise<Article[]> {
  const current = await getArticle(articleId);
  if (!current) return [];

  const tags = current.tags.split(',').map(t => t.trim()).filter(Boolean);
  if (tags.length === 0) return [];

  // Simple tag matching
  // Construct a query that checks for any of the tags
  // "SELECT * FROM articles WHERE id != ? AND (tags LIKE ? OR tags LIKE ? ...)"
  // This is a basic approximation.

  const placeholders = tags.map(() => 'tags LIKE ?').join(' OR ');
  const sql = `SELECT * FROM articles WHERE id != ? AND (${placeholders}) LIMIT 5`;

  const params = [articleId, ...tags.map(t => `%${t}%`)];

  const stmt = db.prepare(sql);
  return stmt.all(...params) as Article[];
}

export async function getAllCategories(): Promise<string[]> {
  const stmt = db.prepare('SELECT DISTINCT category FROM articles ORDER BY category');
  const rows = stmt.all() as { category: string }[];
  return rows.map(r => r.category);
}
