import { describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import scraper from '../src/domScraper.js';
import bg from '../src/background.js';

describe('Phase 5 Chrome Extension Multi-Language & Feedback E2E (Steps 25 & 30)', () => {
  it('detects C++ code in GitHub Codespaces Monaco editor and sends feedback via service worker', async () => {
    const dom = new JSDOM(
      `<!DOCTYPE html><html><head><title>solver.cpp - github.dev</title></head><body>
        <div class="monaco-editor">
          <div class="view-lines">
            <div class="view-line">for (size_t i = 0; i <= nums.size(); i++) sum += nums[i];</div>
          </div>
        </div>
        <div class="xterm-rows">SegmentationFault (core dumped)</div>
      </body></html>`,
      { url: 'https://demo.app.github.dev/solver.cpp' }
    );

    const scraped = scraper.scrapeEditorCode(dom.window.document, dom.window);
    expect(scraped.source).toBe('monaco');
    expect(scraped.code).toContain('nums.size()');
    expect(scraper.inferLanguage(dom.window.document, dom.window)).toBe('cpp');
    expect(scraper.scrapeTerminalError(dom.window.document)).toContain('SegmentationFault');

    // Mock chrome.storage.local for background.js feedback submission
    (globalThis as Record<string, unknown>).chrome = {
      storage: {
        local: {
          get: vi.fn().mockResolvedValue({
            apiBaseUrl: 'http://localhost:4000',
            jwtToken: 'jwt-123',
            clientId: 'chrome-test-1',
          }),
          set: vi.fn().mockResolvedValue(undefined),
        },
      },
    };

    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: 'Thank you!' }), { status: 201 })
    );
    const res = await bg.handleSendFeedback(
      { rating: 5, category: 'ux', message: 'Replit overlay is fast!' },
      mockFetch as unknown as typeof fetch
    );
    expect(res.ok).toBe(true);
    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:4000/api/feedback',
      expect.objectContaining({ method: 'POST' })
    );
  });
});
