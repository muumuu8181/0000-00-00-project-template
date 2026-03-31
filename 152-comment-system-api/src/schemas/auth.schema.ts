import { z } from 'zod';

export const registerSchema = z.object({
  username: z.string().min(3).max(20).regex(/^[a-zA-Z0-9_]+$/, 'Username must be alphanumeric'),
  password: z.string().min(6).max(100),
});

export const loginSchema = z.object({
  username: z.string(),
  password: z.string(),
});
