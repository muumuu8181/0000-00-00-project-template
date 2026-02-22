import { RateLimiterMemory } from 'rate-limiter-flexible';
import { Request, Response, NextFunction } from 'express';
import { config } from '../config';
import { AppError } from '../utils/errors';

// Global IP-based limiter
const globalRateLimiter = new RateLimiterMemory({
  points: config.rateLimitMaxRequests * 5, // Higher limit for IP
  duration: config.rateLimitWindowMs / 1000,
});

export const globalRateLimitMiddleware = (req: Request, res: Response, next: NextFunction) => {
  globalRateLimiter.consume(req.ip || 'unknown')
    .then(() => {
      next();
    })
    .catch(() => {
      next(new AppError('Too many requests from this IP', 429));
    });
};

// User-based limiter (applied after auth)
const userRateLimiter = new RateLimiterMemory({
  points: config.rateLimitMaxRequests,
  duration: config.rateLimitWindowMs / 1000,
});

export const userRateLimitMiddleware = (req: Request, res: Response, next: NextFunction) => {
  if (req.user) {
    userRateLimiter.consume(String(req.user.id))
      .then(() => {
        next();
      })
      .catch(() => {
        next(new AppError('User rate limit exceeded', 429));
      });
  } else {
    next();
  }
};
