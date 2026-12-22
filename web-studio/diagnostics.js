(function attachSaarthiDiagnostics(globalObj) {
  /**
   * Real-time logic & code-optimizer scanner for Saarthi CodePilot Web Studio.
   * Detects logic errors beyond syntax (red squiggles) and inefficient patterns
   * (amber squiggles) across JS, TS, Python, C++, Java, and Security snippets.
   */
  function scanCodeDiagnostics(code) {
    const lines = String(code || '').split('\n');
    const issues = [];

    lines.forEach((line, idx) => {
      const lineNum = idx + 1;

      if (/<=[\s]*(?:[a-zA-Z0-9_]+\.length|len\([^)]+\)|[a-zA-Z0-9_]+\.size\(\))/.test(line)) {
        issues.push({
          line: lineNum,
          severity: 'error',
          code: 'OFF_BY_ONE_BOUND',
          message: 'Off-by-one loop boundary (`<= length/size`) reads past the final index.',
          suggestedMode: 'debug',
        });
      }

      if (/if\s*\([^=!<>\n]*[^=!<>]=[^=][^)\n]*\)/.test(line)) {
        issues.push({
          line: lineNum,
          severity: 'error',
          code: 'CONDITIONAL_ASSIGNMENT',
          message: 'Assignment `=` inside `if (...)` condition; did you mean `===`?',
          suggestedMode: 'debug',
        });
      }

      if (/const\s+\w+\s*=\s*fetch\s*\(/.test(line) && !/\bawait\b/.test(line)) {
        issues.push({
          line: lineNum,
          severity: 'error',
          code: 'MISSING_AWAIT_FETCH',
          message: 'Missing `await` before `fetch()` returns a pending Promise instead of Response.',
          suggestedMode: 'debug',
        });
      }

      if (/\{\s*\.\.\.\w+\s*\}/.test(line) && /profile|nested|settings|address/i.test(code)) {
        issues.push({
          line: lineNum,
          severity: 'error',
          code: 'SHALLOW_COPY_MUTATION',
          message: 'Object spread `{ ...obj }` is a shallow copy — mutating nested fields alters the original.',
          suggestedMode: 'debug',
        });
      }

      if (/:\s*any\b/.test(line)) {
        issues.push({
          line: lineNum,
          severity: 'error',
          code: 'TS_UNSAFE_ANY',
          message: 'Unsafe `any` type bypasses null checks and risks runtime TypeError.',
          suggestedMode: 'diagnostics',
        });
      }

      if (/def\s+\w+\([^)]*=\s*(\[\]|\{\})/.test(line)) {
        issues.push({
          line: lineNum,
          severity: 'error',
          code: 'MUTABLE_DEFAULT_ARG',
          message: 'Mutable default argument (`=[]` or `={}`) persists state across calls.',
          suggestedMode: 'debug',
        });
      }

      if (/\/\s*len\([^)]+\)/.test(line) && !/if\s+not\s+|len\([^)]+\)\s*==\s*0/.test(code)) {
        issues.push({
          line: lineNum,
          severity: 'error',
          code: 'ZERO_DIVISION_RISK',
          message: 'Division by `len(...)` without empty-list check raises ZeroDivisionError.',
          suggestedMode: 'debug',
        });
      }

      if (/=\s*open\s*\(/.test(line) && !/\bwith\s+open\s*\(/.test(code)) {
        issues.push({
          line: lineNum,
          severity: 'warning',
          code: 'PY_UNCLOSED_FILE',
          message: 'File opened without `with` context manager may leak file descriptors on exception.',
          suggestedMode: 'diagnostics',
        });
      }

      if (/\*\w+/.test(line) && /nullptr|NULL/.test(code)) {
        issues.push({
          line: lineNum,
          severity: 'error',
          code: 'NULL_DEREF_RISK',
          message: 'Potential null pointer dereference without `nullptr` guard.',
          suggestedMode: 'debug',
        });
      }

      if (/if\s*\(\s*\w+\s*==\s*"[^"]*"\s*\)/.test(line) && /\bString\b/.test(code)) {
        issues.push({
          line: lineNum,
          severity: 'error',
          code: 'JAVA_STRING_REF_EQ',
          message: 'Java `==` compares String references, not content — use `.equals()`.',
          suggestedMode: 'debug',
        });
      }

      if (/(SELECT|INSERT|UPDATE|DELETE)\s+[\s\S]*(\+\s*\w+|\$\{)/i.test(line)) {
        issues.push({
          line: lineNum,
          severity: 'error',
          code: 'SQL_INJECTION_RISK',
          message: 'String concatenation in SQL query exposes SQL injection vulnerability.',
          suggestedMode: 'diagnostics',
        });
      }

      if (/\b(gsk_[A-Za-z0-9_-]{12,}|AIza[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9_-]{16,})\b/.test(line)) {
        issues.push({
          line: lineNum,
          severity: 'error',
          code: 'HARDCODED_SECRET',
          message: 'Hardcoded API key detected (auto-redacted before AI & DB logging).',
          suggestedMode: 'diagnostics',
        });
      }

      if (/<script\b/i.test(line)) {
        issues.push({
          line: lineNum,
          severity: 'error',
          code: 'SCRIPT_INJECTION',
          message: 'Inline `<script>` payload detected (neutralised by security sanitiser).',
          suggestedMode: 'diagnostics',
        });
      }

      if (/\bnew\s+RegExp\s*\(/.test(line) && /\b(for|while)\s*\(/.test(code)) {
        issues.push({
          line: lineNum,
          severity: 'warning',
          code: 'REGEX_IN_LOOP',
          message: 'Compiling `new RegExp()` inside a loop wastes CPU on every iteration.',
          suggestedMode: 'optimize',
        });
      }
    });

    if (/for\s*\([^)]+\)[\s\S]*for\s*\([^)]+\)/.test(code)) {
      const firstForLine = lines.findIndex((l) => /\bfor\s*\(/.test(l)) + 1;
      issues.push({
        line: Math.max(1, firstForLine),
        severity: 'warning',
        code: 'NESTED_LOOP_QUADRATIC',
        message: 'Nested loop may run in O(n²) time — consider a Set/Map lookup.',
        suggestedMode: 'optimize',
      });
    } else if (/for\s+\w+\s+in\s+\w+:[\s\S]*if\s+\w+\s+in\s+\w+/.test(code) && !/\bset\(/.test(code)) {
      const firstForLine = lines.findIndex((l) => /^\s*for\s+/.test(l)) + 1;
      issues.push({
        line: Math.max(1, firstForLine),
        severity: 'warning',
        code: 'PY_LIST_MEMBERSHIP_LOOP',
        message: 'Repeated `in list` scan inside Python loop is O(n²); convert lookup list to a `set`.',
        suggestedMode: 'optimize',
      });
    }

    return issues;
  }

  globalObj.SaarthiDiagnostics = { scanCodeDiagnostics };
})(window);
