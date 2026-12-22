import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { Firestore } from 'firebase-admin/firestore';
import { createApp } from '../../src/app';
import { loadConfig } from '../../src/config/env';
import { FirestoreDataStore } from '../../src/db/firestoreRepository';
import {
  CRM_LEAD_INTEREST,
  CRM_LEAD_SOURCE,
  WELCOME_EMAIL_COPY,
} from '../../src/types/contracts';

function createInMemoryFirestoreDouble(): Firestore {
  const cols = new Map<string, Map<string, Record<string, unknown>>>();
  const ensure = (n: string) => {
    if (!cols.has(n)) cols.set(n, new Map());
    return cols.get(n)!;
  };
  const docRef = (col: string, id: string) => ({
    col,
    id,
    async get() {
      const data = ensure(col).get(id);
      return { exists: data !== undefined, data: () => (data ? { ...data } : undefined) };
    },
    async set(val: Record<string, unknown>) {
      ensure(col).set(id, { ...val });
    },
    async update(patch: Record<string, unknown>) {
      ensure(col).set(id, { ...(ensure(col).get(id) ?? {}), ...patch });
    },
  });
  return {
    collection(colName: string) {
      const col = ensure(colName);
      const q = (filters: Array<{ f: string; v: unknown }> = [], desc?: string, lim?: number) => ({
        where: (f: string, _op: string, v: unknown) => q([...filters, { f, v }], desc, lim),
        orderBy: (f: string) => q(filters, f, lim),
        limit: (n: number) => q(filters, desc, n),
        async get() {
          let rows = Array.from(col.values());
          for (const item of filters) rows = rows.filter((r) => r[item.f] === item.v);
          if (desc) rows.sort((a, b) => String(b[desc]).localeCompare(String(a[desc])));
          if (lim !== undefined) rows = rows.slice(0, lim);
          return {
            empty: rows.length === 0,
            size: rows.length,
            docs: rows.map((r) => ({ data: () => ({ ...r }) })),
          };
        },
      });
      return { doc: (id: string) => docRef(colName, id), ...q() };
    },
    async runTransaction<T>(fn: (tx: unknown) => Promise<T>): Promise<T> {
      return fn({
        get: (r: ReturnType<typeof docRef>) => r.get(),
        create: (r: ReturnType<typeof docRef>, d: Record<string, unknown>) => ensure(r.col).set(r.id, { ...d }),
      });
    },
  } as unknown as Firestore;
}

describe('Phase 5 Launch Verification (Steps 24, 25, 26, 27, 30)', () => {
  it('Step 24 & 25: satisfies <1500ms latency SLA across Python, JS, and C++ real code bugs via FirestoreDataStore', async () => {
    const config = loadConfig({
      NODE_ENV: 'test',
      ENABLE_LOCAL_AI_FALLBACK: 'true',
      FREE_DAILY_LIMIT: '10',
      JWT_SECRET: 'phase5-verification-secret-key-min-32-chars',
    });
    const store = new FirestoreDataStore(createInMemoryFirestoreDouble());
    const { app } = createApp({ config, store });

    const cases = [
      {
        label: 'JavaScript off-by-one loop',
        language: 'javascript',
        mode: 'debug',
        code: 'for (let i = 0; i <= arr.length; i++) sum += arr[i];',
        errorMessage: 'NaN',
        expectInFix: 'i < arr.length',
      },
      {
        label: 'JavaScript conditional assignment',
        language: 'javascript',
        mode: 'debug',
        code: 'if (status = "paid") { ship(); }',
        errorMessage: 'Unexpected mutation in condition',
        expectInFix: '===',
      },
      {
        label: 'Python mutable default argument',
        language: 'python',
        mode: 'debug',
        code: 'def append_log(entry, logs=[]):\n    logs.append(entry)\n    return logs',
        errorMessage: 'Shared state between calls',
        expectInFix: 'logs=None',
      },
      {
        label: 'Python ZeroDivisionError',
        language: 'python',
        mode: 'debug',
        code: 'avg = total / 0',
        errorMessage: 'ZeroDivisionError: division by zero',
        expectInFix: 'b == 0',
      },
      {
        label: 'C++ null pointer dereference',
        language: 'cpp',
        mode: 'debug',
        code: 'void printScore(int* p) { /* p can be nullptr */ std::cout << *p; }',
        errorMessage: 'SegmentationFault',
        expectInFix: 'nullptr',
      },
      {
        label: 'C++ vector off-by-one',
        language: 'cpp',
        mode: 'debug',
        code: 'for (size_t i = 0; i <= vec.size(); i++) total += vec[i];',
        errorMessage: 'Out of bounds read',
        expectInFix: 'i < vec.size()',
      },
    ];

    const timings: number[] = [];
    for (const tc of cases) {
      const t0 = performance.now();
      const res = await request(app)
        .post('/api/code/analyze')
        .set('X-Client-Id', 'phase5-bench')
        .send({
          code: tc.code,
          errorMessage: tc.errorMessage,
          language: tc.language,
          mode: tc.mode,
        });
      const elapsed = performance.now() - t0;
      timings.push(elapsed);

      expect(res.status, tc.label).toBe(200);
      expect(elapsed, `${tc.label} latency must be <1500ms`).toBeLessThan(1500);
      expect(res.body.explanation.length).toBeGreaterThan(10);
      expect(res.body.fixed_code).toContain(tc.expectInFix);
      expect(res.body.best_practice.length).toBeGreaterThan(10);
    }

    expect(Math.max(...timings)).toBeLessThan(1500);
  });

  it('Step 26, 27 & 30: verifies CRM dashboard visibility, Privacy Policy route, and Feedback loop through FirestoreDataStore', async () => {
    const config = loadConfig({
      NODE_ENV: 'test',
      ENABLE_LOCAL_AI_FALLBACK: 'true',
      JWT_SECRET: 'phase5-verification-secret-key-min-32-chars',
    });
    const store = new FirestoreDataStore(createInMemoryFirestoreDouble());
    const { app } = createApp({ config, store });

    // Step 27: Privacy Policy served on /privacy and /privacy-policy
    const privacyRes = await request(app).get('/privacy');
    expect(privacyRes.status).toBe(200);
    expect(privacyRes.text).toContain('Saarthi CodePilot Privacy Policy');
    expect(privacyRes.text).toContain('karyasaarthi.com');
    expect(privacyRes.text).toContain('privacy@karyasaarthi.com');

    // Step 26: CRM Signup Verification
    const signup = await request(app)
      .post('/api/webhooks/extension-signup')
      .set('Idempotency-Key', 'phase5-crm-verify-1')
      .send({
        Name: 'Kavya Nair',
        Email: 'kavya.nair@cloudlabs.in',
        Phone: '+91 98450 99887',
        platform: 'vscode',
      });
    expect(signup.status).toBe(201);
    expect(signup.body.lead.source).toBe(CRM_LEAD_SOURCE);
    expect(signup.body.lead.interest).toBe(CRM_LEAD_INTEREST);
    expect(signup.body.lead.welcomeEmailMessage).toBe(WELCOME_EMAIL_COPY);

    // Step 30: Submit Feedback (with XSS attempt sanitized!)
    const fbRes = await request(app)
      .post('/api/feedback')
      .set('Authorization', `Bearer ${signup.body.token}`)
      .send({
        rating: 5,
        category: 'accuracy',
        message: 'Great C++ & Python fixes! <script>alert(1)</script>',
        platform: 'vscode',
      });
    expect(fbRes.status).toBe(201);
    expect(fbRes.body.feedback.message).toBe('Great C++ & Python fixes!');
    expect(fbRes.body.feedback.message).not.toContain('<script>');

    // Verify CRM Lead + Feedback appear in Firestore-backed Dashboard
    const overview = await request(app).get('/api/dashboard/overview');
    expect(overview.status).toBe(200);
    expect(overview.body.storage.activeProvider).toBe('firebase');
    expect(overview.body.stats.syncedCRMLeads).toBe(1);
    expect(overview.body.stats.totalFeedback).toBe(1);
    expect(overview.body.recentLeads[0].email).toBe('kavya.nair@cloudlabs.in');
    expect(overview.body.recentFeedback[0].rating).toBe(5);
  });
});
