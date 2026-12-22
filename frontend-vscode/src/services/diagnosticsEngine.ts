export type DiagnosticKind = 'error' | 'warning';

export interface CodeFinding {
  line: number; // 0-based line index for VS Code Range
  startChar: number;
  endChar: number;
  severity: DiagnosticKind;
  code: string;
  message: string;
  suggestedMode: 'debug' | 'optimize' | 'diagnostics';
}

export interface DiagnosticScanOptions {
  enableRealtimeDiagnostics?: boolean;
  enableCodeOptimiser?: boolean;
}

/**
 * Pure real-time scanner (Step 16) that detects logic errors (red squiggles)
 * and inefficient code patterns (yellow squiggles) without external network round-trips.
 */
export function scanSourceForFindings(
  text: string,
  options: DiagnosticScanOptions = {}
): CodeFinding[] {
  const enableLogic = options.enableRealtimeDiagnostics !== false;
  const enableOptimizer = options.enableCodeOptimiser !== false;
  const lines = text.split(/\r?\n/);
  const findings: CodeFinding[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (enableLogic) {
      const offByOne = line.match(
        /<=[\s]*(?:[a-zA-Z0-9_]+\.length|len\([^)]+\)|[a-zA-Z0-9_]+\.size\(\))/
      );
      if (offByOne && offByOne.index !== undefined) {
        findings.push({
          line: i,
          startChar: offByOne.index,
          endChar: offByOne.index + offByOne[0].length,
          severity: 'error',
          code: 'SAARTHI_OFF_BY_ONE',
          message: 'Logic error: off-by-one loop bound (<= length) reads past the last element.',
          suggestedMode: 'debug',
        });
      }

      const condAssign = line.match(/if\s*\([^=!<>\n]*[^=!<>]=[^=][^)\n]*\)/);
      if (condAssign && condAssign.index !== undefined) {
        findings.push({
          line: i,
          startChar: condAssign.index,
          endChar: condAssign.index + condAssign[0].length,
          severity: 'error',
          code: 'SAARTHI_COND_ASSIGN',
          message: 'Logic error: assignment (=) inside if-condition instead of comparison (===).',
          suggestedMode: 'debug',
        });
      }

      const pyMutable = line.match(/def\s+\w+\([^)]*=\s*(\[\]|\{\})/);
      if (pyMutable && pyMutable.index !== undefined) {
        findings.push({
          line: i,
          startChar: pyMutable.index,
          endChar: pyMutable.index + pyMutable[0].length,
          severity: 'error',
          code: 'SAARTHI_PY_MUTABLE_DEFAULT',
          message: 'Logic error: mutable default argument shares state across function calls.',
          suggestedMode: 'debug',
        });
      }

      const secret = line.match(
        /\b(gsk_[A-Za-z0-9_-]{12,}|AIza[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9_-]{16,})\b/
      );
      if (secret && secret.index !== undefined) {
        findings.push({
          line: i,
          startChar: secret.index,
          endChar: secret.index + secret[0].length,
          severity: 'error',
          code: 'SAARTHI_HARDCODED_SECRET',
          message: 'Security warning: hardcoded API key detected; move to environment variables.',
          suggestedMode: 'diagnostics',
        });
      }
    }

    if (enableOptimizer) {
      const regexInLoop =
        /\bfor\s*\(|\bwhile\s*\(/.test(text) && line.match(/new\s+RegExp\s*\(/);
      if (regexInLoop && regexInLoop.index !== undefined) {
        findings.push({
          line: i,
          startChar: regexInLoop.index,
          endChar: regexInLoop.index + regexInLoop[0].length,
          severity: 'warning',
          code: 'SAARTHI_REGEX_ALLOC',
          message: 'Code Optimiser: hoist RegExp compilation outside loops to avoid repeated allocation.',
          suggestedMode: 'optimize',
        });
      }
    }
  }

  if (enableOptimizer && /for\s*\([^)]+\)[\s\S]*for\s*\([^)]+\)/.test(text)) {
    const outerIndex = lines.findIndex((l) => /\bfor\s*\(/.test(l));
    if (outerIndex >= 0) {
      const col = Math.max(0, lines[outerIndex].indexOf('for'));
      findings.push({
        line: outerIndex,
        startChar: col,
        endChar: Math.max(col + 3, lines[outerIndex].length),
        severity: 'warning',
        code: 'SAARTHI_NESTED_LOOP',
        message: 'Code Optimiser: nested O(n²) loop detected; consider optimizing with a Set or Map.',
        suggestedMode: 'optimize',
      });
    }
  }

  return findings;
}
