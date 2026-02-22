import { z } from 'zod';

export const voteSchema = z.object({
  value: z.number().int().refine((val) => [1, -1].includes(val), "Value must be 1 or -1"),
});

export const reportSchema = z.object({
  reason: z.string().min(1).max(255),
});
