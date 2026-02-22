import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { validate } from '../middleware/validation';
import { rbacService } from '../services/rbacService';
import { AppError } from '../utils/AppError';

const router = Router();

const loginSchema = z.object({
  body: z.object({
    username: z.string(),
    password: z.string(),
  }),
});

router.post('/login', validate(loginSchema), (req, res, next) => {
  const { username, password } = req.body;
  const user = rbacService.getUserByUsername(username);

  if (!user || user.password_hash !== password) {
    return next(new AppError('Invalid credentials', 401));
  }

  const token = jwt.sign(
    { id: user.id, username: user.username },
    process.env.JWT_SECRET || 'secret',
    {
      expiresIn: '1h',
    },
  );

  res.json({ token });
});

export default router;
