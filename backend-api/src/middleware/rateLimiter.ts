import { NextFunction, Request, Response } from 'express';
import { RateLimitStore } from '../services/cache/redisClient';
import { RateLimitError } from '../utils/errors';
import { hashClientFingerprint } from '../utils/sanitizer';

/**
 * Step 9: Enforces 3 free requests/day for non-logged-in users using Redis.
 * Logged-in Karya Saarthi users (valid JWT) unlock unlimited AI fixes.
 */
export function createFreeTierRateLimiter(
  store: RateLimitStore,
  dailyLimit: number
) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (req.authUser) {
        res.setHeader('X-Saarthi-Tier', 'authenticated-unlimited');
        next();
        return;
      }

      const clientIdHeader = req.header('x-client-id')?.trim();
      const rawIdentity =
        clientIdHeader ||
        `${req.ip || 'unknown'}:${req.header('user-agent') || 'unknown'}`;
      const fingerprint = hashClientFingerprint(rawIdentity);
      req.clientFingerprint = fingerprint;

      const quota = await store.consumeDailyQuota(fingerprint, dailyLimit);
      req.rateLimit = quota;

      res.setHeader('RateLimit-Limit', String(quota.limit));
      res.setHeader('RateLimit-Remaining', String(quota.remaining));
      res.setHeader('RateLimit-Reset', quota.resetAt);

      if (!quota.allowed) {
        res.setHeader('Retry-After', String(quota.retryAfterSeconds));
        next(new RateLimitError(quota.resetAt, quota.retryAfterSeconds, quota.limit));
        return;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
