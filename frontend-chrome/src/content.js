(function initSaarthiContentScript(globalObj) {
  const HOST_ID = 'saarthi-codepilot-floating-root';

  function createFloatingUI(doc, sendMessageImpl) {
    const targetDoc = doc || document;
    if (targetDoc.getElementById(HOST_ID)) {
      return targetDoc.getElementById(HOST_ID);
    }

    const host = targetDoc.createElement('div');
    host.id = HOST_ID;
    host.style.position = 'fixed';
    host.style.right = '20px';
    host.style.bottom = '20px';
    host.style.zIndex = '2147483647';

    const shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `
      <style>
        :host { font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; }
        .fab {
          background: #0B1F3A;
          color: #5EEAD4;
          border: 1.5px solid #14B8A6;
          border-radius: 999px;
          padding: 10px 16px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 8px 24px rgba(7, 20, 38, 0.5);
        }
        .fab:hover { background: #14B8A6; color: #071426; }
        .overlay {
          position: fixed;
          right: 20px;
          bottom: 70px;
          width: 380px;
          max-width: calc(100vw - 32px);
          max-height: 75vh;
          overflow-y: auto;
          background: #0B1F3A;
          color: #F1F5F9;
          border: 1px solid rgba(20, 184, 166, 0.55);
          border-radius: 10px;
          padding: 14px;
          box-shadow: 0 16px 40px rgba(4, 13, 26, 0.65);
          font-size: 13px;
          line-height: 1.5;
        }
        .hidden { display: none; }
        .head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
        .title { font-weight: 700; color: #5EEAD4; }
        .close { background: transparent; border: none; color: #94A3B8; font-size: 18px; cursor: pointer; }
        .row { display: flex; gap: 6px; margin-bottom: 10px; }
        .btn { border: none; border-radius: 6px; padding: 6px 10px; font-weight: 600; cursor: pointer; font-size: 12px; }
        .btn-teal { background: #14B8A6; color: #071426; }
        .btn-dark { background: #122C4F; color: #F1F5F9; }
        pre { background: #040D1A; padding: 10px; border-radius: 6px; overflow-x: auto; font-family: monospace; font-size: 12px; margin: 6px 0 10px; }
        .section-label { font-size: 11px; font-weight: 700; color: #5EEAD4; margin: 8px 0 4px; }
        input { width: 100%; box-sizing: border-box; margin-bottom: 6px; padding: 7px; border-radius: 5px; border: 1px solid rgba(148,163,184,0.3); background: #071426; color: #F1F5F9; }
        .meta { font-size: 11px; color: #94A3B8; }
      </style>

      <button class="fab" id="saarthi-fab" type="button">Ask Saarthi</button>
      <div class="overlay hidden" id="saarthi-overlay" role="dialog" aria-label="Saarthi CodePilot Overlay">
        <div class="head">
          <span class="title">Saarthi CodePilot</span>
          <button class="close" id="saarthi-close" type="button" aria-label="Close">&times;</button>
        </div>
        <div class="row">
          <button class="btn btn-teal" id="saarthi-debug" type="button">Explain &amp; Fix</button>
          <button class="btn btn-dark" id="saarthi-optimize" type="button">Optimize Code</button>
        </div>
        <div id="saarthi-status" class="meta">Click Explain &amp; Fix to scrape the active editor.</div>
        <div id="saarthi-result" class="hidden">
          <div class="section-label">Explanation</div>
          <div id="saarthi-explanation"></div>
          <div class="section-label">Fixed Code</div>
          <pre><code id="saarthi-fixed"></code></pre>
          <button class="btn btn-dark" id="saarthi-copy" type="button">Copy Code</button>
          <div class="section-label">Best Practice</div>
          <div id="saarthi-best"></div>
          <div id="saarthi-meta" class="meta" style="margin-top:8px;"></div>
        </div>
        <div id="saarthi-signup" class="hidden" style="margin-top:10px;">
          <div class="section-label">Sign in with Karya Saarthi (Unlock Unlimited)</div>
          <input id="s-name" placeholder="Full Name" />
          <input id="s-email" type="email" placeholder="Email" />
          <input id="s-phone" type="tel" placeholder="Phone (+91 ...)" />
          <button class="btn btn-teal" id="s-submit" type="button" style="width:100%;">Sign Up &amp; Unlock</button>
        </div>
      </div>
    `;

    const q = (id) => shadow.getElementById(id);
    const sendMsg =
      sendMessageImpl ||
      ((msg) =>
        new Promise((resolve) => {
          chrome.runtime.sendMessage(msg, resolve);
        }));

    let latestFixed = '';

    async function runScrapeAndAnalyze(mode) {
      q('saarthi-overlay').classList.remove('hidden');
      q('saarthi-result').classList.add('hidden');
      q('saarthi-signup').classList.add('hidden');

      const scraper = globalObj.SaarthiDomScraper;
      const scraped = scraper.scrapeEditorCode(targetDoc, targetDoc.defaultView || window);
      if (!scraped.code) {
        q('saarthi-status').textContent =
          'No editor code detected. Highlight a snippet or click inside the Web IDE editor.';
        return;
      }

      const errorMessage = scraper.scrapeTerminalError(targetDoc);
      const language = scraper.inferLanguage(targetDoc, targetDoc.defaultView || window);
      q('saarthi-status').textContent = `Analysing ${scraped.source} (${language}, ${mode})...`;

      const res = await sendMsg({
        type: 'ANALYZE_CODE',
        payload: { code: scraped.code, errorMessage, language, mode },
      });

      if (!res || !res.ok) {
        q('saarthi-status').textContent =
          res?.error?.message || 'Unable to connect to Saarthi CodePilot backend.';
        if (res?.status === 429 && res?.error?.upgradeAction === 'SIGN_IN_WITH_KARYA_SAARTHI') {
          q('saarthi-signup').classList.remove('hidden');
        }
        return;
      }

      latestFixed = res.data.fixed_code;
      q('saarthi-status').textContent = 'Analysis complete';
      q('saarthi-explanation').textContent = res.data.explanation;
      q('saarthi-fixed').textContent = res.data.fixed_code;
      q('saarthi-best').textContent = res.data.best_practice;
      q('saarthi-meta').textContent = `Provider: ${res.data.meta.provider} | ${res.data.meta.latencyMs} ms`;
      q('saarthi-result').classList.remove('hidden');
    }

    q('saarthi-fab').addEventListener('click', () => {
      const overlay = q('saarthi-overlay');
      if (overlay.classList.contains('hidden')) {
        void runScrapeAndAnalyze('debug');
      } else {
        overlay.classList.add('hidden');
      }
    });

    q('saarthi-close').addEventListener('click', () => {
      q('saarthi-overlay').classList.add('hidden');
    });

    q('saarthi-debug').addEventListener('click', () => void runScrapeAndAnalyze('debug'));
    q('saarthi-optimize').addEventListener('click', () => void runScrapeAndAnalyze('optimize'));

    q('saarthi-copy').addEventListener('click', async () => {
      if (latestFixed && navigator.clipboard) {
        await navigator.clipboard.writeText(latestFixed).catch(() => {});
        q('saarthi-status').textContent = 'Fixed code copied to clipboard!';
      }
    });

    q('s-submit').addEventListener('click', async () => {
      const res = await sendMsg({
        type: 'EXTENSION_SIGNUP',
        payload: {
          name: q('s-name').value.trim(),
          email: q('s-email').value.trim(),
          phone: q('s-phone').value.trim(),
        },
      });
      if (res && res.ok) {
        q('saarthi-signup').classList.add('hidden');
        q('saarthi-status').textContent =
          `Welcome ${res.data.user.name}! Unlimited fixes unlocked.`;
      } else {
        q('saarthi-status').textContent = res?.error?.message || 'Sign up failed.';
      }
    });

    targetDoc.body.appendChild(host);
    return host;
  }

  if (typeof document !== 'undefined' && document.body && typeof chrome !== 'undefined' && chrome.runtime) {
    createFloatingUI(document);
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { createFloatingUI, HOST_ID };
  }
})(typeof window !== 'undefined' ? window : globalThis);
