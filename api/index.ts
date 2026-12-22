import { createApp } from '../backend-api/src/app';

if (process.env.VERCEL && !process.env.ENABLE_LOCAL_AI_FALLBACK) {
  process.env.ENABLE_LOCAL_AI_FALLBACK = 'true';
}

if (process.env.VERCEL && !process.env.JWT_SECRET) {
  process.env.JWT_SECRET =
    'saarthi-codepilot-vercel-runtime-secret-set-env-var-in-dashboard';
}

const { app } = createApp();

export default app;
