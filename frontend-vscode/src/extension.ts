import crypto from 'crypto';
import * as vscode from 'vscode';
import { SaarthiApiClient } from './services/apiClient';
import { SaarthiDiagnosticsManager } from './services/diagnosticsProvider';
import { ExtensionTelemetry } from './services/telemetry';
import { TerminalErrorTracker } from './services/terminalErrorTracker';
import { SaarthiPanelProvider } from './webview/SaarthiPanelProvider';

/**
 * Step 13: Full Phase 3 activation for the Saarthi CodePilot VS Code Extension.
 * Wires real-time DiagnosticCollection, Hover Explain & Fix, Quick Fix CodeActions,
 * Navy/Teal Sidebar WebviewPanel, JWT SecretStorage, and Karya Saarthi CRM signup.
 */
export function activate(context: vscode.ExtensionContext): void {
  let clientId = context.globalState.get<string>('saarthiCodePilot.clientId');
  if (!clientId) {
    clientId = `vscode-${crypto.randomUUID()}`;
    void context.globalState.update('saarthiCodePilot.clientId', clientId);
  }

  const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  statusBar.text = '$(sparkle) Saarthi: 3/3 Free';
  statusBar.tooltip = 'Open Saarthi CodePilot AI Side Panel';
  statusBar.command = 'saarthiCodePilot.openPanel';
  statusBar.show();

  const apiClient = new SaarthiApiClient(
    () =>
      vscode.workspace
        .getConfiguration('saarthiCodePilot')
        .get<string>('apiBaseUrl', 'http://localhost:4000'),
    async () => context.secrets.get('saarthiCodePilot.jwt'),
    () => clientId!
  );

  const outputChannel = vscode.window.createOutputChannel('Saarthi CodePilot');
  const telemetry = new ExtensionTelemetry(
    () =>
      vscode.workspace
        .getConfiguration('saarthiCodePilot')
        .get<string>('sentryDsn', ''),
    (line) => outputChannel.appendLine(line)
  );

  const terminalTracker = new TerminalErrorTracker();

  const panelProvider = new SaarthiPanelProvider(
    context,
    apiClient,
    (label) => {
      statusBar.text = `$(sparkle) ${label}`;
    },
    () => terminalTracker.getLatestError()
  );

  const diagnosticsManager = new SaarthiDiagnosticsManager(apiClient);

  context.subscriptions.push(
    outputChannel,
    statusBar,
    terminalTracker,
    diagnosticsManager,
    vscode.window.registerWebviewViewProvider(SaarthiPanelProvider.viewType, panelProvider),
    vscode.commands.registerCommand('saarthiCodePilot.runAiDiagnostics', async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;
      try {
        const count = await diagnosticsManager.runAiDiagnostics(editor.document);
        vscode.window.showInformationMessage(
          count > 0
            ? `Saarthi CodePilot AI scan added ${count} diagnostic.`
            : 'Saarthi CodePilot AI scan found no issues.'
        );
      } catch (err) {
        telemetry.captureError('runAiDiagnostics', err);
      }
    }),
    vscode.commands.registerCommand('saarthiCodePilot.explainAndFix', async () => {
      try {
        await panelProvider.analyzeActiveEditor('debug');
      } catch (err) {
        telemetry.captureError('explainAndFix', err);
      }
    }),
    vscode.commands.registerCommand('saarthiCodePilot.optimizeCode', async () => {
      try {
        await panelProvider.analyzeActiveEditor('optimize');
      } catch (err) {
        telemetry.captureError('optimizeCode', err);
      }
    }),
    vscode.commands.registerCommand('saarthiCodePilot.openPanel', async () => {
      await vscode.commands.executeCommand('saarthiCodePilot.sidebar.focus');
    }),
    vscode.commands.registerCommand('saarthiCodePilot.signIn', async () => {
      await panelProvider.revealAndPromptSignIn();
    }),
    vscode.commands.registerCommand('saarthiCodePilot.sendFeedback', async () => {
      const message = await vscode.window.showInputBox({
        prompt: 'Share your feedback or bug report for Saarthi CodePilot',
        placeHolder: 'e.g. Fast Python fix, would love inline diff preview',
      });
      if (!message || message.trim().length < 3) return;
      try {
        await apiClient.submitFeedback({ rating: 5, category: 'ux', message: message.trim() });
        vscode.window.showInformationMessage('Saarthi CodePilot: Feedback submitted!');
      } catch (err) {
        telemetry.captureError('sendFeedback', err);
        vscode.window.showErrorMessage('Saarthi CodePilot: Could not submit feedback.');
      }
    }),
    vscode.commands.registerCommand('saarthiCodePilot.signOut', async () => {
      await context.secrets.delete('saarthiCodePilot.jwt');
      statusBar.text = '$(sparkle) Saarthi: 3/3 Free';
      vscode.window.showInformationMessage('Signed out of Saarthi CodePilot.');
    })
  );
}

export function deactivate(): void {
  // All providers & diagnostics disposed via context.subscriptions
}
