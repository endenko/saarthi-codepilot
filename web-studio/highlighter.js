(function attachSaarthiHighlighter(globalObj) {
  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  const KEYWORDS = new Set([
    'function', 'const', 'let', 'var', 'return', 'for', 'while', 'if', 'else',
    'async', 'await', 'try', 'catch', 'throw', 'new', 'class', 'interface',
    'type', 'import', 'export', 'from', 'def', 'in', 'not', 'and', 'or', 'is',
    'None', 'True', 'False', 'with', 'as', 'continue', 'break', 'pass', 'void',
    'int', 'size_t', 'public', 'static', 'boolean', 'String', 'true', 'false',
    'null', 'nullptr', 'undefined', 'include',
  ]);

  // Tokenize a single line into safe syntax-highlighted HTML spans
  function highlightLine(line) {
    if (!line) return ' ';
    const tokens = [];
    const regex =
      /(\/\/.*$|#.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        tokens.push(escapeHtml(line.slice(lastIndex, match.index)));
      }
      const text = match[0];
      const escaped = escapeHtml(text);

      if (text.startsWith('//') || (text.startsWith('#') && !text.startsWith('#include'))) {
        tokens.push(`<span class="tok-cmt">${escaped}</span>`);
      } else if (text.startsWith('"') || text.startsWith("'") || text.startsWith('`')) {
        tokens.push(`<span class="tok-str">${escaped}</span>`);
      } else if (/^\d/.test(text)) {
        tokens.push(`<span class="tok-num">${escaped}</span>`);
      } else if (KEYWORDS.has(text)) {
        tokens.push(`<span class="tok-kw">${escaped}</span>`);
      } else {
        const nextChar = line[match.index + text.length];
        if (nextChar === '(') {
          tokens.push(`<span class="tok-fn">${escaped}</span>`);
        } else {
          tokens.push(escaped);
        }
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < line.length) {
      tokens.push(escapeHtml(line.slice(lastIndex)));
    }
    return tokens.join('');
  }

  /**
   * Renders full code with syntax highlighting AND inline red/amber squiggle line
   * classes derived from SaarthiDiagnostics findings.
   */
  function renderHighlightedCode(code, issues) {
    const lineSeverity = new Map();
    (issues || []).forEach((issue) => {
      const existing = lineSeverity.get(issue.line);
      if (!existing || issue.severity === 'error') {
        lineSeverity.set(issue.line, issue.severity);
      }
    });

    const lines = String(code || '').split('\n');
    return lines
      .map((line, idx) => {
        const lineNum = idx + 1;
        const sev = lineSeverity.get(lineNum);
        const cls =
          sev === 'error'
            ? 'code-line has-err'
            : sev === 'warning'
              ? 'code-line has-warn'
              : 'code-line';
        return `<span class="${cls}">${highlightLine(line)}</span>`;
      })
      .join('\n');
  }

  globalObj.SaarthiHighlighter = { renderHighlightedCode };
})(window);
