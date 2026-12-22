import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { loadConfig } from '../../src/config/env';
import { WELCOME_EMAIL_COPY } from '../../src/types/contracts';

describe('Full E2E Localhost Web Studio, Local AI Fallback & Dashboard Flow', () => {
  it('serves Navy & Teal Web Studio static assets with strict CSP and executes full 3-fix -> CRM signup -> unlimited -> dashboard flow', async () => {
    const config = loadConfig({
      NODE_ENV: 'test',
      DATABASE_PROVIDER: 'memory',
      ENABLE_LOCAL_AI_FALLBACK: 'true',
      FREE_DAILY_LIMIT: '3',
      JWT_SECRET: 'e2e-test-secret-key-minimum-32-chars-long',
    });

    const { app } = createApp({ config });

    // 1. Verify Web Studio HTML, CSS, Diagnostics, and App JS are served cleanly with CSP
    const htmlRes = await request(app).get('/');
    expect(htmlRes.status).toBe(200);
    expect(htmlRes.headers['content-security-policy']).toContain("script-src 'self'");
    expect(htmlRes.text).toContain('Saarthi CodePilot');
    expect(htmlRes.text).toContain('Firebase &amp; CRM');
    expect(htmlRes.text).toContain('VS Code &amp; Chrome');

    const cssRes = await request(app).get('/styles.css');
    expect(cssRes.status).toBe(200);
    expect(cssRes.text).toContain('#0B1F3A');
    expect(cssRes.text).toContain('#14B8A6');

    const diagRes = await request(app).get('/diagnostics.js');
    expect(diagRes.status).toBe(200);
    expect(diagRes.text).toContain('scanCodeDiagnostics');

    // 2. Execute 3 anonymous free fixes (JS off-by-one, JS O(n^2) optimizer, Secret redaction)
    const clientId = 'studio-e2e-client';
    const fix1 = await request(app)
      .post('/api/code/analyze')
      .set('X-Client-Id', clientId)
      .send({
        code: 'for (let i = 0; i <= items.length; i++) total += items[i];',
        errorMessage: 'NaN',
        language: 'javascript',
        mode: 'debug',
      });
    expect(fix1.status).toBe(200);
    expect(fix1.body.fixed_code).toContain('i < items.length');
    expect(fix1.body.meta.remainingFreeRequests).toBe(2);

    const fix2 = await request(app)
      .post('/api/code/analyze')
      .set('X-Client-Id', clientId)
      .send({
        code: 'function findDuplicates(ids) { for (let i = 0; i < ids.length; i++) { for (let j = i + 1; j < ids.length; j++) { if (ids[i] === ids[j]) {} } } }',
        language: 'javascript',
        mode: 'optimize',
      });
    expect(fix2.status).toBe(200);
    expect(fix2.body.fixed_code).toContain('new Set()');
    expect(fix2.body.meta.remainingFreeRequests).toBe(1);

    const fix3 = await request(app)
      .post('/api/code/analyze')
      .set('X-Client-Id', clientId)
      .send({
        code: 'const k = "gsk_demoSecretKey1234567890abcd"; for (let i = 0; i <= arr.length; i++) {}',
        language: 'javascript',
        mode: 'diagnostics',
      });
    expect(fix3.status).toBe(200);
    expect(fix3.body.meta.secretsRedacted).toBe(true);
    expect(fix3.body.meta.remainingFreeRequests).toBe(0);

    // 3. 4th anonymous fix triggers 429 Sign in with Karya Saarthi
    const fix4Blocked = await request(app)
      .post('/api/code/analyze')
      .set('X-Client-Id', clientId)
      .send({ code: 'def f(a=[]): pass', language: 'python', mode: 'debug' });
    expect(fix4Blocked.status).toBe(429);
    expect(fix4Blocked.body.error.upgradeAction).toBe('SIGN_IN_WITH_KARYA_SAARTHI');

    // 4. Sign up via Karya Saarthi CRM webhook -> unlocks unlimited JWT
    const signup = await request(app)
      .post('/api/webhooks/extension-signup')
      .set('Idempotency-Key', 'e2e-minh-001')
      .send({
        name: 'Minh Nguyen',
        email: 'minh.nguyen@devstudio.io',
        phone: '+84 912 345 678',
        platform: 'web',
      });
    expect(signup.status).toBe(201);
    expect(signup.body.lead.source).toBe('Saarthi CodePilot');
    expect(signup.body.lead.interest).toBe('Tech/Development Services');
    expect(signup.body.lead.welcomeEmailMessage).toBe(WELCOME_EMAIL_COPY);

    // 5. Authenticated 4th fix succeeds (Python mutable default fix)
    const fix4Authed = await request(app)
      .post('/api/code/analyze')
      .set('Authorization', `Bearer ${signup.body.token}`)
      .send({
        code: 'def add_to_cart(item, cart=[]):\n    cart.append(item)\n    return cart',
        language: 'python',
        mode: 'debug',
      });
    expect(fix4Authed.status).toBe(200);
    expect(fix4Authed.body.fixed_code).toContain('cart=None');
    expect(fix4Authed.body.meta.authenticated).toBe(true);

    // 6. Verify Dashboard overview shows live stats, synced CRM lead, and redacted secret in logs
    const overview = await request(app).get('/api/dashboard/overview');
    expect(overview.status).toBe(200);
    expect(overview.body.stats.totalUsers).toBe(1);
    expect(overview.body.stats.totalAnalyses).toBe(4);
    expect(overview.body.stats.syncedCRMLeads).toBe(1);
    expect(overview.body.recentLeads[0].name).toBe('Minh Nguyen');
    expect(overview.body.storage.collections).toContain('crm_leads');
    expect(overview.body.storage.securityRulesFile).toBe('firestore.rules');

    const serializedLogs = JSON.stringify(overview.body.recentLogs);
    expect(serializedLogs).not.toContain('gsk_demoSecretKey1234567890abcd');
    expect(serializedLogs).toContain('[REDACTED_GROQ_KEY]');
  });
});
