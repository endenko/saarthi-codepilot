import crypto from 'crypto';
import { AppConfig } from '../../config/env';
import { DataStore } from '../../db/repositories';
import {
  CRMLeadRecord,
  CRM_LEAD_INTEREST,
  CRM_LEAD_SOURCE,
  WELCOME_EMAIL_COPY,
} from '../../types/contracts';
import { ValidationError } from '../../utils/errors';
import { Logger } from '../../utils/logger';
import { hashPayload, sanitizePlainText } from '../../utils/sanitizer';
import { EmailService } from './emailService';

export interface CRMLeadPayload {
  name: string;
  email: string;
  phone: string;
  source: typeof CRM_LEAD_SOURCE;
  interest: typeof CRM_LEAD_INTEREST;
  platform: 'vscode' | 'chrome' | 'web';
  welcomeEmail: {
    trigger: true;
    subject: string;
    body: string;
  };
  createdAt: string;
}

export interface SyncLeadInput {
  userId: string | null;
  name: string;
  email: string;
  phone: string;
  platform: 'vscode' | 'chrome' | 'web';
  idempotencyKey?: string;
}

export interface SyncLeadResult {
  lead: CRMLeadRecord;
  replayed: boolean;
  crmPayload: CRMLeadPayload;
  crmDeliveryMode: 'external-webhook' | 'local-queue';
  emailDeliveryMode: 'resend' | 'crm-webhook' | 'local-preview';
}

export function signWebhookPayload(rawBody: string, secret: string): string {
  return `sha256=${crypto.createHmac('sha256', secret).update(rawBody).digest('hex')}`;
}

export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | undefined,
  secret: string
): boolean {
  if (!secret) return true;
  if (!signatureHeader) return false;
  const expected = signWebhookPayload(rawBody, secret);
  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(signatureHeader, 'utf8');
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

/**
 * Steps 10 & 11: Maps extension signup data into Karya Saarthi CRM Leads
 * (Source = "Saarthi CodePilot", Interest = "Tech/Development Services"),
 * honours Idempotency-Key atomically, dispatches signed webhook to Karya Saarthi CRM,
 * and triggers the developer consultation welcome email.
 */
export class CRMService {
  private readonly emailService: EmailService;

  constructor(
    private readonly config: AppConfig,
    private readonly store: DataStore,
    private readonly logger: Logger,
    private readonly fetchImpl: typeof fetch = fetch,
    emailService?: EmailService
  ) {
    this.emailService = emailService ?? new EmailService(config, logger, fetchImpl);
  }

  buildCRMPayload(lead: Pick<CRMLeadRecord, 'name' | 'email' | 'phone' | 'createdAt'>, platform: 'vscode' | 'chrome' | 'web'): CRMLeadPayload {
    return {
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      source: CRM_LEAD_SOURCE,
      interest: CRM_LEAD_INTEREST,
      platform,
      welcomeEmail: {
        trigger: true,
        subject: 'Welcome to Saarthi CodePilot by Karya Saarthi!',
        body: WELCOME_EMAIL_COPY,
      },
      createdAt: lead.createdAt,
    };
  }

  async syncExtensionSignup(input: SyncLeadInput): Promise<SyncLeadResult> {
    const cleanName = sanitizePlainText(input.name);
    const cleanEmail = input.email.trim().toLowerCase();
    const cleanPhone = sanitizePlainText(input.phone);

    const requestHash = hashPayload({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      platform: input.platform,
    });

    const idempotencyKey = input.idempotencyKey?.trim() || null;

    const { lead, created } = await this.store.createCRMLead({
      userId: input.userId,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      idempotencyKey,
      requestHash,
    });

    if (!created) {
      if (lead.requestHash && lead.requestHash !== requestHash) {
        throw new ValidationError(
          'Idempotency-Key was already used with a different signup payload'
        );
      }
      return {
        lead,
        replayed: true,
        crmPayload: this.buildCRMPayload(lead, input.platform),
        crmDeliveryMode: this.config.KARYA_SAARTHI_CRM_WEBHOOK_URL
          ? 'external-webhook'
          : 'local-queue',
        emailDeliveryMode: this.emailService.isConfigured()
          ? 'resend'
          : this.config.KARYA_SAARTHI_CRM_WEBHOOK_URL
            ? 'crm-webhook'
            : 'local-preview',
      };
    }

    const crmPayload = this.buildCRMPayload(lead, input.platform);
    const { syncedLead, crmDeliveryMode, emailDeliveryMode } =
      await this.dispatchToKaryaSaarthiCRM(lead, crmPayload);

    return {
      lead: syncedLead,
      replayed: false,
      crmPayload,
      crmDeliveryMode,
      emailDeliveryMode,
    };
  }

  private async dispatchToKaryaSaarthiCRM(
    lead: CRMLeadRecord,
    payload: CRMLeadPayload
  ): Promise<{
    syncedLead: CRMLeadRecord;
    crmDeliveryMode: 'external-webhook' | 'local-queue';
    emailDeliveryMode: 'resend' | 'crm-webhook' | 'local-preview';
  }> {
    const webhookUrl = this.config.KARYA_SAARTHI_CRM_WEBHOOK_URL;
    if (!webhookUrl) {
      const emailResult = await this.emailService.sendWelcomeEmail({
        to: lead.email,
        name: lead.name,
        body: payload.welcomeEmail.body,
      });
      this.logger.info('CRM webhook URL not set; lead queued locally', {
        leadId: lead.id,
        source: payload.source,
        emailProvider: emailResult.provider,
        emailSent: emailResult.sent,
      });
      const syncedLead = await this.store.updateCRMLeadSync(lead.id, {
        crmSyncStatus: 'synced',
        crmExternalId: emailResult.messageId ?? `local-${lead.id.slice(0, 8)}`,
        welcomeEmailTriggered: true,
        lastError: emailResult.error ?? null,
      });
      return {
        syncedLead,
        crmDeliveryMode: 'local-queue',
        emailDeliveryMode: emailResult.provider,
      };
    }

    const rawBody = JSON.stringify(payload);
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Lead-Source': CRM_LEAD_SOURCE,
      ...(lead.idempotencyKey ? { 'Idempotency-Key': lead.idempotencyKey } : {}),
      ...(this.config.KARYA_SAARTHI_CRM_API_KEY
        ? { Authorization: `Bearer ${this.config.KARYA_SAARTHI_CRM_API_KEY}` }
        : {}),
      ...(this.config.CRM_WEBHOOK_SECRET
        ? { 'X-Webhook-Signature': signWebhookPayload(rawBody, this.config.CRM_WEBHOOK_SECRET) }
        : {}),
    };

    try {
      const response = await this.fetchImpl(webhookUrl, {
        method: 'POST',
        headers,
        body: rawBody,
        signal: AbortSignal.timeout(this.config.CRM_TIMEOUT_MS),
      });

      if (!response.ok) {
        const message = `Karya Saarthi CRM webhook responded with HTTP ${response.status}`;
        this.logger.warn(message, { leadId: lead.id });
        const syncedLead = await this.store.updateCRMLeadSync(lead.id, {
          crmSyncStatus: 'failed',
          welcomeEmailTriggered: false,
          lastError: message,
        });
        return {
          syncedLead,
          crmDeliveryMode: 'external-webhook',
          emailDeliveryMode: 'crm-webhook',
        };
      }

      let externalId: string | null = null;
      try {
        const json = (await response.json()) as { leadId?: string; id?: string };
        externalId = json.leadId ?? json.id ?? null;
      } catch {
        externalId = null;
      }

      const emailResult = this.emailService.isConfigured()
        ? await this.emailService.sendWelcomeEmail({
            to: lead.email,
            name: lead.name,
            body: payload.welcomeEmail.body,
          })
        : null;

      const syncedLead = await this.store.updateCRMLeadSync(lead.id, {
        crmSyncStatus: 'synced',
        crmExternalId: externalId,
        welcomeEmailTriggered: true,
        lastError: emailResult?.error ?? null,
      });
      return {
        syncedLead,
        crmDeliveryMode: 'external-webhook',
        emailDeliveryMode: emailResult?.sent ? 'resend' : 'crm-webhook',
      };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'CRM webhook network failure';
      this.logger.error('Failed to push lead to Karya Saarthi CRM', {
        leadId: lead.id,
        reason: message,
      });
      const syncedLead = await this.store.updateCRMLeadSync(lead.id, {
        crmSyncStatus: 'failed',
        welcomeEmailTriggered: false,
        lastError: message,
      });
      return {
        syncedLead,
        crmDeliveryMode: 'external-webhook',
        emailDeliveryMode: 'crm-webhook',
      };
    }
  }
}
