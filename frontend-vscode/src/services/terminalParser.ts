// Strips ANSI escape sequences from integrated terminal streams
const ANSI_ESCAPE_REGEX = /\u001b\[[0-9;]*[a-zA-Z]/g;

export const TERMINAL_ERROR_LINE_REGEX =
  /(Error:|Exception:|Traceback|TypeError|SyntaxError|ReferenceError|RangeError|ZeroDivisionError|SegmentationFault|Segmentation fault|AssertionError|CompileError|ERR!|FATAL|FAILED)/i;

/**
 * Pure helper to strip ANSI color codes and extract the most relevant error lines
 * from raw integrated terminal output (usable in both VS Code host and unit tests).
 */
export function extractTerminalErrorSnippet(rawOutput: string, maxChars = 1200): string {
  const cleaned = rawOutput.replace(ANSI_ESCAPE_REGEX, '').replace(/\r/g, '');
  const lines = cleaned
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return '';

  const matchingIndices: number[] = [];
  lines.forEach((line, idx) => {
    if (TERMINAL_ERROR_LINE_REGEX.test(line)) {
      matchingIndices.push(idx);
    }
  });

  if (matchingIndices.length > 0) {
    const lastIdx = matchingIndices[matchingIndices.length - 1];
    const start = Math.max(0, lastIdx - 2);
    const end = Math.min(lines.length, lastIdx + 3);
    return lines.slice(start, end).join('\n').slice(0, maxChars);
  }

  return lines.slice(-5).join('\n').slice(0, maxChars);
}
