import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../../src/app';
import { loadConfig } from '../../src/config/env';
import { InMemoryDataStore } from '../../src/db/repositories';
import { AIOrchestrator } from '../../src/services/ai/aiOrchestrator';
import { AIProvider } from '../../src/services/ai/providers';
import { InMemoryRateLimitStore } from '../../src/services/cache/redisClient';
import { CRMService, signWebhookPayload } from '../../src/services/crm/crmService';
import {
  CRM_LEAD_INTEREST,
  CRM_LEAD_SOURCE,
  WELCOME_EMAIL_COPY,
} from '../../src/types/contracts';
import { createLogger } from '../../src/utils/logger';

function buildTestHarness(options?: {
  crmWebhookUrl?: string;
  crmWebhookSecret?: string;
  crmFetch?: typeof fetch;
}) {
  const config = loadConfig({
    NODE_ENV: 'test',
    JWT_SECRET: 'test-super-secret-jwt-key-minimum-32-chars',
    FREE_DAILY_LIMIT: '3',
    KARYA_SAARTHI_CRM_WEBHOOK_URL: options?.crmWebhookUrl ?? '',
    CRM_WEBHOOK_SECRET: options?.crmWebhookSecret ?? '',
  });
  const logger = createLogger(true);
  const store = new InMemoryDataStore();
  const rateLimitStore = new InMemoryRateLimitStore();

  const mockGroq: AIProvider = {
    name: 'groq',
    isConfigured: () => true,
    analyze: vi.fn().mockResolvedValue({
      explanation: 'Variable count was accessed before initialization.',
      fixed_code: 'const count = 1;\nconsole.log(count);',
      best_practice: 'Declare variables with const/let before referencing them.',
    }),
  };
  const mockGemini: AIProvider = {
    name: 'gemini',
    isConfigured: () => true,
    analyze: vi.fn(),
  };

  const aiOrchestrator = new AIOrchestrator(mockGroq, mockGemini, logger);
  const crmService = new CRMService(config, store, logger, options?.crmFetch ?? fetch);

  const built = createApp({
    config,
    store,
    rateLimitStore,
    aiOrchestrator,
    crmService,
    logger,
  });

  return { ...built, mockGroq, mockGemini };
}

describe('Saarthi CodePilot Backend API Integration (Phases 1 & 2)', () => {
  it('exposes health status without leaking secrets', async () => {
    const { app } = buildTestHarness();
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.freeDailyLimit).toBe(3);
    expect(JSON.stringify(res.body)).not.toContain('test-super-secret');
  });

  it('enforces 3 free daily requests for anonymous users and unlocks unlimited after Karya Saarthi JWT login', async () => {
    const { app } = buildTestHarness();
    const clientId = 'vscode-machine-001';

    for (let i = 1; i <= 3; i++) {
      const res = await request(app)
        .post('/api/code/analyze')
        .set('X-Client-Id', clientId)
        .send({
          code: 'console.log(count); const count = 1;',
          errorMessage: 'ReferenceError: Cannot access count before initialization',
          language: 'javascript',
        });

      expect(res.status).toBe(200);
      expect(res.body.explanation).toBeTruthy();
      expect(res.body.fixed_code).toBeTruthy();
      expect(res.body.best_practice).toBeTruthy();
      expect(res.body.meta.remainingFreeRequests).toBe(3 - i);
      expect(res.headers['ratelimit-remaining']).toBe(String(3 - i));
    }

    // 4th anonymous request must be blocked with Sign in with Karya Saarthi prompt
    const blocked = await request(app)
      .post('/api/code/analyze')
      .set('X-Client-Id', clientId)
      .send({
        code: 'console.log(x);',
        errorMessage: 'ReferenceError: x is not defined',
      });

    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('RATE_LIMIT_EXCEEDED');
    expect(blocked.body.error.upgradeAction).toBe('SIGN_IN_WITH_KARYA_SAARTHI');
    expect(blocked.headers['retry-after']).toBeTruthy();

    // Register & get JWT
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Priya Verma',
      email: 'priya@example.com',
      phone: '+91-9876543210',
      password: 'StrongPassword123!',
    });

    expect(reg.status).toBe(201);
    expect(reg.body.token).toBeTruthy();

    // Authenticated requests bypass the 3/day cap and redact leaked secrets in logs
    const authedAnalyze = await request(app)
      .post('/api/code/analyze')
      .set('Authorization', `Bearer ${reg.body.token}`)
      .send({
        code: 'const apiKey = "gsk_supersecretkeyvalue99999"; console.log(count);',
        errorMessage: 'ReferenceError: count is not defined',
        language: 'typescript',
      });

    expect(authedAnalyze.status).toBe(200);
    expect(authedAnalyze.headers['x-saarthi-tier']).toBe('authenticated-unlimited');
    expect(authedAnalyze.body.meta.authenticated).toBe(true);
    expect(authedAnalyze.body.meta.secretsRedacted).toBe(true);

    // Verify stored code log is redacted & paginated
    const logsRes = await request(app)
      .get('/api/code/logs?page=1&pageSize=10')
      .set('Authorization', `Bearer ${reg.body.token}`);

    expect(logsRes.status).toBe(200);
    expect(logsRes.body.pagination.totalItems).toBe(1);
    expect(logsRes.body.data[0].codeSnippet).not.toContain('gsk_supersecretkeyvalue99999');
    expect(logsRes.body.data[0].codeSnippet).toContain('[REDACTED_GROQ_KEY]');
  });

  it('syncs extension signup to Karya Saarthi CRM with Source, Interest, Welcome Email, HMAC signing & idempotency', async () => {
    const crmFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: 'crm-lead-789' }), { status: 201 })
    );
    const secret = 'shared-crm-hmac-secret-key';

    const { app } = buildTestHarness({
      crmWebhookUrl: 'https://crm.karyasaarthi.com/api/webhooks/extension-signup',
      crmWebhookSecret: secret,
      crmFetch: crmFetch as unknown as typeof fetch,
    });

    const payload = {
      Name: 'Rohan <script>alert(1)</script> Mehta',
      Email: 'rohan.mehta@example.com',
      Phone: '+91 98111 22334',
      platform: 'vscode',
    };
    const rawBody = JSON.stringify(payload);

    // Missing HMAC signature must fail with 401 when secret is configured
    const unsignedRes = await request(app)
      .post('/api/webhooks/user-signup')
      .set('Content-Type', 'application/json')
      .send(rawBody);
    expect(unsignedRes.status).toBe(401);

    // Valid signed signup on /api/webhooks/extension-signup
    const sig = signWebhookPayload(rawBody, secret);
    const firstRes = await request(app)
      .post('/api/webhooks/extension-signup')
      .set('Content-Type', 'application/json')
      .set('Idempotency-Key', 'signup-rohan-001')
      .set('X-Saarthi-Signature', sig)
      .send(rawBody);

    expect(firstRes.status).toBe(201);
    expect(firstRes.body.token).toBeTruthy();
    expect(firstRes.body.user.name).toBe('Rohan Mehta');
    expect(firstRes.body.lead.source).toBe(CRM_LEAD_SOURCE);
    expect(firstRes.body.lead.interest).toBe(CRM_LEAD_INTEREST);
    expect(firstRes.body.lead.crmSyncStatus).toBe('synced');
    expect(firstRes.body.lead.welcomeEmailTriggered).toBe(true);
    expect(firstRes.body.lead.welcomeEmailMessage).toBe(WELCOME_EMAIL_COPY);

    // Outbound webhook call to Karya Saarthi CRM happened once with signed payload
    expect(crmFetch).toHaveBeenCalledTimes(1);
    const [, outboundInit] = crmFetch.mock.calls[0];
    const outboundBody = JSON.parse(String(outboundInit.body));
    expect(outboundBody.source).toBe('Saarthi CodePilot');
    expect(outboundBody.interest).toBe('Tech/Development Services');
    expect(outboundBody.welcomeEmail.body).toBe(WELCOME_EMAIL_COPY);

    // Replay with same Idempotency-Key must not re-dispatch webhook
    const replayRes = await request(app)
      .post('/api/webhooks/user-signup')
      .set('Content-Type', 'application/json')
      .set('Idempotency-Key', 'signup-rohan-001')
      .set('X-Saarthi-Signature', sig)
      .send(rawBody);

    expect(replayRes.status).toBe(200);
    expect(replayRes.body.lead.replayed).toBe(true);
    expect(crmFetch).toHaveBeenCalledTimes(1);

    // Reusing same Idempotency-Key with different payload must fail with 422
    const mutatedBody = JSON.stringify({
      ...payload,
      Phone: '+91 99999 00000',
    });
    const conflictRes = await request(app)
      .post('/api/webhooks/user-signup')
      .set('Content-Type', 'application/json')
      .set('Idempotency-Key', 'signup-rohan-001')
      .set('X-Saarthi-Signature', signWebhookPayload(mutatedBody, secret))
      .send(mutatedBody);

    expect(conflictRes.status).toBe(422);
  });

  it('rejects invalid payloads and invalid auth tokens cleanly', async () => {
    const { app } = buildTestHarness();

    const invalidAnalyze = await request(app).post('/api/code/analyze').send({
      code: '',
    });
    expect(invalidAnalyze.status).toBe(422);
    expect(invalidAnalyze.body.error.code).toBe('VALIDATION_ERROR');

    const badToken = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer not-a-real-jwt');
    expect(badToken.status).toBe(401);
    expect(badToken.body.error.code).toBe('UNAUTHORIZED');
  });
});
