import crypto from 'crypto';
import { SupabaseClient } from '@supabase/supabase-js';
import {
  AIAnalysisOutput,
  AIProviderName,
  AnalysisMode,
  CRMLeadRecord,
  CRMSyncStatus,
  ClientPlatform,
  CodeLogRecord,
  FeedbackCategory,
  FeedbackRecord,
  PublicUser,
  UserPlan,
  UserRecord,
  CRM_LEAD_INTEREST,
  CRM_LEAD_SOURCE,
  WELCOME_EMAIL_COPY,
} from '../types/contracts';
import { ConflictError } from '../utils/errors';

export interface CreateUserInput {
  name: string;
  email: string;
  phone?: string | null;
  passwordHash?: string | null;
  plan?: UserPlan;
}

export interface CreateCodeLogInput {
  userId: string | null;
  clientFingerprint: string | null;
  language: string;
  mode: AnalysisMode;
  codeSnippet: string;
  errorMessage: string | null;
  errorType: string;
  aiProvider: AIProviderName;
  fallbackUsed: boolean;
  aiResponse: AIAnalysisOutput;
  latencyMs: number;
}

export interface CreateCRMLeadInput {
  userId: string | null;
  name: string;
  email: string;
  phone: string;
  idempotencyKey: string | null;
  requestHash: string | null;
}

export interface PaginatedCodeLogs {
  data: CodeLogRecord[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface CreateFeedbackInput {
  userId: string | null;
  rating: number;
  category: FeedbackCategory;
  message: string;
  platform: ClientPlatform;
}

export interface DashboardStats {
  totalUsers: number;
  totalAnalyses: number;
  totalCRMLeads: number;
  syncedCRMLeads: number;
  totalFeedback: number;
  fallbackCount: number;
  avgLatencyMs: number;
}

export interface DataStore {
  readonly mode: 'firebase' | 'supabase' | 'memory';
  findUserByEmail(email: string): Promise<UserRecord | null>;
  findUserById(id: string): Promise<UserRecord | null>;
  createUser(input: CreateUserInput): Promise<UserRecord>;
  createCodeLog(input: CreateCodeLogInput): Promise<CodeLogRecord>;
  listCodeLogsByUser(userId: string, page: number, pageSize: number): Promise<PaginatedCodeLogs>;
  listRecentCodeLogs(limit?: number): Promise<CodeLogRecord[]>;
  findCRMLeadByIdempotencyKey(key: string): Promise<CRMLeadRecord | null>;
  createCRMLead(input: CreateCRMLeadInput): Promise<{ lead: CRMLeadRecord; created: boolean }>;
  updateCRMLeadSync(
    id: string,
    update: {
      crmSyncStatus: CRMSyncStatus;
      crmExternalId?: string | null;
      welcomeEmailTriggered?: boolean;
      lastError?: string | null;
    }
  ): Promise<CRMLeadRecord>;
  listCRMLeads(limit?: number): Promise<CRMLeadRecord[]>;
  createFeedback(input: CreateFeedbackInput): Promise<FeedbackRecord>;
  listRecentFeedback(limit?: number): Promise<FeedbackRecord[]>;
  getDashboardStats(): Promise<DashboardStats>;
}

export function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    plan: user.plan,
    createdAt: user.createdAt,
  };
}

export class InMemoryDataStore implements DataStore {
  public readonly mode = 'memory' as const;
  private readonly users = new Map<string, UserRecord>();
  private readonly usersByEmail = new Map<string, string>();
  private readonly codeLogs: CodeLogRecord[] = [];
  private readonly crmLeads = new Map<string, CRMLeadRecord>();
  private readonly crmLeadsByIdempotency = new Map<string, string>();
  private readonly feedbackItems: FeedbackRecord[] = [];

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const id = this.usersByEmail.get(email.toLowerCase());
    return id ? this.users.get(id) ?? null : null;
  }

  async findUserById(id: string): Promise<UserRecord | null> {
    return this.users.get(id) ?? null;
  }

  async createUser(input: CreateUserInput): Promise<UserRecord> {
    const normalizedEmail = input.email.toLowerCase();
    if (this.usersByEmail.has(normalizedEmail)) {
      throw new ConflictError('An account with this email already exists', 'EMAIL_EXISTS');
    }

    const now = new Date().toISOString();
    const record: UserRecord = {
      id: crypto.randomUUID(),
      name: input.name,
      email: normalizedEmail,
      phone: input.phone ?? null,
      passwordHash: input.passwordHash ?? null,
      plan: input.plan ?? 'free',
      createdAt: now,
      updatedAt: now,
    };

    this.users.set(record.id, record);
    this.usersByEmail.set(normalizedEmail, record.id);
    return record;
  }

  async createCodeLog(input: CreateCodeLogInput): Promise<CodeLogRecord> {
    const record: CodeLogRecord = {
      id: crypto.randomUUID(),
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
    this.codeLogs.unshift(record);
    return record;
  }

  async listCodeLogsByUser(
    userId: string,
    page: number,
    pageSize: number
  ): Promise<PaginatedCodeLogs> {
    const matching = this.codeLogs.filter((log) => log.userId === userId);
    const totalItems = matching.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const start = (page - 1) * pageSize;
    return {
      data: matching.slice(start, start + pageSize),
      pagination: { page, pageSize, totalItems, totalPages },
    };
  }

  async listRecentCodeLogs(limit = 20): Promise<CodeLogRecord[]> {
    return this.codeLogs.slice(0, limit);
  }

  async findCRMLeadByIdempotencyKey(key: string): Promise<CRMLeadRecord | null> {
    const id = this.crmLeadsByIdempotency.get(key);
    return id ? this.crmLeads.get(id) ?? null : null;
  }

  async createCRMLead(
    input: CreateCRMLeadInput
  ): Promise<{ lead: CRMLeadRecord; created: boolean }> {
    if (input.idempotencyKey && this.crmLeadsByIdempotency.has(input.idempotencyKey)) {
      const existingId = this.crmLeadsByIdempotency.get(input.idempotencyKey)!;
      const existing = this.crmLeads.get(existingId)!;
      return { lead: existing, created: false };
    }

    const now = new Date().toISOString();
    const lead: CRMLeadRecord = {
      id: crypto.randomUUID(),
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

    this.crmLeads.set(lead.id, lead);
    if (input.idempotencyKey) {
      this.crmLeadsByIdempotency.set(input.idempotencyKey, lead.id);
    }
    return { lead, created: true };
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
    const existing = this.crmLeads.get(id);
    if (!existing) {
      throw new Error(`CRM lead ${id} not found`);
    }
    const updated: CRMLeadRecord = {
      ...existing,
      crmSyncStatus: update.crmSyncStatus,
      crmExternalId:
        update.crmExternalId !== undefined ? update.crmExternalId : existing.crmExternalId,
      welcomeEmailTriggered:
        update.welcomeEmailTriggered !== undefined
          ? update.welcomeEmailTriggered
          : existing.welcomeEmailTriggered,
      lastError: update.lastError !== undefined ? update.lastError : existing.lastError,
      updatedAt: new Date().toISOString(),
    };
    this.crmLeads.set(id, updated);
    return updated;
  }

  async listCRMLeads(limit = 30): Promise<CRMLeadRecord[]> {
    return Array.from(this.crmLeads.values())
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit);
  }

  async createFeedback(input: CreateFeedbackInput): Promise<FeedbackRecord> {
    const record: FeedbackRecord = {
      id: crypto.randomUUID(),
      userId: input.userId,
      rating: input.rating,
      category: input.category,
      message: input.message,
      platform: input.platform,
      createdAt: new Date().toISOString(),
    };
    this.feedbackItems.unshift(record);
    return record;
  }

  async listRecentFeedback(limit = 30): Promise<FeedbackRecord[]> {
    return this.feedbackItems.slice(0, limit);
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const leads = Array.from(this.crmLeads.values());
    const avgLatencyMs =
      this.codeLogs.length > 0
        ? Math.round(
            this.codeLogs.reduce((acc, item) => acc + item.latencyMs, 0) /
              this.codeLogs.length
          )
        : 0;
    return {
      totalUsers: this.users.size,
      totalAnalyses: this.codeLogs.length,
      totalCRMLeads: leads.length,
      syncedCRMLeads: leads.filter((l) => l.crmSyncStatus === 'synced').length,
      totalFeedback: this.feedbackItems.length,
      fallbackCount: this.codeLogs.filter((l) => l.fallbackUsed).length,
      avgLatencyMs,
    };
  }
}

export class SupabaseDataStore implements DataStore {
  public readonly mode = 'supabase' as const;

  constructor(private readonly client: SupabaseClient) {}

  private mapUser(row: Record<string, unknown>): UserRecord {
    return {
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      phone: row.phone ? String(row.phone) : null,
      passwordHash: row.password_hash ? String(row.password_hash) : null,
      plan: (row.plan as UserPlan) ?? 'free',
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    };
  }

  private mapCodeLog(row: Record<string, unknown>): CodeLogRecord {
    return {
      id: String(row.id),
      userId: row.user_id ? String(row.user_id) : null,
      clientFingerprint: row.client_fingerprint ? String(row.client_fingerprint) : null,
      language: String(row.language),
      mode: row.mode as AnalysisMode,
      codeSnippet: String(row.code_snippet),
      errorMessage: row.error_message ? String(row.error_message) : null,
      errorType: String(row.error_type),
      aiProvider: row.ai_provider as AIProviderName,
      fallbackUsed: Boolean(row.fallback_used),
      aiResponse: row.ai_response as AIAnalysisOutput,
      latencyMs: Number(row.latency_ms),
      createdAt: String(row.created_at),
    };
  }

  private mapCRMLead(row: Record<string, unknown>): CRMLeadRecord {
    return {
      id: String(row.id),
      userId: row.user_id ? String(row.user_id) : null,
      name: String(row.name),
      email: String(row.email),
      phone: String(row.phone),
      source: String(row.source),
      interest: String(row.interest),
      crmSyncStatus: row.crm_sync_status as CRMSyncStatus,
      crmExternalId: row.crm_external_id ? String(row.crm_external_id) : null,
      welcomeEmailTriggered: Boolean(row.welcome_email_triggered),
      welcomeEmailMessage: String(row.welcome_email_message),
      idempotencyKey: row.idempotency_key ? String(row.idempotency_key) : null,
      requestHash: row.request_hash ? String(row.request_hash) : null,
      lastError: row.last_error ? String(row.last_error) : null,
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    };
  }

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const { data, error } = await this.client
      .from('users')
      .select('*')
      .eq('email', email.toLowerCase())
      .maybeSingle();

    if (error) throw new Error(`Supabase findUserByEmail failed: ${error.message}`);
    return data ? this.mapUser(data) : null;
  }

  async findUserById(id: string): Promise<UserRecord | null> {
    const { data, error } = await this.client
      .from('users')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw new Error(`Supabase findUserById failed: ${error.message}`);
    return data ? this.mapUser(data) : null;
  }

  async createUser(input: CreateUserInput): Promise<UserRecord> {
    const { data, error } = await this.client
      .from('users')
      .insert({
        name: input.name,
        email: input.email.toLowerCase(),
        phone: input.phone ?? null,
        password_hash: input.passwordHash ?? null,
        plan: input.plan ?? 'free',
      })
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new ConflictError('An account with this email already exists', 'EMAIL_EXISTS');
      }
      throw new Error(`Supabase createUser failed: ${error.message}`);
    }
    return this.mapUser(data);
  }

  async createCodeLog(input: CreateCodeLogInput): Promise<CodeLogRecord> {
    const { data, error } = await this.client
      .from('code_logs')
      .insert({
        user_id: input.userId,
        client_fingerprint: input.clientFingerprint,
        language: input.language,
        mode: input.mode,
        code_snippet: input.codeSnippet,
        error_message: input.errorMessage,
        error_type: input.errorType,
        ai_provider: input.aiProvider,
        fallback_used: input.fallbackUsed,
        ai_response: input.aiResponse,
        latency_ms: input.latencyMs,
      })
      .select('*')
      .single();

    if (error) throw new Error(`Supabase createCodeLog failed: ${error.message}`);
    return this.mapCodeLog(data);
  }

  async listCodeLogsByUser(
    userId: string,
    page: number,
    pageSize: number
  ): Promise<PaginatedCodeLogs> {
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, error, count } = await this.client
      .from('code_logs')
      .select('*', { count: 'exact' })
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw new Error(`Supabase listCodeLogsByUser failed: ${error.message}`);
    const totalItems = count ?? 0;
    return {
      data: (data ?? []).map((row) => this.mapCodeLog(row)),
      pagination: {
        page,
        pageSize,
        totalItems,
        totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
      },
    };
  }

  async listRecentCodeLogs(limit = 20): Promise<CodeLogRecord[]> {
    const { data, error } = await this.client
      .from('code_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw new Error(`Supabase listRecentCodeLogs failed: ${error.message}`);
    return (data ?? []).map((row) => this.mapCodeLog(row));
  }

  async findCRMLeadByIdempotencyKey(key: string): Promise<CRMLeadRecord | null> {
    const { data, error } = await this.client
      .from('crm_leads')
      .select('*')
      .eq('idempotency_key', key)
      .maybeSingle();

    if (error) throw new Error(`Supabase findCRMLeadByIdempotencyKey failed: ${error.message}`);
    return data ? this.mapCRMLead(data) : null;
  }

  async createCRMLead(
    input: CreateCRMLeadInput
  ): Promise<{ lead: CRMLeadRecord; created: boolean }> {
    const { data, error } = await this.client
      .from('crm_leads')
      .insert({
        user_id: input.userId,
        name: input.name,
        email: input.email.toLowerCase(),
        phone: input.phone,
        source: CRM_LEAD_SOURCE,
        interest: CRM_LEAD_INTEREST,
        crm_sync_status: 'pending',
        welcome_email_triggered: false,
        welcome_email_message: WELCOME_EMAIL_COPY,
        idempotency_key: input.idempotencyKey,
        request_hash: input.requestHash,
      })
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505' && input.idempotencyKey) {
        const existing = await this.findCRMLeadByIdempotencyKey(input.idempotencyKey);
        if (existing) {
          return { lead: existing, created: false };
        }
      }
      throw new Error(`Supabase createCRMLead failed: ${error.message}`);
    }
    return { lead: this.mapCRMLead(data), created: true };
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
    const patch: Record<string, unknown> = {
      crm_sync_status: update.crmSyncStatus,
    };
    if (update.crmExternalId !== undefined) patch.crm_external_id = update.crmExternalId;
    if (update.welcomeEmailTriggered !== undefined) {
      patch.welcome_email_triggered = update.welcomeEmailTriggered;
    }
    if (update.lastError !== undefined) patch.last_error = update.lastError;

    const { data, error } = await this.client
      .from('crm_leads')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw new Error(`Supabase updateCRMLeadSync failed: ${error.message}`);
    return this.mapCRMLead(data);
  }

  async listCRMLeads(limit = 30): Promise<CRMLeadRecord[]> {
    const { data, error } = await this.client
      .from('crm_leads')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw new Error(`Supabase listCRMLeads failed: ${error.message}`);
    return (data ?? []).map((row) => this.mapCRMLead(row));
  }

  private mapFeedback(row: Record<string, unknown>): FeedbackRecord {
    return {
      id: String(row.id),
      userId: row.user_id ? String(row.user_id) : null,
      rating: Number(row.rating),
      category: row.category as FeedbackCategory,
      message: String(row.message),
      platform: row.platform as ClientPlatform,
      createdAt: String(row.created_at),
    };
  }

  async createFeedback(input: CreateFeedbackInput): Promise<FeedbackRecord> {
    const { data, error } = await this.client
      .from('feedback')
      .insert({
        user_id: input.userId,
        rating: input.rating,
        category: input.category,
        message: input.message,
        platform: input.platform,
      })
      .select('*')
      .single();

    if (error) throw new Error(`Supabase createFeedback failed: ${error.message}`);
    return this.mapFeedback(data);
  }

  async listRecentFeedback(limit = 30): Promise<FeedbackRecord[]> {
    const { data, error } = await this.client
      .from('feedback')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw new Error(`Supabase listRecentFeedback failed: ${error.message}`);
    return (data ?? []).map((row) => this.mapFeedback(row));
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const [usersRes, logsRes, leadsRes, feedbackRes] = await Promise.all([
      this.client.from('users').select('id', { count: 'exact', head: true }),
      this.client.from('code_logs').select('latency_ms, fallback_used'),
      this.client.from('crm_leads').select('crm_sync_status'),
      this.client.from('feedback').select('id', { count: 'exact', head: true }),
    ]);

    const logs = (logsRes.data ?? []) as Array<{ latency_ms: number; fallback_used: boolean }>;
    const leads = (leadsRes.data ?? []) as Array<{ crm_sync_status: string }>;

    return {
      totalUsers: usersRes.count ?? 0,
      totalAnalyses: logs.length,
      totalCRMLeads: leads.length,
      syncedCRMLeads: leads.filter((l) => l.crm_sync_status === 'synced').length,
      totalFeedback: feedbackRes.count ?? 0,
      fallbackCount: logs.filter((l) => l.fallback_used).length,
      avgLatencyMs:
        logs.length > 0
          ? Math.round(logs.reduce((acc, item) => acc + Number(item.latency_ms), 0) / logs.length)
          : 0,
    };
  }
}
