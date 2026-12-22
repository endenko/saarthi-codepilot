import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  CORS_ORIGINS: z
    .string()
    .default('https://replit.com,https://github.dev,vscode-webview://*,http://localhost:*,http://127.0.0.1:*'),

  DATABASE_PROVIDER: z.enum(['auto', 'firebase', 'supabase', 'memory']).default('auto'),

  // Firebase Cloud Firestore (Primary NoSQL Database)
  FIREBASE_PROJECT_ID: z.string().optional().default(''),
  FIREBASE_CLIENT_EMAIL: z.string().optional().default(''),
  FIREBASE_PRIVATE_KEY: z.string().optional().default(''),
  FIRESTORE_EMULATOR_HOST: z.string().optional().default(''),

  // Supabase / PostgreSQL (Optional Relational Database)
  SUPABASE_URL: z.string().url().optional().or(z.literal('')),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().default(''),

  // AI Providers (Groq Primary + Gemini Fallback)
  GROQ_API_KEY: z.string().optional().default(''),
  GROQ_MODEL: z.string().default('llama-3.3-70b-versatile'),
  GEMINI_API_KEY: z.string().optional().default(''),
  GEMINI_MODEL: z.string().default('gemini-2.5-flash'),
  AI_REQUEST_TIMEOUT_MS: z.coerce.number().int().min(500).max(60000).default(12000),
  ENABLE_LOCAL_AI_FALLBACK: z
    .string()
    .optional()
    .default('false')
    .transform((v) => v.toLowerCase() === 'true'),

  // Authentication / JWT
  JWT_SECRET: z
    .string()
    .min(16, 'JWT_SECRET must be at least 16 characters')
    .default('dev-only-saarthi-codepilot-secret-change-in-production'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  JWT_ISSUER: z.string().default('saarthi-codepilot-api'),
  JWT_AUDIENCE: z.string().default('saarthi-codepilot-clients'),

  // Redis Rate Limiting
  REDIS_URL: z.string().optional().default(''),
  FREE_DAILY_LIMIT: z.coerce.number().int().min(1).max(1000).default(3),

  // Karya Saarthi CRM Webhook & Welcome Email
  KARYA_SAARTHI_CRM_WEBHOOK_URL: z.string().url().optional().or(z.literal('')),
  KARYA_SAARTHI_CRM_API_KEY: z.string().optional().default(''),
  CRM_WEBHOOK_SECRET: z.string().optional().default(''),
  CRM_TIMEOUT_MS: z.coerce.number().int().min(500).max(30000).default(8000),
  RESEND_API_KEY: z.string().optional().default(''),
  WELCOME_EMAIL_FROM: z.string().default('Saarthi CodePilot <codepilot@karyasaarthi.com>'),

  // Step 30: Sentry Monitoring
  SENTRY_DSN: z.string().url().optional().or(z.literal('')),
  SENTRY_ENVIRONMENT: z.string().optional().default(''),
});

export type AppConfig = z.infer<typeof EnvSchema> & {
  corsOriginsList: string[];
};

export function loadConfig(source: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = EnvSchema.parse(source);

  if (
    parsed.NODE_ENV === 'production' &&
    parsed.JWT_SECRET.startsWith('dev-only-')
  ) {
    throw new Error('Production deployment requires a secure JWT_SECRET.');
  }

  const corsOriginsList = parsed.CORS_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return {
    ...parsed,
    corsOriginsList,
  };
}
