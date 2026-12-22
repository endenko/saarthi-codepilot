import * as vscode from 'vscode';
import { SaarthiApiClient, SaarthiApiError } from '../services/apiClient';
import { captureActiveEditorContext } from '../services/contextCapture';
import { AnalysisMode, ExtensionSignupRequest } from '../types/api';
import { buildSaarthiWebviewHtml } from './panelHtml';

type WebviewMessage =
  | { type: 'analyze'; mode: AnalysisMode }
  | { type: 'copyCode'; code: string }
  | { type: 'applyCode'; code: string }
  | { type: 'signup'; payload: ExtensionSignupRequest }
  | {
      type: 'feedback';
      payload: { rating: number; category: 'bug' | 'feature' | 'accuracy' | 'ux'; message: string };
    };

/**
 * Steps 14, 18, 19: Hosts the Navy Blue & Teal Saarthi CodePilot sidebar webview,
 * wires Copy Code / Apply Fix into the active editor, and drives Karya Saarthi CRM signup.
 */
export class SaarthiPanelProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'saarthiCodePilot.sidebar';
  private view?: vscode.WebviewView;
  private lastSelectionRange?: vscode.Range;

  constructor(
    private readonly context: vscode.ExtensionContext,
    private readonly apiClient: SaarthiApiClient,
    private readonly onQuotaUpdate: (label: string) => void,
    private readonly getLatestTerminalError: () => string = () => ''
  ) {}

  resolveWebviewView(webviewView: vscode.WebviewView): void {
    this.view = webviewView;
    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this.context.extensionUri],
    };
    webviewView.webview.html = buildSaarthiWebviewHtml(webviewView.webview.cspSource);

    webviewView.webview.onDidReceiveMessage(async (msg: WebviewMessage) => {
      if (msg.type === 'analyze') {
        await this.analyzeActiveEditor(msg.mode);
      } else if (msg.type === 'copyCode') {
        await vscode.env.clipboard.writeText(msg.code);
        vscode.window.showInformationMessage('Saarthi CodePilot: Fixed code copied.');
      } else if (msg.type === 'applyCode') {
        await this.applyFixedCode(msg.code);
      } else if (msg.type === 'signup') {
        await this.handleSignup(msg.payload);
      } else if (msg.type === 'feedback') {
        await this.handleFeedback(msg.payload);
      }
    });
  }

  async revealAndPromptSignIn(): Promise<void> {
    await vscode.commands.executeCommand('saarthiCodePilot.sidebar.focus');
    this.view?.webview.postMessage({
      type: 'quotaExceeded',
      message: 'Sign in with Karya Saarthi to unlock unlimited AI fixes.',
    });
  }

  async analyzeActiveEditor(mode: AnalysisMode): Promise<void> {
    const editor = vscode.window.activeTextEditor;
    const captured = captureActiveEditorContext(editor, '', this.getLatestTerminalError());
    if (!captured) {
      vscode.window.showWarningMessage('Saarthi CodePilot: Open a code file to analyze.');
      return;
    }

    this.lastSelectionRange = captured.selectionRange;
    await vscode.commands.executeCommand('saarthiCodePilot.sidebar.focus');
    this.view?.webview.postMessage({
      type: 'loading',
      message: `Analysing ${captured.filename} (${mode})...`,
    });

    try {
      const response = await this.apiClient.analyzeCode({
        code: captured.code,
        errorMessage: captured.errorMessage,
        language: captured.language,
        mode,
        filename: captured.filename,
      });

      this.view?.webview.postMessage({ type: 'result', data: response });
      if (response.meta.authenticated) {
        this.onQuotaUpdate('Saarthi: Unlimited');
      } else if (typeof response.meta.remainingFreeRequests === 'number') {
        this.onQuotaUpdate(`Saarthi: ${response.meta.remainingFreeRequests}/3 Free`);
      }
    } catch (error) {
      if (
        error instanceof SaarthiApiError &&
        error.statusCode === 429 &&
        error.upgradeAction === 'SIGN_IN_WITH_KARYA_SAARTHI'
      ) {
        this.onQuotaUpdate('Saarthi: 0/3 Free (Sign In)');
        this.view?.webview.postMessage({
          type: 'quotaExceeded',
          message: error.message,
        });
        return;
      }

      const message =
        error instanceof Error ? error.message : 'Unable to reach Saarthi CodePilot backend.';
      this.view?.webview.postMessage({ type: 'error', message });
    }
  }

  private async applyFixedCode(fixedCode: string): Promise<void> {
    const editor = vscode.window.activeTextEditor;
    if (!editor || !fixedCode) return;

    const range = this.lastSelectionRange ?? editor.selection;
    await editor.edit((editBuilder) => {
      editBuilder.replace(range, fixedCode);
    });
    vscode.window.showInformationMessage('Saarthi CodePilot: Applied fix to editor.');
  }

  private async handleSignup(payload: ExtensionSignupRequest): Promise<void> {
    try {
      const result = await this.apiClient.signupWithKaryaSaarthi(payload);
      await this.context.secrets.store('saarthiCodePilot.jwt', result.token);
      this.onQuotaUpdate(`Saarthi: ${result.user.name} (Unlimited)`);
      this.view?.webview.postMessage({
        type: 'signedIn',
        user: result.user,
        welcomeMessage: result.lead.welcomeEmailMessage,
      });
      vscode.window.showInformationMessage(
        `Welcome to Saarthi CodePilot, ${result.user.name}! Unlimited usage unlocked.`
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Signup failed.';
      this.view?.webview.postMessage({ type: 'error', message });
    }
  }

  private async handleFeedback(payload: {
    rating: number;
    category: 'bug' | 'feature' | 'accuracy' | 'ux';
    message: string;
  }): Promise<void> {
    try {
      const res = await this.apiClient.submitFeedback(payload);
      this.view?.webview.postMessage({ type: 'feedbackSaved', message: res.message });
      vscode.window.showInformationMessage('Saarthi CodePilot: Thank you for your feedback!');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to send feedback.';
      this.view?.webview.postMessage({ type: 'error', message });
    }
  }
}
