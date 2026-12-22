import { describe, expect, it } from 'vitest';
import { Firestore } from 'firebase-admin/firestore';
import { FirestoreDataStore } from '../../src/db/firestoreRepository';
import { ConflictError } from '../../src/utils/errors';

/**
 * Lightweight in-memory Cloud Firestore Admin SDK double that verifies
 * FirestoreDataStore transactions, atomic unique-email locks, atomic CRM
 * idempotency locks, code_logs persistence, and dashboard stats.
 */
function createMockFirestore(): Firestore {
  const collections = new Map<string, Map<string, Record<string, unknown>>>();

  const ensureCol = (name: string) => {
    if (!collections.has(name)) collections.set(name, new Map());
    return collections.get(name)!;
  };

  const makeDocRef = (colName: string, docId: string) => ({
    colName,
    id: docId,
    async get() {
      const data = ensureCol(colName).get(docId);
      return {
        exists: data !== undefined,
        data: () => (data ? { ...data } : undefined),
      };
    },
    async set(val: Record<string, unknown>) {
      ensureCol(colName).set(docId, { ...val });
    },
    async update(patch: Record<string, unknown>) {
      const existing = ensureCol(colName).get(docId);
      if (!existing) throw new Error('NOT_FOUND');
      ensureCol(colName).set(docId, { ...existing, ...patch });
    },
  });

  const db = {
    collection(colName: string) {
      const col = ensureCol(colName);
      const buildQuery = (filters: Array<{ field: string; val: unknown }> = [], descField?: string, lim?: number) => ({
        where(field: string, _op: string, val: unknown) {
          return buildQuery([...filters, { field, val }], descField, lim);
        },
        orderBy(field: string) {
          return buildQuery(filters, field, lim);
        },
        limit(n: number) {
          return buildQuery(filters, descField, n);
        },
        async get() {
          let rows = Array.from(col.values());
          for (const f of filters) {
            rows = rows.filter((r) => r[f.field] === f.val);
          }
          if (descField) {
            rows.sort((a, b) => String(b[descField]).localeCompare(String(a[descField])));
          }
          if (lim !== undefined) rows = rows.slice(0, lim);
          return {
            empty: rows.length === 0,
            size: rows.length,
            docs: rows.map((r) => ({ data: () => ({ ...r }) })),
          };
        },
      });

      return {
        doc: (id: string) => makeDocRef(colName, id),
        ...buildQuery(),
      };
    },
    async runTransaction<T>(fn: (tx: unknown) => Promise<T>): Promise<T> {
      const tx = {
        get: (ref: ReturnType<typeof makeDocRef>) => ref.get(),
        create: (ref: ReturnType<typeof makeDocRef>, data: Record<string, unknown>) => {
          ensureCol(ref.colName).set(ref.id, { ...data });
        },
      };
      return fn(tx);
    },
  };

  return db as unknown as Firestore;
}

describe('Firebase Cloud Firestore DataStore (FirestoreDataStore)', () => {
  it('enforces atomic email uniqueness in users + user_emails collections', async () => {
    const store = new FirestoreDataStore(createMockFirestore());
    expect(store.mode).toBe('firebase');

    const user = await store.createUser({
      name: 'Neha Rao',
      email: 'Neha@Example.com',
      phone: '+91-9000011111',
      plan: 'free',
    });

    expect(user.email).toBe('neha@example.com');
    const fetched = await store.findUserByEmail('neha@example.com');
    expect(fetched?.id).toBe(user.id);

    await expect(
      store.createUser({ name: 'Duplicate', email: 'neha@example.com' })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it('persists code_logs and enforces atomic crm_idempotency claims in crm_leads', async () => {
    const store = new FirestoreDataStore(createMockFirestore());

    await store.createCodeLog({
      userId: 'user-1',
      clientFingerprint: 'fp-1',
      language: 'javascript',
      mode: 'debug',
      codeSnippet: 'for (let i = 0; i <= a.length; i++) {}',
      errorMessage: 'NaN',
      errorType: 'LogicError',
      aiProvider: 'groq',
      fallbackUsed: false,
      aiResponse: {
        explanation: 'Off-by-one',
        fixed_code: 'for (let i = 0; i < a.length; i++) {}',
        best_practice: 'Use < length',
      },
      latencyMs: 95,
    });

    const firstLead = await store.createCRMLead({
      userId: 'user-1',
      name: 'Neha Rao',
      email: 'neha@example.com',
      phone: '+91-9000011111',
      idempotencyKey: 'fb-key-001',
      requestHash: 'hash-1',
    });
    expect(firstLead.created).toBe(true);
    expect(firstLead.lead.source).toBe('Saarthi CodePilot');
    expect(firstLead.lead.interest).toBe('Tech/Development Services');

    // Second claim with same key returns existing lead without duplicating
    const replay = await store.createCRMLead({
      userId: 'user-1',
      name: 'Neha Rao',
      email: 'neha@example.com',
      phone: '+91-9000011111',
      idempotencyKey: 'fb-key-001',
      requestHash: 'hash-1',
    });
    expect(replay.created).toBe(false);
    expect(replay.lead.id).toBe(firstLead.lead.id);

    await store.updateCRMLeadSync(firstLead.lead.id, {
      crmSyncStatus: 'synced',
      welcomeEmailTriggered: true,
    });

    const stats = await store.getDashboardStats();
    expect(stats.totalAnalyses).toBe(1);
    expect(stats.totalCRMLeads).toBe(1);
    expect(stats.syncedCRMLeads).toBe(1);
    expect(stats.avgLatencyMs).toBe(95);
  });
});
