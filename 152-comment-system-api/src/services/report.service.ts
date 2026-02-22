import db from '../db';
import { AppError } from '../utils/errors';

export class ReportService {
  static async report(userId: number, commentId: number, reason: string) {
    const comment = db.prepare('SELECT id FROM comments WHERE id = ?').get(commentId);
    if (!comment) throw new AppError('Comment not found', 404);

    db.prepare('INSERT INTO reports (comment_id, reporter_id, reason) VALUES (?, ?, ?)').run(commentId, userId, reason);
    return { message: 'Report submitted' };
  }
}
