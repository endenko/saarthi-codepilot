import express, { Express } from 'express';
import fs from 'fs';
import path from 'path';
import { AppConfig, loadConfig } from './config/env';
import { createFirestoreClient } from './db/firebaseClient';
import { FirestoreDataStore } from './db/firestoreRepository';
import {
  DataStore,
  InMemoryDataStore,
  SupabaseDataStore,
} from './db/repositories';
import { createSupabaseClient } from './db/supabaseClient';
import {
  applySecurityMiddleware,
  createErrorHandler,
} from './middleware/security';
import { createAuthRouter } from './routes/authRoutes';
import { createCodeRouter } from './routes/codeRoutes';
import { createDashboardRouter } from './routes/dashboardRoutes';
import { createFeedbackRouter } from './routes/feedbackRoutes';
import { createWebhookRouter } from './routes/webhookRoutes';
import { AIOrchestrator } from './services/ai/aiOrchestrator';
import { GeminiProvider, GroqProvider } from './services/ai/providers';
import { JwtService } from './services/auth/jwtService';
import {
  createRateLimitStore,
  RateLimitStore,
} from './services/cache/redisClient';
import { CRMService } from './services/crm/crmService';
import { initSentry, isSentryEnabled } from './services/monitoring/sentry';
import { createLogger, Logger } from './utils/logger';

export interface AppDependencies {
  config?: AppConfig;
  store?: DataStore;
  rateLimitStore?: RateLimitStore;
  aiOrchestrator?: AIOrchestrator;
  crmService?: CRMService;
  jwtService?: JwtService;
  logger?: Logger;
}

export interface BuiltApp {
  app: Express;
  config: AppConfig;
  store: DataStore;
  rateLimitStore: RateLimitStore;
  logger: Logger;
}

function resolveDataStore(config: AppConfig, logger: Logger): DataStore {
  if (config.DATABASE_PROVIDER === 'memory') {
    return new InMemoryDataStore();
  }

  if (config.DATABASE_PROVIDER === 'firebase' || config.DATABASE_PROVIDER === 'auto') {
    const firestore = createFirestoreClient(config);
    if (firestore) {
      logger.info('Connected to Firebase Cloud Firestore', {
        projectId: config.FIREBASE_PROJECT_ID || 'saarthi-codepilot-dev',
        emulator: Boolean(config.FIRESTORE_EMULATOR_HOST),
      });
      return new FirestoreDataStore(firestore);
    }
    if (config.DATABASE_PROVIDER === 'firebase') {
      logger.warn(
        'DATABASE_PROVIDER=firebase requested without credentials/emulator; falling back to InMemoryDataStore'
      );
      return new InMemoryDataStore();
    }
  }

  if (config.DATABASE_PROVIDER === 'supabase' || config.DATABASE_PROVIDER === 'auto') {
    const supabaseClient = createSupabaseClient(config);
    if (supabaseClient) {
      logger.info('Connected to Supabase PostgreSQL');
      return new SupabaseDataStore(supabaseClient);
    }
  }

  return new InMemoryDataStore();
}

export function createApp(deps: AppDependencies = {}): BuiltApp {
  const config = deps.config ?? loadConfig();
  const logger = deps.logger ?? createLogger(config.NODE_ENV === 'test');
  initSentry(config, logger);

  const store: DataStore = deps.store ?? resolveDataStore(config, logger);
  const rateLimitStore = deps.rateLimitStore ?? createRateLimitStore(config, logger);
  const jwtService = deps.jwtService ?? new JwtService(config);
  const aiOrchestrator =
    deps.aiOrchestrator ??
    new AIOrchestrator(
      new GroqProvider(config),
      new GeminiProvider(config),
      logger,
      config.ENABLE_LOCAL_AI_FALLBACK
    );
  const crmService = deps.crmService ?? new CRMService(config, store, logger);

  const app = express();
  applySecurityMiddleware(app, config);

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'saarthi-codepilot-backend',
      storage: store.mode,
      firebaseProjectId: config.FIREBASE_PROJECT_ID || 'saarthi-codepilot-dev',
      rateLimiter: rateLimitStore.mode,
      aiProviders: aiOrchestrator.getProviderStatus(),
      localDemoFallback: config.ENABLE_LOCAL_AI_FALLBACK,
      freeDailyLimit: config.FREE_DAILY_LIMIT,
      sentryEnabled: isSentryEnabled(),
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', createAuthRouter({ store, jwtService, crmService }));
  app.use(
    '/api/code',
    createCodeRouter({
      store,
      aiOrchestrator,
      jwtService,
      rateLimitStore,
      freeDailyLimit: config.FREE_DAILY_LIMIT,
      logger,
    })
  );
  app.use(
    '/api/webhooks',
    createWebhookRouter({ config, store, jwtService, crmService })
  );
  app.use('/api/feedback', createFeedbackRouter({ store, jwtService }));
  app.use(
    '/api/dashboard',
    createDashboardRouter({ config, store, rateLimitStore, aiOrchestrator })
  );

  // Serve Saarthi CodePilot Web Studio static application & Privacy Policy on localhost
  const webStudioDir = path.resolve(__dirname, '..', '..', 'web-studio');
  if (fs.existsSync(webStudioDir)) {
    app.use(express.static(webStudioDir));
    app.get('/', (_req, res) => {
      res.sendFile(path.join(webStudioDir, 'index.html'));
    });
    app.get(['/privacy', '/privacy-policy'], (_req, res) => {
      res.sendFile(path.join(webStudioDir, 'privacy.html'));
    });
  }

  app.use('/api', (_req, res) => {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: 'Requested endpoint does not exist',
      },
    });
  });

  app.use((_req, res) => {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: 'Requested resource does not exist',
      },
    });
  });

  app.use(createErrorHandler(logger));

  return { app, config, store, rateLimitStore, logger };
}
