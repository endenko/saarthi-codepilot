import cors from 'cors';
import express, { ErrorRequestHandler, Express } from 'express';
import helmet from 'helmet';
import { AppConfig } from '../config/env';
import { captureBackendException } from '../services/monitoring/sentry';
import { AppError } from '../utils/errors';
import { Logger, redactSecrets } from '../utils/logger';

function isAllowedOrigin(origin: string, allowlist: string[]): boolean {
  for (const pattern of allowlist) {
    if (pattern === '*') return true;
    if (pattern.endsWith('*')) {
      const prefix = pattern.slice(0, -1);
      if (origin.startsWith(prefix)) return true;
    } else if (origin === pattern) {
      return true;
    }
  }
  return false;
}

/**
 * Step 12: Applies Helmet security headers, strict CORS allowlist (VS Code webviews,
 * Replit, GitHub Codespaces/github.dev), and bounded JSON parsing with rawBody capture
 * for webhook HMAC verification.
 */
export function applySecurityMiddleware(app: Express, config: AppConfig): void {
  app.disable('x-powered-by');
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          workerSrc: ["'self'"],
          styleSrc: ["'self'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
          frameAncestors: ["'none'"],
        },
      },
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  // Scoped CSP for isolated JS sandbox worker (no network/DOM, allows Function execution)
  app.use('/sandbox-worker.js', (_req, res, next) => {
    res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self' 'unsafe-eval'");
    next();
  });

  app.use(
    cors({
      origin: (origin, callback) => {
        // Non-browser clients (VS Code Node extension host, curl, server-to-server) send no Origin
        if (!origin || isAllowedOrigin(origin, config.corsOriginsList)) {
          callback(null, true);
          return;
        }
        callback(new AppError(403, 'CORS_ORIGIN_DENIED', 'Origin not allowed by CORS policy'));
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-Client-Id',
        'Idempotency-Key',
        'X-Saarthi-Signature',
      ],
      exposedHeaders: [
        'RateLimit-Limit',
        'RateLimit-Remaining',
        'RateLimit-Reset',
        'Retry-After',
        'X-Saarthi-Tier',
      ],
      maxAge: 600,
    })
  );

  app.use(
    express.json({
      limit: '100kb',
      verify: (req, _res, buf) => {
        (req as express.Request).rawBody = buf.toString('utf8');
      },
    })
  );
}

export function createErrorHandler(logger: Logger): ErrorRequestHandler {
  return (err, _req, res, _next) => {
    if (err instanceof AppError) {
      res.status(err.statusCode).json(err.toPayload());
      return;
    }

    if (
      err instanceof SyntaxError &&
      typeof (err as { status?: number }).status === 'number' &&
      (err as { status?: number }).status === 400
    ) {
      res.status(400).json({
        error: {
          code: 'INVALID_JSON',
          message: 'Request body must be valid JSON',
        },
      });
      return;
    }

    const safeMessage =
      err instanceof Error ? redactSecrets(err.message) : 'Unexpected error';
    logger.error('Unhandled request error', { reason: safeMessage });
    captureBackendException(err, {
      method: _req.method,
      path: _req.path,
    });

    res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected internal error occurred',
      },
    });
  };
}
