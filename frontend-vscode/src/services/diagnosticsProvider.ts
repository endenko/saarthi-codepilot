import * as path from 'path';
import * as vscode from 'vscode';
import { SaarthiApiClient } from './apiClient';
import { scanSourceForFindings } from './diagnosticsEngine';

const DIAGNOSTIC_SOURCE = 'Saarthi CodePilot';
const AI_DIAGNOSTIC_SOURCE = 'Saarthi CodePilot (AI)';
const SUPPORTED_LANGUAGES = [
  'javascript',
  'typescript',
  'javascriptreact',
  'typescriptreact',
  'python',
  'cpp',
  'c',
  'java',
];

/**
 * Step 16: Hooks into VS Code's DiagnosticCollection API to show BOTH:
 * 1. Instant local red/yellow squiggles while typing (0 ms latency).
 * 2. Async AI-generated diagnostics via POST /api/code/analyze (mode: 'diagnostics')
 *    on save (when enabled for signed-in users) or on demand.
 * Plus Hover "Explain & Fix" button and lightbulb Quick Fix CodeActionProvider.
 */
export class SaarthiDiagnosticsManager implements vscode.Disposable {
  private readonly collection: vscode.DiagnosticCollection;
  private readonly aiDiagnosticsByUri = new Map<string, vscode.Diagnostic[]>();
  private readonly disposables: vscode.Disposable[] = [];

  constructor(private readonly apiClient?: SaarthiApiClient) {
    this.collection = vscode.languages.createDiagnosticCollection('saarthi-codepilot');

    const selector: vscode.DocumentSelector = SUPPORTED_LANGUAGES.map((language) => ({
      language,
      scheme: 'file',
    }));

    const hoverProvider = vscode.languages.registerHoverProvider(selector, {
      provideHover: (document, position) => {
        const diagnostics = (this.collection.get(document.uri) ?? []).filter((d) =>
          d.range.contains(position)
        );
        if (diagnostics.length === 0) return undefined;

        const first = diagnostics[0];
        const isOptimize = first.severity === vscode.DiagnosticSeverity.Warning;
        const cmdName = isOptimize
          ? 'saarthiCodePilot.optimizeCode'
          : 'saarthiCodePilot.explainAndFix';
        const ctaLabel = isOptimize ? '$(zap) Optimize with Saarthi' : '$(sparkle) Explain & Fix';

        const md = new vscode.MarkdownString(
          `**${first.source || DIAGNOSTIC_SOURCE}**\n\n${first.message}\n\n[${ctaLabel}](command:${cmdName})`,
          true
        );
        md.isTrusted = true;
        return new vscode.Hover(md, first.range);
      },
    });

    const codeActionProvider = vscode.languages.registerCodeActionsProvider(
      selector,
      {
        provideCodeActions: (_document, _range, context) => {
          const saarthiDiags = context.diagnostics.filter(
            (d) => d.source === DIAGNOSTIC_SOURCE || d.source === AI_DIAGNOSTIC_SOURCE
          );
          if (saarthiDiags.length === 0) return [];

          const explainAction = new vscode.CodeAction(
            'Saarthi CodePilot: Explain & Fix',
            vscode.CodeActionKind.QuickFix
          );
          explainAction.command = {
            command: 'saarthiCodePilot.explainAndFix',
            title: 'Explain & Fix with Saarthi CodePilot',
          };
          explainAction.diagnostics = saarthiDiags;
          explainAction.isPreferred = true;

          const optimizeAction = new vscode.CodeAction(
            'Saarthi CodePilot: Optimize Code',
            vscode.CodeActionKind.RefactorRewrite
          );
          optimizeAction.command = {
            command: 'saarthiCodePilot.optimizeCode',
            title: 'Optimize Code with Saarthi CodePilot',
          };
          optimizeAction.diagnostics = saarthiDiags;

          return [explainAction, optimizeAction];
        },
      },
      {
        providedCodeActionKinds: [
          vscode.CodeActionKind.QuickFix,
          vscode.CodeActionKind.RefactorRewrite,
        ],
      }
    );

    this.disposables.push(
      this.collection,
      hoverProvider,
      codeActionProvider,
      vscode.workspace.onDidOpenTextDocument((doc) => this.refreshDocument(doc)),
      vscode.workspace.onDidChangeTextDocument((event) =>
        this.refreshDocument(event.document)
      ),
      vscode.workspace.onDidSaveTextDocument((doc) => {
        const cfg = vscode.workspace.getConfiguration('saarthiCodePilot');
        if (cfg.get<boolean>('enableAiDiagnosticsOnSave', false)) {
          void this.runAiDiagnostics(doc);
        }
      }),
      vscode.workspace.onDidCloseTextDocument((doc) => {
        this.aiDiagnosticsByUri.delete(doc.uri.toString());
        this.collection.delete(doc.uri);
      })
    );

    vscode.workspace.textDocuments.forEach((doc) => this.refreshDocument(doc));
  }

  refreshDocument(document: vscode.TextDocument): void {
    if (!SUPPORTED_LANGUAGES.includes(document.languageId)) {
      return;
    }

    const cfg = vscode.workspace.getConfiguration('saarthiCodePilot');
    const findings = scanSourceForFindings(document.getText(), {
      enableRealtimeDiagnostics: cfg.get<boolean>('enableRealtimeDiagnostics', true),
      enableCodeOptimiser: cfg.get<boolean>('enableCodeOptimiser', true),
    });

    const localDiags = findings.map((finding) => {
      const range = new vscode.Range(
        finding.line,
        finding.startChar,
        finding.line,
        finding.endChar
      );
      const severity =
        finding.severity === 'error'
          ? vscode.DiagnosticSeverity.Error
          : vscode.DiagnosticSeverity.Warning;
      const diag = new vscode.Diagnostic(range, finding.message, severity);
      diag.source = DIAGNOSTIC_SOURCE;
      diag.code = finding.code;
      return diag;
    });

    const aiDiags = this.aiDiagnosticsByUri.get(document.uri.toString()) ?? [];
    this.collection.set(document.uri, [...localDiags, ...aiDiags]);
  }

  /**
   * Calls POST /api/code/analyze (mode: 'diagnostics') and publishes AI-generated
   * warnings into VS Code's DiagnosticCollection.
   */
  async runAiDiagnostics(document: vscode.TextDocument): Promise<number> {
    if (!this.apiClient || !SUPPORTED_LANGUAGES.includes(document.languageId)) {
      return 0;
    }

    const text = document.getText().trim();
    if (!text) return 0;

    try {
      const result = await this.apiClient.analyzeCode({
        code: text.slice(0, 12_000),
        language: document.languageId,
        mode: 'diagnostics',
        filename: path.basename(document.fileName || 'untitled'),
      });

      const firstNonEmptyLine = Math.max(
        0,
        document
          .getText()
          .split(/\r?\n/)
          .findIndex((line) => line.trim().length > 0)
      );
      const lineLen = document.lineAt(firstNonEmptyLine).text.length;
      const range = new vscode.Range(firstNonEmptyLine, 0, firstNonEmptyLine, Math.max(1, lineLen));

      const aiDiag = new vscode.Diagnostic(
        range,
        `${result.explanation} (Best practice: ${result.best_practice})`,
        vscode.DiagnosticSeverity.Warning
      );
      aiDiag.source = AI_DIAGNOSTIC_SOURCE;
      aiDiag.code = 'SAARTHI_AI_DIAGNOSTIC';

      this.aiDiagnosticsByUri.set(document.uri.toString(), [aiDiag]);
      this.refreshDocument(document);
      return 1;
    } catch {
      return 0;
    }
  }

  dispose(): void {
    this.aiDiagnosticsByUri.clear();
    this.disposables.forEach((d) => d.dispose());
  }
}
