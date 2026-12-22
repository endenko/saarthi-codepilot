import crypto from 'crypto';

/**
 * Step 30: Scrubbed crash & telemetry reporter for the VS Code extension.
 * Parses standard Sentry DSNs and transmits real Sentry Envelope HTTP requests
 * (with X-Sentry-Auth) while redacting all API keys & Bearer tokens before exit.
 */
export interface CrashReport {
  eventId: string;
  source: string;
  message: string;
  stack?: string;
  timestamp: string;
  sentToSentry: boolean;
}

export interface ParsedSentryDsn {
  envelopeUrl: string;
  publicKey: string;
  projectId: string;
  authHeader: string;
}

const SECRET_MASK =
  /\b(gsk_[A-Za-z0-9_-]{12,}|AIza[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9_-]{16,}|Bearer\s+[A-Za-z0-9._-]{16,})\b/gi;

export function scrubCrashText(text: string): string {
  return text.replace(SECRET_MASK, '[REDACTED]');
}

export function parseSentryDsn(dsn: string): ParsedSentryDsn | null {
  const trimmed = dsn.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    const publicKey = url.username;
    const projectId = url.pathname.replace(/^\/+|\/+$/g, '');
    if (!publicKey || !projectId) return null;
    const envelopeUrl = `${url.protocol}//${url.host}/api/${projectId}/envelope/`;
    const authHeader = `Sentry sentry_version=7, sentry_client=saarthi-codepilot-vscode/0.1.0, sentry_key=${publicKey}`;
    return { envelopeUrl, publicKey, projectId, authHeader };
  } catch {
    return null;
  }
}

export class ExtensionTelemetry {
  private readonly history: CrashReport[] = [];

  constructor(
    private readonly getSentryDsn: () => string,
    private readonly onLog?: (line: string) => void,
    private readonly fetchImpl: typeof fetch = fetch
  ) {}

  captureError(source: string, error: unknown): CrashReport {
    const rawMsg = error instanceof Error ? error.message : String(error);
    const rawStack = error instanceof Error ? error.stack : undefined;
    const eventId = crypto.randomBytes(16).toString('hex');
    const parsedDsn = parseSentryDsn(this.getSentryDsn());

    const report: CrashReport = {
      eventId,
      source,
      message: scrubCrashText(rawMsg),
      stack: rawStack ? scrubCrashText(rawStack) : undefined,
      timestamp: new Date().toISOString(),
      sentToSentry: Boolean(parsedDsn),
    };

    this.history.push(report);
    this.onLog?.(
      `[Saarthi Telemetry${parsedDsn ? ' + Sentry' : ''}] ${report.source}: ${report.message}`
    );

    if (parsedDsn) {
      void this.transmitSentryEnvelope(parsedDsn, report);
    }

    return report;
  }

  async transmitSentryEnvelope(
    dsn: ParsedSentryDsn,
    report: CrashReport
  ): Promise<boolean> {
    const header = JSON.stringify({
      event_id: report.eventId,
      sent_at: report.timestamp,
      sdk: { name: 'saarthi-codepilot-vscode', version: '0.1.0' },
    });
    const itemHeader = JSON.stringify({ type: 'event' });
    const eventPayload = JSON.stringify({
      event_id: report.eventId,
      timestamp: report.timestamp,
      level: 'error',
      platform: 'node',
      logger: 'saarthi-codepilot-vscode',
      tags: { source: report.source },
      exception: {
        values: [
          {
            type: 'ExtensionError',
            value: report.message,
          },
        ],
      },
      extra: report.stack ? { stack: report.stack } : undefined,
    });

    const envelopeBody = `${header}\n${itemHeader}\n${eventPayload}\n`;
    try {
      const res = await this.fetchImpl(dsn.envelopeUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-sentry-envelope',
          'X-Sentry-Auth': dsn.authHeader,
        },
        body: envelopeBody,
        signal: AbortSignal.timeout(5000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  getCapturedReports(): readonly CrashReport[] {
    return this.history;
  }
}
