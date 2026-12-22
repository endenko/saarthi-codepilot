import crypto from 'crypto';

export function createCspNonce(): string {
  return crypto.randomBytes(16).toString('hex');
}

/**
 * Steps 14, 18, 19: Generates CSP-hardened Navy Blue (#0B1F3A) & Teal (#14B8A6)
 * HTML for the Saarthi CodePilot VS Code sidebar WebviewPanel.
 */
export function buildSaarthiWebviewHtml(cspSource: string, nonce = createCspNonce()): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${cspSource} 'nonce-${nonce}'; script-src 'nonce-${nonce}';" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Saarthi CodePilot</title>
  <style nonce="${nonce}">
    :root {
      --navy-950: #071426;
      --navy-900: #0B1F3A;
      --navy-800: #122C4F;
      --teal-500: #14B8A6;
      --mint-300: #5EEAD4;
      --ink-100: #F1F5F9;
      --ink-400: #94A3B8;
      --err-red: #F87171;
      --border: rgba(148, 163, 184, 0.22);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 12px;
      background: var(--navy-950);
      color: var(--ink-100);
      font-family: var(--vscode-font-family, system-ui, sans-serif);
      font-size: 13px;
      line-height: 1.5;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 12px;
    }
    .brand { font-weight: 700; color: var(--mint-300); font-size: 14px; }
    .pill {
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--navy-800);
      border: 1px solid var(--border);
      color: var(--ink-100);
    }
    .actions { display: flex; gap: 6px; margin-bottom: 12px; flex-wrap: wrap; }
    button {
      border: none;
      border-radius: 6px;
      padding: 6px 10px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-teal { background: var(--teal-500); color: var(--navy-950); }
    .btn-subtle { background: var(--navy-800); color: var(--ink-100); border: 1px solid var(--border); }
    .card {
      background: var(--navy-900);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px;
      margin-bottom: 10px;
    }
    .card h3 { margin: 0 0 6px; font-size: 12px; color: var(--mint-300); }
    pre {
      margin: 0;
      padding: 8px;
      background: #040D1A;
      border-radius: 4px;
      overflow-x: auto;
      font-family: var(--vscode-editor-font-family, monospace);
      font-size: 12px;
    }
    input {
      width: 100%;
      margin-bottom: 8px;
      padding: 7px 8px;
      border-radius: 5px;
      border: 1px solid var(--border);
      background: var(--navy-950);
      color: var(--ink-100);
      font-size: 12px;
    }
    .hidden { display: none; }
    .alert {
      background: rgba(20, 184, 166, 0.14);
      border: 1px solid rgba(20, 184, 166, 0.45);
      border-radius: 6px;
      padding: 8px;
      margin-bottom: 10px;
    }
    .err {
      background: rgba(248, 113, 113, 0.15);
      border: 1px solid rgba(248, 113, 113, 0.45);
      border-radius: 6px;
      padding: 8px;
      margin-bottom: 10px;
      color: #FECACA;
    }
  </style>
</head>
<body>
  <div class="header">
    <span class="brand">Saarthi CodePilot</span>
    <span class="pill" id="quota-badge">3/3 free today</span>
  </div>

  <div class="actions">
    <button class="btn-teal" id="btn-explain">Explain &amp; Fix</button>
    <button class="btn-subtle" id="btn-optimize">Optimize Code</button>
    <button class="btn-subtle" id="btn-toggle-auth">Sign in with Karya Saarthi</button>
    <button class="btn-subtle" id="btn-toggle-feedback">Feedback</button>
  </div>

  <div id="status-banner" class="alert hidden"></div>
  <div id="error-banner" class="err hidden"></div>

  <div id="feedback-card" class="card hidden">
    <h3>Send Feedback</h3>
    <input id="fb-rating" type="number" min="1" max="5" value="5" placeholder="Rating (1-5)" />
    <input id="fb-message" type="text" placeholder="Share feedback or bug details..." />
    <button class="btn-teal" id="btn-submit-feedback" style="width:100%;">Submit Feedback</button>
  </div>

  <div id="auth-card" class="card hidden">
    <h3>Sign Up / Log In with Karya Saarthi</h3>
    <p style="margin:0 0 8px;color:#94A3B8;font-size:12px;">Unlock unlimited AI debugging fixes.</p>
    <input id="auth-name" type="text" placeholder="Full name" />
    <input id="auth-email" type="email" placeholder="Developer email" />
    <input id="auth-phone" type="tel" placeholder="Phone number (+91 ...)" />
    <input id="auth-password" type="password" placeholder="Password (optional)" />
    <button class="btn-teal" id="btn-submit-signup" style="width:100%;">Unlock Unlimited Access</button>
  </div>

  <div id="result-area" class="hidden">
    <div class="card">
      <h3>Explanation</h3>
      <div id="out-explanation"></div>
    </div>
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <h3 style="margin:0;">Fixed Code</h3>
        <div style="display:flex;gap:4px;">
          <button class="btn-subtle" id="btn-copy">Copy Code</button>
          <button class="btn-teal" id="btn-apply">Apply Fix</button>
        </div>
      </div>
      <pre><code id="out-fixed-code"></code></pre>
    </div>
    <div class="card">
      <h3>Best Practice</h3>
      <div id="out-best-practice"></div>
    </div>
    <div id="out-meta" style="font-size:11px;color:#94A3B8;"></div>
  </div>

  <script nonce="${nonce}">
    const vscode = acquireVsCodeApi();
    let latestFixedCode = '';

    const el = (id) => document.getElementById(id);

    el('btn-explain').addEventListener('click', () => {
      vscode.postMessage({ type: 'analyze', mode: 'debug' });
    });
    el('btn-optimize').addEventListener('click', () => {
      vscode.postMessage({ type: 'analyze', mode: 'optimize' });
    });
    el('btn-toggle-auth').addEventListener('click', () => {
      el('auth-card').classList.toggle('hidden');
    });
    el('btn-toggle-feedback').addEventListener('click', () => {
      el('feedback-card').classList.toggle('hidden');
    });
    el('btn-submit-feedback').addEventListener('click', () => {
      vscode.postMessage({
        type: 'feedback',
        payload: {
          rating: Number(el('fb-rating').value || 5),
          category: 'accuracy',
          message: el('fb-message').value.trim(),
        },
      });
    });
    el('btn-copy').addEventListener('click', () => {
      vscode.postMessage({ type: 'copyCode', code: latestFixedCode });
    });
    el('btn-apply').addEventListener('click', () => {
      vscode.postMessage({ type: 'applyCode', code: latestFixedCode });
    });
    el('btn-submit-signup').addEventListener('click', () => {
      vscode.postMessage({
        type: 'signup',
        payload: {
          name: el('auth-name').value.trim(),
          email: el('auth-email').value.trim(),
          phone: el('auth-phone').value.trim(),
          password: el('auth-password').value || undefined,
        },
      });
    });

    window.addEventListener('message', (event) => {
      const msg = event.data;
      if (msg.type === 'loading') {
        el('error-banner').classList.add('hidden');
        el('status-banner').textContent = msg.message || 'Analysing code with Saarthi AI...';
        el('status-banner').classList.remove('hidden');
      } else if (msg.type === 'result') {
        el('status-banner').classList.add('hidden');
        el('error-banner').classList.add('hidden');
        latestFixedCode = msg.data.fixed_code;
        el('out-explanation').textContent = msg.data.explanation;
        el('out-fixed-code').textContent = msg.data.fixed_code;
        el('out-best-practice').textContent = msg.data.best_practice;
        el('out-meta').textContent =
          'Provider: ' + msg.data.meta.provider +
          (msg.data.meta.fallbackUsed ? ' (fallback)' : '') +
          ' | ' + msg.data.meta.latencyMs + ' ms';
        el('result-area').classList.remove('hidden');
        if (msg.data.meta.authenticated) {
          el('quota-badge').textContent = 'Unlimited';
        } else if (typeof msg.data.meta.remainingFreeRequests === 'number') {
          el('quota-badge').textContent = msg.data.meta.remainingFreeRequests + '/3 free today';
        }
      } else if (msg.type === 'quotaExceeded') {
        el('status-banner').classList.add('hidden');
        el('error-banner').textContent = msg.message;
        el('error-banner').classList.remove('hidden');
        el('auth-card').classList.remove('hidden');
        el('quota-badge').textContent = '0/3 free today';
      } else if (msg.type === 'signedIn') {
        el('auth-card').classList.add('hidden');
        el('error-banner').classList.add('hidden');
        el('quota-badge').textContent = msg.user.name + ' (Unlimited)';
        el('status-banner').textContent =
          'Signed in! ' + (msg.welcomeMessage || 'Unlimited AI fixes unlocked.');
        el('status-banner').classList.remove('hidden');
      } else if (msg.type === 'feedbackSaved') {
        el('feedback-card').classList.add('hidden');
        el('fb-message').value = '';
        el('status-banner').textContent = msg.message || 'Feedback submitted!';
        el('status-banner').classList.remove('hidden');
      } else if (msg.type === 'error') {
        el('status-banner').classList.add('hidden');
        el('error-banner').textContent = msg.message;
        el('error-banner').classList.remove('hidden');
      }
    });
  </script>
</body>
</html>`;
}
