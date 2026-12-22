import { Router } from 'express';
import { AppConfig } from '../config/env';
import { DataStore } from '../db/repositories';
import { AIOrchestrator } from '../services/ai/aiOrchestrator';
import { RateLimitStore } from '../services/cache/redisClient';

export interface DashboardRouterDeps {
  config: AppConfig;
  store: DataStore;
  rateLimitStore: RateLimitStore;
  aiOrchestrator: AIOrchestrator;
}

/**
 * Exposes live overview telemetry, recent sanitized code logs, and synced
 * Karya Saarthi CRM leads for the localhost Saarthi CodePilot Web Studio.
 */
export function createDashboardRouter({
  config,
  store,
  rateLimitStore,
  aiOrchestrator,
}: DashboardRouterDeps): Router {
  const router = Router();

  router.get('/overview', async (_req, res, next) => {
    try {
      const [stats, recentLogs, recentLeads, recentFeedback] = await Promise.all([
        store.getDashboardStats(),
        store.listRecentCodeLogs(15),
        store.listCRMLeads(20),
        store.listRecentFeedback(20),
      ]);

      res.status(200).json({
        storage: {
          activeProvider: store.mode,
          firebaseProjectId: config.FIREBASE_PROJECT_ID || 'saarthi-codepilot-dev',
          emulatorHost: config.FIRESTORE_EMULATOR_HOST || null,
          collections: ['users', 'code_logs', 'crm_leads', 'feedback', 'crm_idempotency', 'user_emails'],
          securityRulesFile: 'firestore.rules',
        },
        rateLimiter: {
          mode: rateLimitStore.mode,
          freeDailyLimit: config.FREE_DAILY_LIMIT,
        },
        ai: {
          providers: aiOrchestrator.getProviderStatus(),
          primaryModel: config.GROQ_MODEL,
          fallbackModel: config.GEMINI_MODEL,
          localDemoFallbackEnabled: config.ENABLE_LOCAL_AI_FALLBACK,
        },
        monitoring: {
          sentryConfigured: Boolean(config.SENTRY_DSN),
          privacyPolicyPath: '/privacy',
        },
        stats,
        recentLogs,
        recentLeads,
        recentFeedback,
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/leads', async (_req, res, next) => {
    try {
      const leads = await store.listCRMLeads(50);
      res.status(200).json({
        data: leads,
        total: leads.length,
        storage: store.mode,
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
