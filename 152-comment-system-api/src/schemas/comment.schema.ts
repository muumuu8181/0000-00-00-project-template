import { z } from 'zod';

export const createCommentSchema = z.object({
  content: z.string().min(1).max(1000),
  parent_id: z.number().int().optional(),
});

export const updateCommentSchema = z.object({
  content: z.string().min(1).max(1000),
});
