import crypto from 'crypto';
import { Firestore } from 'firebase-admin/firestore';
import {
  CRMLeadRecord,
  CRMSyncStatus,
  CodeLogRecord,
  CRM_LEAD_INTEREST,
  CRM_LEAD_SOURCE,
  FeedbackRecord,
  UserRecord,
  WELCOME_EMAIL_COPY,
} from '../types/contracts';
import { ConflictError } from '../utils/errors';
import {
  CreateCRMLeadInput,
  CreateCodeLogInput,
  CreateFeedbackInput,
  CreateUserInput,
  DashboardStats,
  DataStore,
  PaginatedCodeLogs,
} from './repositories';

function hashDocKey(value: string): string {
  return crypto.createHash('sha256').update(value.toLowerCase()).digest('hex');
}

/**
 * Cloud Firestore DataStore implementation for Saarthi CodePilot.
 * Collections:
 *   - users/{userId}
 *   - user_emails/{emailHash} (atomic email uniqueness guard)
 *   - code_logs/{logId}
 *   - crm_leads/{leadId}
 *   - crm_idempotency/{keyHash} (atomic idempotency claim guard)
 */
export class FirestoreDataStore implements DataStore {
  public readonly mode = 'firebase' as const;

  constructor(private readonly db: Firestore) {}

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const normalized = email.toLowerCase();
    const snap = await this.db
      .collection('users')
      .where('email', '==', normalized)
      .limit(1)
      .get();

    if (snap.empty) return null;
    return snap.docs[0].data() as UserRecord;
  }

  async findUserById(id: string): Promise<UserRecord | null> {
    const doc = await this.db.collection('users').doc(id).get();
    if (!doc.exists) return null;
    return doc.data() as UserRecord;
  }

  async createUser(input: CreateUserInput): Promise<UserRecord> {
    const normalizedEmail = input.email.toLowerCase();
    const emailHash = hashDocKey(normalizedEmail);
    const emailLockRef = this.db.collection('user_emails').doc(emailHash);
    const id = crypto.randomUUID();
    const userRef = this.db.collection('users').doc(id);
    const now = new Date().toISOString();

    const record: UserRecord = {
      id,
      name: input.name,
      email: normalizedEmail,
      phone: input.phone ?? null,
      passwordHash: input.passwordHash ?? null,
      plan: input.plan ?? 'free',
      createdAt: now,
      updatedAt: now,
    };

    await this.db.runTransaction(async (tx) => {
      const existingEmail = await tx.get(emailLockRef);
      if (existingEmail.exists) {
        throw new ConflictError('An account with this email already exists', 'EMAIL_EXISTS');
      }
      tx.create(emailLockRef, { userId: id, email: normalizedEmail, createdAt: now });
      tx.create(userRef, record);
    });

    return record;
  }

  async createCodeLog(input: CreateCodeLogInput): Promise<CodeLogRecord> {
    const id = crypto.randomUUID();
    const record: CodeLogRecord = {
      id,
      userId: input.userId,
      clientFingerprint: input.clientFingerprint,
      language: input.language,
      mode: input.mode,
      codeSnippet: input.codeSnippet,
      errorMessage: input.errorMessage,
      errorType: input.errorType,
      aiProvider: input.aiProvider,
      fallbackUsed: input.fallbackUsed,
      aiResponse: input.aiResponse,
      latencyMs: input.latencyMs,
      createdAt: new Date().toISOString(),
    };

    await this.db.collection('code_logs').doc(id).set(record);
    return record;
  }

  async listCodeLogsByUser(
    userId: string,
    page: number,
    pageSize: number
  ): Promise<PaginatedCodeLogs> {
    const snap = await this.db
      .collection('code_logs')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();

    const allLogs = snap.docs.map((doc) => doc.data() as CodeLogRecord);
    const totalItems = allLogs.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const start = (page - 1) * pageSize;

    return {
      data: allLogs.slice(start, start + pageSize),
      pagination: { page, pageSize, totalItems, totalPages },
    };
  }

  async listRecentCodeLogs(limit = 20): Promise<CodeLogRecord[]> {
    const snap = await this.db
      .collection('code_logs')
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .get();

    return snap.docs.map((doc) => doc.data() as CodeLogRecord);
  }

  async findCRMLeadByIdempotencyKey(key: string): Promise<CRMLeadRecord | null> {
    const lockDoc = await this.db.collection('crm_idempotency').doc(hashDocKey(key)).get();
    if (!lockDoc.exists) return null;
    const { leadId } = lockDoc.data() as { leadId: string };
    const leadDoc = await this.db.collection('crm_leads').doc(leadId).get();
    return leadDoc.exists ? (leadDoc.data() as CRMLeadRecord) : null;
  }

  async createCRMLead(
    input: CreateCRMLeadInput
  ): Promise<{ lead: CRMLeadRecord; created: boolean }> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const lead: CRMLeadRecord = {
      id,
      userId: input.userId,
      name: input.name,
      email: input.email.toLowerCase(),
      phone: input.phone,
      source: CRM_LEAD_SOURCE,
      interest: CRM_LEAD_INTEREST,
      crmSyncStatus: 'pending',
      crmExternalId: null,
      welcomeEmailTriggered: false,
      welcomeEmailMessage: WELCOME_EMAIL_COPY,
      idempotencyKey: input.idempotencyKey,
      requestHash: input.requestHash,
      lastError: null,
      createdAt: now,
      updatedAt: now,
    };

    if (!input.idempotencyKey) {
      await this.db.collection('crm_leads').doc(id).set(lead);
      return { lead, created: true };
    }

    const lockRef = this.db.collection('crm_idempotency').doc(hashDocKey(input.idempotencyKey));
    const leadRef = this.db.collection('crm_leads').doc(id);

    return this.db.runTransaction(async (tx) => {
      const existingLock = await tx.get(lockRef);
      if (existingLock.exists) {
        const existingLeadId = (existingLock.data() as { leadId: string }).leadId;
        const existingLeadSnap = await tx.get(this.db.collection('crm_leads').doc(existingLeadId));
        if (existingLeadSnap.exists) {
          return {
            lead: existingLeadSnap.data() as CRMLeadRecord,
            created: false,
          };
        }
      }

      tx.create(lockRef, {
        leadId: id,
        idempotencyKey: input.idempotencyKey,
        createdAt: now,
      });
      tx.create(leadRef, lead);
      return { lead, created: true };
    });
  }

  async updateCRMLeadSync(
    id: string,
    update: {
      crmSyncStatus: CRMSyncStatus;
      crmExternalId?: string | null;
      welcomeEmailTriggered?: boolean;
      lastError?: string | null;
    }
  ): Promise<CRMLeadRecord> {
    const ref = this.db.collection('crm_leads').doc(id);
    const patch: Partial<CRMLeadRecord> = {
      crmSyncStatus: update.crmSyncStatus,
      updatedAt: new Date().toISOString(),
    };
    if (update.crmExternalId !== undefined) patch.crmExternalId = update.crmExternalId;
    if (update.welcomeEmailTriggered !== undefined) {
      patch.welcomeEmailTriggered = update.welcomeEmailTriggered;
    }
    if (update.lastError !== undefined) patch.lastError = update.lastError;

    await ref.update(patch);
    const updated = await ref.get();
    return updated.data() as CRMLeadRecord;
  }

  async listCRMLeads(limit = 30): Promise<CRMLeadRecord[]> {
    const snap = await this.db
      .collection('crm_leads')
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .get();

    return snap.docs.map((doc) => doc.data() as CRMLeadRecord);
  }

  async createFeedback(input: CreateFeedbackInput): Promise<FeedbackRecord> {
    const id = crypto.randomUUID();
    const record: FeedbackRecord = {
      id,
      userId: input.userId,
      rating: input.rating,
      category: input.category,
      message: input.message,
      platform: input.platform,
      createdAt: new Date().toISOString(),
    };
    await this.db.collection('feedback').doc(id).set(record);
    return record;
  }

  async listRecentFeedback(limit = 30): Promise<FeedbackRecord[]> {
    const snap = await this.db
      .collection('feedback')
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .get();

    return snap.docs.map((doc) => doc.data() as FeedbackRecord);
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const [usersSnap, logsSnap, leadsSnap, feedbackSnap] = await Promise.all([
      this.db.collection('users').get(),
      this.db.collection('code_logs').get(),
      this.db.collection('crm_leads').get(),
      this.db.collection('feedback').get(),
    ]);

    const logs = logsSnap.docs.map((d) => d.data() as CodeLogRecord);
    const leads = leadsSnap.docs.map((d) => d.data() as CRMLeadRecord);

    return {
      totalUsers: usersSnap.size,
      totalAnalyses: logs.length,
      totalCRMLeads: leads.length,
      syncedCRMLeads: leads.filter((l) => l.crmSyncStatus === 'synced').length,
      totalFeedback: feedbackSnap.size,
      fallbackCount: logs.filter((l) => l.fallbackUsed).length,
      avgLatencyMs:
        logs.length > 0
          ? Math.round(logs.reduce((acc, item) => acc + item.latencyMs, 0) / logs.length)
          : 0,
    };
  }
}
