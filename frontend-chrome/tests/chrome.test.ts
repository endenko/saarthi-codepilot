import { describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import scraper from '../src/domScraper.js';
import content from '../src/content.js';

describe('Phase 4 Chrome Extension (Steps 20–23)', () => {
  it('scrapes code from Monaco Editor (GitHub.dev) and terminal errors', () => {
    const dom = new JSDOM(
      `<!DOCTYPE html><html><head><title>checkout.js - github.dev</title></head><body>
        <div class="monaco-editor">
          <div class="view-lines">
            <div class="view-line">let sum = 0;</div>
            <div class="view-line">for (let i = 0; i <= arr.length; i++) sum += arr[i];</div>
          </div>
        </div>
        <div class="xterm-rows">Running tests...\nTypeError: Cannot read property of undefined</div>
      </body></html>`,
      { url: 'https://github.dev/karyasaarthi/demo' }
    );

    const scraped = scraper.scrapeEditorCode(dom.window.document, dom.window);
    expect(scraped.source).toBe('monaco');
    expect(scraped.code).toContain('i <= arr.length');

    const termErr = scraper.scrapeTerminalError(dom.window.document);
    expect(termErr).toContain('TypeError');
    expect(scraper.inferLanguage(dom.window.document, dom.window)).toBe('javascript');
  });

  it('scrapes code from CodeMirror 6 (Replit) and infers Python language', () => {
    const dom = new JSDOM(
      `<!DOCTYPE html><html><head><title>main.py - Replit</title></head><body>
        <div class="cm-content">
          <div class="cm-line">def add_item(x, bucket=[]):</div>
          <div class="cm-line">    bucket.append(x)</div>
        </div>
      </body></html>`,
      { url: 'https://replit.com/@dev/python-app' }
    );

    const scraped = scraper.scrapeEditorCode(dom.window.document, dom.window);
    expect(scraped.source).toBe('codemirror');
    expect(scraped.code).toContain('def add_item');
    expect(scraper.inferLanguage(dom.window.document, dom.window)).toBe('python');
  });

  it('injects Ask Saarthi floating button & renders AI output and 429 sign-in inside Shadow DOM', async () => {
    const dom = new JSDOM(
      `<!DOCTYPE html><html><body>
        <div class="cm-content"><div class="cm-line">for (let i = 0; i <= arr.length; i++) {}</div></div>
      </body></html>`,
      { url: 'https://replit.com/@dev/js-demo' }
    );
    (globalThis as Record<string, unknown>).SaarthiDomScraper = scraper;

    const sendMsg = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        data: {
          explanation: 'Off-by-one loop boundary.',
          fixed_code: 'for (let i = 0; i < arr.length; i++) {}',
          best_practice: 'Use strict < length.',
          meta: { provider: 'groq', latencyMs: 42 },
        },
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 429,
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Daily limit reached',
          upgradeAction: 'SIGN_IN_WITH_KARYA_SAARTHI',
        },
      });

    const host = content.createFloatingUI(dom.window.document, sendMsg);
    const shadow = host.shadowRoot!;
    const fab = shadow.getElementById('saarthi-fab')!;
    fab.click();

    await new Promise((r) => setTimeout(r, 15));
    expect(shadow.getElementById('saarthi-explanation')!.textContent).toContain('Off-by-one');
    expect(shadow.getElementById('saarthi-fixed')!.textContent).toContain('i < arr.length');

    // Trigger 429 quota exceeded -> reveals Karya Saarthi signup form
    shadow.getElementById('saarthi-optimize')!.click();
    await new Promise((r) => setTimeout(r, 15));
    expect(shadow.getElementById('saarthi-signup')!.classList.contains('hidden')).toBe(false);
  });
});
