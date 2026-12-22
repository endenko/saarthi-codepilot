import { Router } from 'express';
import { DataStore } from '../db/repositories';
import { createOptionalAuthMiddleware } from '../middleware/auth';
import { JwtService } from '../services/auth/jwtService';
import { FeedbackInputSchema } from '../types/contracts';
import { ValidationError } from '../utils/errors';
import { sanitizePlainText } from '../utils/sanitizer';

export interface FeedbackRouterDeps {
  store: DataStore;
  jwtService: JwtService;
}

/**
 * Step 30: In-extension & Web Studio developer feedback loop.
 * Persists sanitized ratings, categories, and reviews across Firebase Firestore,
 * Supabase PostgreSQL, or local in-memory storage.
 */
export function createFeedbackRouter({ store, jwtService }: FeedbackRouterDeps): Router {
  const router = Router();
  const optionalAuth = createOptionalAuthMiddleware(jwtService);

  router.post('/', optionalAuth, async (req, res, next) => {
    try {
      const parsed = FeedbackInputSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ValidationError('Invalid feedback submission', parsed.error.flatten());
      }

      const cleanMessage = sanitizePlainText(parsed.data.message);
      if (cleanMessage.length < 3) {
        throw new ValidationError('Feedback message must contain at least 3 readable characters');
      }

      const record = await store.createFeedback({
        userId: req.authUser?.sub ?? null,
        rating: parsed.data.rating,
        category: parsed.data.category,
        message: cleanMessage,
        platform: parsed.data.platform,
      });

      res.status(201).json({
        feedback: record,
        message: 'Thank you for helping improve Saarthi CodePilot!',
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/', async (_req, res, next) => {
    try {
      const items = await store.listRecentFeedback(30);
      res.status(200).json({
        data: items,
        total: items.length,
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
