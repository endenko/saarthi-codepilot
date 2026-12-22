import { AuthTokenClaims } from '../services/auth/jwtService';
import { DailyRateLimitResult } from '../services/cache/redisClient';

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthTokenClaims;
      rateLimit?: DailyRateLimitResult;
      clientFingerprint?: string;
      rawBody?: string;
    }
  }
}

export {};
