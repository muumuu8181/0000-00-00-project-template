import db from '../db';
import { Comment, CommentWithAuthor } from '../types/comment';
import { AppError } from '../utils/errors';

export class CommentService {
  static create(userId: number, content: string, parentId?: number) {
    // Check parent
    if (parentId) {
      const parent = db.prepare('SELECT id, author_id FROM comments WHERE id = ?').get(parentId) as Comment;
      if (!parent) throw new AppError('Parent comment not found', 404);
    }

    const info = db.prepare('INSERT INTO comments (content, author_id, parent_id) VALUES (?, ?, ?)').run(content, userId, parentId || null);
    const commentId = Number(info.lastInsertRowid);

    // Handle Mentions & Notifications (simplified)
    const mentions = content.match(/@(\w+)/g);
    if (mentions) {
      const uniqueMentions = [...new Set(mentions.map((m) => m.slice(1)))];
      uniqueMentions.forEach((username) => {
        const user = db.prepare('SELECT id FROM users WHERE username = ?').get(username) as { id: number } | undefined;
        if (user && user.id !== userId) {
          db.prepare('INSERT INTO notifications (user_id, type, source_id) VALUES (?, ?, ?)').run(user.id, 'mention', commentId);
        }
      });
    }

    // Reply notification
    if (parentId) {
      const parent = db.prepare('SELECT author_id FROM comments WHERE id = ?').get(parentId) as Comment;
      if (parent && parent.author_id !== userId) {
        db.prepare('INSERT INTO notifications (user_id, type, source_id) VALUES (?, ?, ?)').run(parent.author_id, 'reply', commentId);
      }
    }

    return this.getById(commentId, userId);
  }

  static getById(id: number, userId?: number) {
    const stmt = db.prepare(`
      SELECT c.*, u.username as author_name,
      COALESCE((SELECT SUM(value) FROM votes WHERE comment_id = c.id), 0) as vote_score,
      (SELECT value FROM votes WHERE comment_id = c.id AND user_id = ?) as user_vote
      FROM comments c
      JOIN users u ON c.author_id = u.id
      WHERE c.id = ?
    `);
    return stmt.get(userId || null, id) as CommentWithAuthor;
  }

  static getAll(userId?: number) {
    const stmt = db.prepare(`
      SELECT c.*, u.username as author_name,
      COALESCE((SELECT SUM(value) FROM votes WHERE comment_id = c.id), 0) as vote_score,
      (SELECT value FROM votes WHERE comment_id = c.id AND user_id = ?) as user_vote
      FROM comments c
      JOIN users u ON c.author_id = u.id
      ORDER BY c.created_at ASC
    `);
    const comments = stmt.all(userId || null) as CommentWithAuthor[];
    return this.buildTree(comments);
  }

  static buildTree(comments: CommentWithAuthor[]) {
    const map = new Map<number, CommentWithAuthor>();
    const roots: CommentWithAuthor[] = [];

    comments.forEach((c) => {
      c.children = [];
      map.set(c.id, c);
    });

    comments.forEach((c) => {
      if (c.parent_id) {
        const parent = map.get(c.parent_id);
        if (parent) {
          parent.children?.push(c);
        } else {
          // Parent might be deleted or not fetched? assume root if parent missing for robustness
          roots.push(c);
        }
      } else {
        roots.push(c);
      }
    });
    return roots;
  }

  static update(userId: number, id: number, content: string) {
    const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(id) as Comment;
    if (!comment) throw new AppError('Comment not found', 404);
    if (comment.author_id !== userId) throw new AppError('Unauthorized', 403);
    if (comment.is_deleted) throw new AppError('Cannot update deleted comment', 400);

    db.prepare('UPDATE comments SET content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(content, id);
    return this.getById(id, userId);
  }

  static delete(userId: number, id: number) {
    const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(id) as Comment;
    if (!comment) throw new AppError('Comment not found', 404);
    if (comment.author_id !== userId) throw new AppError('Unauthorized', 403);

    db.prepare('UPDATE comments SET is_deleted = 1 WHERE id = ?').run(id);
    return { message: 'Comment deleted successfully' };
  }
}
