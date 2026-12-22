import { describe, expect, it, vi } from 'vitest';
import { SaarthiApiClient } from '../src/services/apiClient';
import { scanSourceForFindings } from '../src/services/diagnosticsEngine';
import {
  ExtensionTelemetry,
  parseSentryDsn,
  scrubCrashText,
} from '../src/services/telemetry';
import { extractTerminalErrorSnippet } from '../src/services/terminalParser';
import { buildSaarthiWebviewHtml } from '../src/webview/panelHtml';

describe('Phase 5 Multi-Language E2E, Terminal Capture & Sentry Envelope Tests', () => {
  it('detects Python, JS, and C++ logic errors accurately in VS Code diagnostics engine', () => {
    const pyFindings = scanSourceForFindings('def collect(x, items=[]):\n    items.append(x)');
    expect(pyFindings.some((f) => f.code === 'SAARTHI_PY_MUTABLE_DEFAULT')).toBe(true);

    const cppFindings = scanSourceForFindings(
      'for (size_t i = 0; i <= vec.size(); i++) { total += vec[i]; }'
    );
    expect(cppFindings.some((f) => f.code === 'SAARTHI_OFF_BY_ONE')).toBe(true);

    const jsOptFindings = scanSourceForFindings(
      'for (let i = 0; i < n; i++) { const r = new RegExp("abc"); }'
    );
    expect(jsOptFindings.some((f) => f.code === 'SAARTHI_REGEX_ALLOC')).toBe(true);
  });

  it('strips ANSI escapes and extracts real terminal error lines (Step 15)', () => {
    const rawTerminal = [
      '\u001b[32m> node index.js\u001b[0m',
      'Loading config...',
      '\u001b[31mTypeError: Cannot read properties of undefined (reading "length")\u001b[0m',
      '    at sumOrders (index.js:4:22)',
    ].join('\n');

    const extracted = extractTerminalErrorSnippet(rawTerminal);
    expect(extracted).not.toContain('\u001b[');
    expect(extracted).toContain('TypeError: Cannot read properties of undefined');
    expect(extracted).toContain('index.js:4:22');
  });

  it('parses Sentry DSN, scrubs secrets, and transmits real Sentry HTTP envelopes (Step 30)', async () => {
    const parsed = parseSentryDsn('https://abc123public@o123.ingest.sentry.io/98765');
    expect(parsed?.envelopeUrl).toBe('https://o123.ingest.sentry.io/api/98765/envelope/');
    expect(parsed?.authHeader).toContain('sentry_key=abc123public');

    const mockFetch = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
    const logs: string[] = [];
    const telemetry = new ExtensionTelemetry(
      () => 'https://abc123public@o123.ingest.sentry.io/98765',
      (line) => logs.push(line),
      mockFetch as unknown as typeof fetch
    );

    const report = telemetry.captureError(
      'analyzeActiveEditor',
      new Error('Failed with key gsk_1234567890abcdef1234 and Bearer supersecrettokenvalue123')
    );
    await new Promise((r) => setTimeout(r, 10));

    expect(report.sentToSentry).toBe(true);
    expect(report.message).not.toContain('gsk_1234567890abcdef1234');
    expect(report.message).not.toContain('supersecrettokenvalue123');
    expect(logs[0]).toContain('[Saarthi Telemetry + Sentry]');
    expect(mockFetch).toHaveBeenCalledTimes(1);

    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe('https://o123.ingest.sentry.io/api/98765/envelope/');
    expect((init.headers as Record<string, string>)['X-Sentry-Auth']).toContain('abc123public');
    expect(String(init.body)).not.toContain('gsk_1234567890abcdef1234');

    const fbFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: 'Thank you!' }), { status: 201 })
    );
    const client = new SaarthiApiClient(
      () => 'http://localhost:4000',
      async () => 'jwt-token',
      () => 'vscode-1',
      fbFetch as unknown as typeof fetch
    );
    const fb = await client.submitFeedback({
      rating: 5,
      category: 'accuracy',
      message: 'Python & C++ fixes work cleanly!',
    });
    expect(fb.message).toBe('Thank you!');
    expect(scrubCrashText('AIzaSyFakeKey12345678901234567890')).toBe('[REDACTED]');
    expect(buildSaarthiWebviewHtml('vscode-webview://x', 'n1')).toContain('Submit Feedback');
  });
});
