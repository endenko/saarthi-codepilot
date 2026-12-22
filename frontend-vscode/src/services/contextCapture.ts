import * as path from 'path';
import * as vscode from 'vscode';

export interface CapturedCodeContext {
  code: string;
  errorMessage: string;
  language: string;
  filename: string;
  selectionRange: vscode.Range;
}

/**
 * Pure helper to extract a meaningful line window around a cursor when
 * the user did not manually highlight a selection.
 */
export function extractLineWindow(
  lines: string[],
  cursorLine: number,
  radius = 12
): { code: string; startLine: number; endLine: number } {
  const startLine = Math.max(0, cursorLine - radius);
  const endLine = Math.min(Math.max(0, lines.length - 1), cursorLine + radius);
  return {
    code: lines.slice(startLine, endLine + 1).join('\n'),
    startLine,
    endLine,
  };
}

/**
 * Step 15: Captures highlighted code or the cursor's surrounding block,
 * along with BOTH active VS Code Problems diagnostics AND the latest
 * integrated terminal error output.
 */
export function captureActiveEditorContext(
  editor: vscode.TextEditor | undefined,
  explicitErrorMessage = '',
  latestTerminalError = ''
): CapturedCodeContext | null {
  if (!editor) return null;

  const { document, selection } = editor;
  let code: string;
  let targetRange: vscode.Range;

  if (!selection.isEmpty) {
    code = document.getText(selection);
    targetRange = new vscode.Range(selection.start, selection.end);
  } else {
    const allLines = document.getText().split(/\r?\n/);
    const windowSlice = extractLineWindow(allLines, selection.active.line);
    code = windowSlice.code;
    targetRange = new vscode.Range(
      windowSlice.startLine,
      0,
      windowSlice.endLine,
      document.lineAt(windowSlice.endLine).text.length
    );
  }

  const nearbyDiagnostics = vscode.languages
    .getDiagnostics(document.uri)
    .filter((d) => targetRange.intersection(d.range) !== undefined)
    .map((d) => `${d.source ? `[${d.source}] ` : ''}${d.message}`);

  const parts = [
    explicitErrorMessage.trim(),
    latestTerminalError.trim() ? `[Terminal] ${latestTerminalError.trim()}` : '',
    nearbyDiagnostics.join(' | '),
  ].filter(Boolean);

  return {
    code,
    errorMessage: parts.join('\n'),
    language: document.languageId || 'javascript',
    filename: path.basename(document.fileName || 'untitled'),
    selectionRange: targetRange,
  };
}
