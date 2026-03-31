import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { asyncHandler } from '../utils/asyncHandler';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { username, password } = req.body;
  const result = await AuthService.register(username, password);
  res.status(201).json({
    status: 'success',
    data: result,
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { username, password } = req.body;
  const result = await AuthService.login(username, password);
  res.status(200).json({
    status: 'success',
    data: result,
  });
});
