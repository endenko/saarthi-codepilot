import { Router } from 'express';
import { DataStore } from '../db/repositories';
import {
  createOptionalAuthMiddleware,
  createRequireAuthMiddleware,
} from '../middleware/auth';
import { createFreeTierRateLimiter } from '../middleware/rateLimiter';
import { AIOrchestrator } from '../services/ai/aiOrchestrator';
import { JwtService } from '../services/auth/jwtService';
import { RateLimitStore } from '../services/cache/redisClient';
import {
  CodeAnalyzeInputSchema,
  PaginationQuerySchema,
} from '../types/contracts';
import { ValidationError } from '../utils/errors';
import { Logger } from '../utils/logger';
import {
  classifyErrorType,
  sanitizeCodeInput,
  sanitizePlainText,
} from '../utils/sanitizer';

export interface CodeRouterDeps {
  store: DataStore;
  aiOrchestrator: AIOrchestrator;
  jwtService: JwtService;
  rateLimitStore: RateLimitStore;
  freeDailyLimit: number;
  logger: Logger;
}

/**
 * Step 6: POST /api/code/analyze (and GET /api/code/logs for authenticated history).
 * Validates input, applies Redis 3/day rate limit for non-logged-in users,
 * sanitises code/error against injection & secret leakage, invokes Groq->Gemini
 * fallback orchestrator, and persists sanitized telemetry in Code_Logs.
 */
export function createCodeRouter({
  store,
  aiOrchestrator,
  jwtService,
  rateLimitStore,
  freeDailyLimit,
  logger,
}: CodeRouterDeps): Router {
  const router = Router();
  const optionalAuth = createOptionalAuthMiddleware(jwtService);
  const requireAuth = createRequireAuthMiddleware(jwtService);
  const freeTierLimiter = createFreeTierRateLimiter(rateLimitStore, freeDailyLimit);

  router.post('/analyze', optionalAuth, freeTierLimiter, async (req, res, next) => {
    try {
      const parsed = CodeAnalyzeInputSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ValidationError('Invalid code analysis payload', parsed.error.flatten());
      }

      const sanitized = sanitizeCodeInput(parsed.data.code, parsed.data.errorMessage);
      const safeFilename = parsed.data.filename
        ? sanitizePlainText(parsed.data.filename)
        : undefined;
      const errorType = classifyErrorType(sanitized.errorMessage, parsed.data.mode);

      const aiResult = await aiOrchestrator.analyze({
        code: sanitized.code,
        errorMessage: sanitized.errorMessage,
        language: parsed.data.language,
        mode: parsed.data.mode,
        filename: safeFilename,
      });

      try {
        await store.createCodeLog({
          userId: req.authUser?.sub ?? null,
          clientFingerprint: req.clientFingerprint ?? null,
          language: parsed.data.language,
          mode: parsed.data.mode,
          codeSnippet: sanitized.code,
          errorMessage: sanitized.errorMessage || null,
          errorType,
          aiProvider: aiResult.provider,
          fallbackUsed: aiResult.fallbackUsed,
          aiResponse: aiResult.output,
          latencyMs: aiResult.latencyMs,
        });
      } catch (logError) {
        logger.warn('Failed to persist code_logs entry; continuing response', {
          reason: logError instanceof Error ? logError.message : 'db_error',
        });
      }

      res.status(200).json({
        explanation: aiResult.output.explanation,
        fixed_code: aiResult.output.fixed_code,
        best_practice: aiResult.output.best_practice,
        meta: {
          provider: aiResult.provider,
          fallbackUsed: aiResult.fallbackUsed,
          errorType,
          latencyMs: aiResult.latencyMs,
          remainingFreeRequests: req.authUser ? null : (req.rateLimit?.remaining ?? 0),
          authenticated: Boolean(req.authUser),
          secretsRedacted: sanitized.hadSecretsRedacted,
        },
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/logs', requireAuth, async (req, res, next) => {
    try {
      const parsed = PaginationQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        throw new ValidationError('Invalid pagination query', parsed.error.flatten());
      }

      const result = await store.listCodeLogsByUser(
        req.authUser!.sub,
        parsed.data.page,
        parsed.data.pageSize
      );
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
