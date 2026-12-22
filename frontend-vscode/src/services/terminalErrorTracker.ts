import * as vscode from 'vscode';
import {
  extractTerminalErrorSnippet,
  TERMINAL_ERROR_LINE_REGEX,
} from './terminalParser';

/**
 * Step 15: Captures real error output from VS Code's integrated terminal using
 * VS Code Shell Integration events (VS Code 1.93+), with graceful fallback on older hosts.
 */
export class TerminalErrorTracker implements vscode.Disposable {
  private lastError = '';
  private lastUpdatedAt = 0;
  private readonly disposables: vscode.Disposable[] = [];

  constructor() {
    const win = vscode.window as unknown as {
      onDidStartTerminalShellExecution?: (
        listener: (event: {
          execution: { read: () => AsyncIterable<string> };
        }) => void
      ) => vscode.Disposable;
      onDidEndTerminalShellExecution?: (
        listener: (event: { exitCode?: number }) => void
      ) => vscode.Disposable;
    };

    if (typeof win.onDidStartTerminalShellExecution === 'function') {
      this.disposables.push(
        win.onDidStartTerminalShellExecution((event) => {
          void this.consumeExecutionStream(event.execution);
        })
      );
    }

    if (typeof win.onDidEndTerminalShellExecution === 'function') {
      this.disposables.push(
        win.onDidEndTerminalShellExecution((event) => {
          if (event.exitCode === 0) {
            this.lastError = '';
          }
        })
      );
    }
  }

  private async consumeExecutionStream(execution: {
    read: () => AsyncIterable<string>;
  }): Promise<void> {
    let buffer = '';
    try {
      for await (const chunk of execution.read()) {
        buffer += chunk;
        if (buffer.length > 8000) {
          buffer = buffer.slice(-8000);
        }
      }
      const extracted = extractTerminalErrorSnippet(buffer);
      if (extracted && TERMINAL_ERROR_LINE_REGEX.test(extracted)) {
        this.recordError(extracted);
      }
    } catch {
      // Ignore closed/disposed terminal stream errors
    }
  }

  recordError(errorText: string): void {
    const snippet = extractTerminalErrorSnippet(errorText);
    if (!snippet) return;
    this.lastError = snippet;
    this.lastUpdatedAt = Date.now();
  }

  getLatestError(maxAgeMs = 10 * 60 * 1000): string {
    if (!this.lastError) return '';
    if (Date.now() - this.lastUpdatedAt > maxAgeMs) return '';
    return this.lastError;
  }

  clear(): void {
    this.lastError = '';
    this.lastUpdatedAt = 0;
  }

  dispose(): void {
    this.disposables.forEach((d) => d.dispose());
  }
}
