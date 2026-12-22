(function attachSaarthiDomScraper(globalObj) {
  /**
   * Step 22: Safely extracts active editor code and terminal error output
   * from Web IDEs (Replit CodeMirror 6, GitHub.dev / Codespaces Monaco,
   * Ace editor, textarea fallbacks, or active text selection).
   */
  function scrapeEditorCode(doc, win) {
    const targetDoc = doc || document;
    const targetWin = win || window;

    // 1. Prefer user-highlighted code selection if present
    const selection = targetWin.getSelection ? targetWin.getSelection().toString().trim() : '';
    if (selection && selection.length >= 4) {
      return { code: selection, source: 'selection' };
    }

    // 2. Replit (CodeMirror 6)
    const cmContent = targetDoc.querySelector('.cm-content');
    if (cmContent) {
      const lines = Array.from(cmContent.querySelectorAll('.cm-line')).map(
        (el) => el.textContent || ''
      );
      const code = (lines.length ? lines.join('\n') : cmContent.textContent || '').trim();
      if (code) return { code, source: 'codemirror' };
    }

    // 3. GitHub.dev / GitHub Codespaces (Monaco Editor)
    const monacoLines = targetDoc.querySelectorAll('.monaco-editor .view-lines .view-line');
    if (monacoLines.length > 0) {
      const code = Array.from(monacoLines)
        .map((el) => (el.textContent || '').replace(/\u00a0/g, ' '))
        .join('\n')
        .trim();
      if (code) return { code, source: 'monaco' };
    }

    // 4. Ace Editor fallback
    const aceLines = targetDoc.querySelectorAll('.ace_text-layer .ace_line');
    if (aceLines.length > 0) {
      const code = Array.from(aceLines)
        .map((el) => el.textContent || '')
        .join('\n')
        .trim();
      if (code) return { code, source: 'ace' };
    }

    // 5. Generic code textarea fallback
    const textarea = targetDoc.querySelector('textarea');
    if (textarea && textarea.value && textarea.value.trim()) {
      return { code: textarea.value.trim(), source: 'textarea' };
    }

    return { code: '', source: 'none' };
  }

  function scrapeTerminalError(doc) {
    const targetDoc = doc || document;
    const terminalEl =
      targetDoc.querySelector('.xterm-rows') ||
      targetDoc.querySelector('[data-testid*="console"]') ||
      targetDoc.querySelector('[class*="console-output"]');

    if (!terminalEl) return '';
    const text = (terminalEl.textContent || '').trim();
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const errLine = lines
      .slice()
      .reverse()
      .find((line) =>
        /(Error|Exception|Traceback|ReferenceError|TypeError|SyntaxError|Segmentation)/i.test(line)
      );
    return errLine || lines.slice(-3).join(' | ');
  }

  function inferLanguage(doc, win) {
    const targetDoc = doc || document;
    const targetWin = win || window;
    const titleAndUrl = `${targetDoc.title || ''} ${targetWin.location?.href || ''}`.toLowerCase();
    if (/\.py\b|python/.test(titleAndUrl)) return 'python';
    if (/\.ts\b|\.tsx\b|typescript/.test(titleAndUrl)) return 'typescript';
    if (/\.cpp\b|\.cc\b|\.hpp\b/.test(titleAndUrl)) return 'cpp';
    if (/\.java\b/.test(titleAndUrl)) return 'java';
    return 'javascript';
  }

  const api = { scrapeEditorCode, scrapeTerminalError, inferLanguage };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (globalObj) {
    globalObj.SaarthiDomScraper = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
