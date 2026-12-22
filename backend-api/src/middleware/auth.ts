import { NextFunction, Request, Response } from 'express';
import { JwtService } from '../services/auth/jwtService';
import { UnauthorizedError } from '../utils/errors';

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header) return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

/**
 * Attaches `req.authUser` if a valid Bearer JWT is supplied; allows unauthenticated
 * requests to proceed as anonymous (subject to the 3/day free rate limit).
 */
export function createOptionalAuthMiddleware(jwtService: JwtService) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const token = extractBearerToken(req);
    if (!token) {
      next();
      return;
    }

    try {
      req.authUser = jwtService.verifyAccessToken(token);
      next();
    } catch (error) {
      next(error);
    }
  };
}

/**
 * Enforces a valid Bearer JWT; rejects unauthenticated requests with 401.
 */
export function createRequireAuthMiddleware(jwtService: JwtService) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const token = extractBearerToken(req);
    if (!token) {
      next(new UnauthorizedError('Missing Bearer authentication token'));
      return;
    }

    try {
      req.authUser = jwtService.verifyAccessToken(token);
      next();
    } catch (error) {
      next(error);
    }
  };
}
