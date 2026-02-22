import db from '../db';
import bcrypt from 'bcryptjs';
import jwt, { Secret, SignOptions } from 'jsonwebtoken';
import { User } from '../types/user';
import { AppError } from '../utils/errors';
import { config } from '../config';

export class AuthService {
  static async register(username: string, password: string): Promise<{ token: string; user: { id: number; username: string } }> {
    const existingUser = db.prepare('SELECT id FROM users WHERE username = ?').get(username) as User | undefined;
    if (existingUser) {
      throw new AppError('Username already exists', 400);
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const info = db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)').run(username, passwordHash);
    const userId = Number(info.lastInsertRowid);

    const secret: Secret = config.jwtSecret;
    const options: SignOptions = { expiresIn: config.jwtExpiresIn as any };
    const token = jwt.sign({ id: userId, username }, secret, options);

    return { token, user: { id: userId, username } };
  }

  static async login(username: string, password: string): Promise<{ token: string; user: { id: number; username: string } }> {
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as User | undefined;
    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      throw new AppError('Invalid credentials', 401);
    }

    const secret: Secret = config.jwtSecret;
    const options: SignOptions = { expiresIn: config.jwtExpiresIn as any };
    const token = jwt.sign({ id: user.id, username: user.username }, secret, options);

    return { token, user: { id: user.id, username: user.username } };
  }
}
