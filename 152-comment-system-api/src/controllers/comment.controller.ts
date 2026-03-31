import { Request, Response } from 'express';
import { CommentService } from '../services/comment.service';
import { VoteService } from '../services/vote.service';
import { ReportService } from '../services/report.service';
import { asyncHandler } from '../utils/asyncHandler';

export const createComment = asyncHandler(async (req: Request, res: Response) => {
  const { content, parent_id } = req.body;
  const userId = req.user!.id;
  const comment = CommentService.create(userId, content, parent_id);
  res.status(201).json({ status: 'success', data: comment });
});

export const getComments = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?.id;
  const comments = CommentService.getAll(userId);
  res.status(200).json({ status: 'success', data: comments });
});

export const updateComment = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { content } = req.body;
  const userId = req.user!.id;
  const comment = CommentService.update(userId, Number(id), content);
  res.status(200).json({ status: 'success', data: comment });
});

export const deleteComment = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.user!.id;
  CommentService.delete(userId, Number(id));
  res.status(200).json({ status: 'success', message: 'Comment deleted' });
});

export const voteComment = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { value } = req.body;
  const userId = req.user!.id;
  const result = await VoteService.vote(userId, Number(id), value);
  res.status(200).json({ status: 'success', ...result });
});

export const reportComment = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { reason } = req.body;
  const userId = req.user!.id;
  const result = await ReportService.report(userId, Number(id), reason);
  res.status(201).json({ status: 'success', ...result });
});
