import { AppConfig } from '../../config/env';
import { WELCOME_EMAIL_COPY } from '../../types/contracts';
import { Logger } from '../../utils/logger';

export interface WelcomeEmailDeliveryResult {
  sent: boolean;
  provider: 'resend' | 'local-preview';
  messageId: string | null;
  error?: string;
}

/**
 * Real outbound transactional welcome email dispatcher (Resend HTTP API).
 * When RESEND_API_KEY is configured, sends the Karya Saarthi developer welcome email
 * directly to the signed-up developer; otherwise reports `local-preview` honestly.
 */
export class EmailService {
  private static readonly RESEND_ENDPOINT = 'https://api.resend.com/emails';

  constructor(
    private readonly config: AppConfig,
    private readonly logger: Logger,
    private readonly fetchImpl: typeof fetch = fetch
  ) {}

  isConfigured(): boolean {
    return Boolean(
      this.config.RESEND_API_KEY && !this.config.RESEND_API_KEY.startsWith('re_replace')
    );
  }

  async sendWelcomeEmail(params: {
    to: string;
    name: string;
    body?: string;
  }): Promise<WelcomeEmailDeliveryResult> {
    if (!this.isConfigured()) {
      return {
        sent: false,
        provider: 'local-preview',
        messageId: null,
      };
    }

    const emailBody = params.body || WELCOME_EMAIL_COPY;
    try {
      const response = await this.fetchImpl(EmailService.RESEND_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: this.config.WELCOME_EMAIL_FROM,
          to: [params.to],
          subject: 'Welcome to Saarthi CodePilot by Karya Saarthi!',
          text: `Hi ${params.name},\n\n${emailBody}\n\n— Team Karya Saarthi`,
        }),
        signal: AbortSignal.timeout(this.config.CRM_TIMEOUT_MS),
      });

      if (!response.ok) {
        const errText = `Resend API responded with HTTP ${response.status}`;
        this.logger.warn(errText, { recipient: params.to });
        return {
          sent: false,
          provider: 'resend',
          messageId: null,
          error: errText,
        };
      }

      const json = (await response.json().catch(() => ({}))) as { id?: string };
      return {
        sent: true,
        provider: 'resend',
        messageId: json.id ?? null,
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Email network error';
      this.logger.error('Failed to send welcome email via Resend', { reason: msg });
      return {
        sent: false,
        provider: 'resend',
        messageId: null,
        error: msg,
      };
    }
  }
}
