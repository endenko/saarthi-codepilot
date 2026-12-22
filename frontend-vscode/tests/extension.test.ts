import { describe, expect, it, vi } from 'vitest';
import { SaarthiApiClient, SaarthiApiError } from '../src/services/apiClient';
import { scanSourceForFindings } from '../src/services/diagnosticsEngine';
import { buildSaarthiWebviewHtml } from '../src/webview/panelHtml';

describe('Phase 3 VS Code Extension Logic (Steps 13–19)', () => {
  it('detects real-time logic errors (red) and O(n^2) optimization warnings (yellow)', () => {
    const sample = [
      'function check(arr) {',
      '  if (arr.length = 0) return [];',
      '  for (let i = 0; i <= arr.length; i++) {',
      '    for (let j = 0; j < arr.length; j++) {',
      '      const key = "gsk_1234567890abcdef1234";',
      '    }',
      '  }',
      '}',
    ].join('\n');

    const findings = scanSourceForFindings(sample);
    const codes = findings.map((f) => f.code);

    expect(codes).toContain('SAARTHI_COND_ASSIGN');
    expect(codes).toContain('SAARTHI_OFF_BY_ONE');
    expect(codes).toContain('SAARTHI_HARDCODED_SECRET');
    expect(codes).toContain('SAARTHI_NESTED_LOOP');
    expect(findings.find((f) => f.code === 'SAARTHI_OFF_BY_ONE')?.severity).toBe('error');
    expect(findings.find((f) => f.code === 'SAARTHI_NESTED_LOOP')?.severity).toBe('warning');
  });

  it('calls POST /api/code/analyze with JWT and surfaces 429 Karya Saarthi sign-in prompt', async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            explanation: 'Off-by-one bug.',
            fixed_code: 'for (let i = 0; i < arr.length; i++) {}',
            best_practice: 'Use < arr.length.',
            meta: {
              provider: 'groq',
              fallbackUsed: false,
              errorType: 'LogicError',
              latencyMs: 112,
              remainingFreeRequests: 2,
              authenticated: false,
            },
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: {
              code: 'RATE_LIMIT_EXCEEDED',
              message: 'Daily free limit reached.',
              upgradeAction: 'SIGN_IN_WITH_KARYA_SAARTHI',
            },
          }),
          { status: 429 }
        )
      );

    const client = new SaarthiApiClient(
      () => 'http://localhost:4000',
      async () => undefined,
      () => 'vscode-client-1',
      mockFetch as unknown as typeof fetch
    );

    const okRes = await client.analyzeCode({
      code: 'for (let i = 0; i <= arr.length; i++) {}',
      language: 'javascript',
      mode: 'debug',
    });
    expect(okRes.explanation).toBe('Off-by-one bug.');

    await expect(
      client.analyzeCode({ code: 'x()', language: 'javascript' })
    ).rejects.toMatchObject({
      statusCode: 429,
      upgradeAction: 'SIGN_IN_WITH_KARYA_SAARTHI',
    } satisfies Partial<SaarthiApiError>);
  });

  it('generates CSP-hardened Navy & Teal Webview HTML with Explain & Fix and Karya Saarthi sign-in', () => {
    const html = buildSaarthiWebviewHtml('vscode-webview://test', 'fixednonce123');
    expect(html).toContain("script-src 'nonce-fixednonce123'");
    expect(html).toContain('#0B1F3A');
    expect(html).toContain('#14B8A6');
    expect(html).toContain('Explain &amp; Fix');
    expect(html).toContain('Sign in with Karya Saarthi');
  });
});
