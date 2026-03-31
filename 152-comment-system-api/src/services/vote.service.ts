import db from '../db';
import { AppError } from '../utils/errors';

export class VoteService {
  static async vote(userId: number, commentId: number, value: number) {
    if (![1, -1].includes(value)) {
      throw new AppError('Invalid vote value', 400);
    }

    const existingVote = db.prepare('SELECT value FROM votes WHERE user_id = ? AND comment_id = ?').get(userId, commentId) as { value: number } | undefined;

    if (existingVote) {
      if (existingVote.value === value) {
        // Toggle off
        db.prepare('DELETE FROM votes WHERE user_id = ? AND comment_id = ?').run(userId, commentId);
        return { message: 'Vote removed' };
      } else {
        // Change vote
        db.prepare('UPDATE votes SET value = ? WHERE user_id = ? AND comment_id = ?').run(value, userId, commentId);
        return { message: 'Vote updated' };
      }
    } else {
      // New vote
      db.prepare('INSERT INTO votes (user_id, comment_id, value) VALUES (?, ?, ?)').run(userId, commentId, value);
      return { message: 'Vote recorded' };
    }
  }
}
