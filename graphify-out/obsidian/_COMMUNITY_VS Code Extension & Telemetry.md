---
type: community
cohesion: 0.07
members: 61
---

# VS Code Extension & Telemetry

**Cohesion:** 0.07 - loosely connected
**Members:** 61 nodes

## Members
- [[dot-analyzeActiveEditor()]] - code - frontend-vscode/src/webview/SaarthiPanelProvider.ts
- [[dot-analyzeCode()]] - code - frontend-vscode/src/services/apiClient.ts
- [[dot-applyFixedCode()]] - code - frontend-vscode/src/webview/SaarthiPanelProvider.ts
- [[dot-captureError()]] - code - frontend-vscode/src/services/telemetry.ts
- [[dot-constructor()_5]] - code - frontend-vscode/src/services/apiClient.ts
- [[dot-constructor()_6]] - code - frontend-vscode/src/services/apiClient.ts
- [[dot-constructor()_7]] - code - frontend-vscode/src/services/diagnosticsProvider.ts
- [[dot-constructor()_8]] - code - frontend-vscode/src/services/telemetry.ts
- [[dot-constructor()_9]] - code - frontend-vscode/src/webview/SaarthiPanelProvider.ts
- [[dot-dispose()]] - code - frontend-vscode/src/services/diagnosticsProvider.ts
- [[dot-endpoint()]] - code - frontend-vscode/src/services/apiClient.ts
- [[dot-getCapturedReports()]] - code - frontend-vscode/src/services/telemetry.ts
- [[dot-handleFeedback()]] - code - frontend-vscode/src/webview/SaarthiPanelProvider.ts
- [[dot-handleSignup()]] - code - frontend-vscode/src/webview/SaarthiPanelProvider.ts
- [[dot-login()]] - code - frontend-vscode/src/services/apiClient.ts
- [[dot-refreshDocument()]] - code - frontend-vscode/src/services/diagnosticsProvider.ts
- [[dot-resolveWebviewView()]] - code - frontend-vscode/src/webview/SaarthiPanelProvider.ts
- [[dot-revealAndPromptSignIn()]] - code - frontend-vscode/src/webview/SaarthiPanelProvider.ts
- [[dot-signupWithKaryaSaarthi()]] - code - frontend-vscode/src/services/apiClient.ts
- [[dot-submitFeedback()]] - code - frontend-vscode/src/services/apiClient.ts
- [[AnalysisMode]] - code - frontend-vscode/src/types/api.ts
- [[ApiErrorResponse]] - code - frontend-vscode/src/types/api.ts
- [[AuthResponse]] - code - frontend-vscode/src/types/api.ts
- [[AuthUser]] - code - frontend-vscode/src/types/api.ts
- [[CapturedCodeContext]] - code - frontend-vscode/src/services/contextCapture.ts
- [[CodeAnalyzeRequest]] - code - frontend-vscode/src/types/api.ts
- [[CodeAnalyzeResponse]] - code - frontend-vscode/src/types/api.ts
- [[CodeFinding]] - code - frontend-vscode/src/services/diagnosticsEngine.ts
- [[CrashReport]] - code - frontend-vscode/src/services/telemetry.ts
- [[DiagnosticKind]] - code - frontend-vscode/src/services/diagnosticsEngine.ts
- [[DiagnosticScanOptions]] - code - frontend-vscode/src/services/diagnosticsEngine.ts
- [[ExtensionSignupRequest]] - code - frontend-vscode/src/types/api.ts
- [[ExtensionSignupResponse]] - code - frontend-vscode/src/services/apiClient.ts
- [[ExtensionTelemetry]] - code - frontend-vscode/src/services/telemetry.ts
- [[SUPPORTED_LANGUAGES]] - code - frontend-vscode/src/services/diagnosticsProvider.ts
- [[SaarthiApiClient]] - code - frontend-vscode/src/services/apiClient.ts
- [[SaarthiApiError]] - code - frontend-vscode/src/services/apiClient.ts
- [[SaarthiDiagnosticsManager]] - code - frontend-vscode/src/services/diagnosticsProvider.ts
- [[SaarthiPanelProvider]] - code - frontend-vscode/src/webview/SaarthiPanelProvider.ts
- [[SaarthiPanelProvider.ts]] - code - frontend-vscode/src/webview/SaarthiPanelProvider.ts
- [[WebviewMessage]] - code - frontend-vscode/src/webview/SaarthiPanelProvider.ts
- [[activate()]] - code - frontend-vscode/src/extension.ts
- [[api.ts]] - code - frontend-vscode/src/types/api.ts
- [[apiClient.ts]] - code - frontend-vscode/src/services/apiClient.ts
- [[buildSaarthiWebviewHtml()]] - code - frontend-vscode/src/webview/panelHtml.ts
- [[captureActiveEditorContext()]] - code - frontend-vscode/src/services/contextCapture.ts
- [[contextCapture.ts]] - code - frontend-vscode/src/services/contextCapture.ts
- [[createCspNonce()]] - code - frontend-vscode/src/webview/panelHtml.ts
- [[deactivate()]] - code - frontend-vscode/src/extension.ts
- [[diagnosticsEngine.ts]] - code - frontend-vscode/src/services/diagnosticsEngine.ts
- [[diagnosticsProvider.ts]] - code - frontend-vscode/src/services/diagnosticsProvider.ts
- [[extension.test.ts]] - code - frontend-vscode/tests/extension.test.ts
- [[extension.ts]] - code - frontend-vscode/src/extension.ts
- [[extractLineWindow()]] - code - frontend-vscode/src/services/contextCapture.ts
- [[frontend-vscodetestsmultilangE2E.test.ts]] - code - frontend-vscode/tests/multilangE2E.test.ts
- [[panelHtml.ts]] - code - frontend-vscode/src/webview/panelHtml.ts
- [[ref_path]] - concept
- [[ref_vscode]] - concept
- [[scanSourceForFindings()]] - code - frontend-vscode/src/services/diagnosticsEngine.ts
- [[scrubCrashText()]] - code - frontend-vscode/src/services/telemetry.ts
- [[telemetry.ts]] - code - frontend-vscode/src/services/telemetry.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/VS_Code_Extension__Telemetry
SORT file.name ASC
```

## Connections to other communities
- 4 edges to [[_COMMUNITY_Repositories & CRM Integration]]
- 1 edge to [[_COMMUNITY_Express App & Config]]

## Top bridge nodes
- [[extension.ts]] - degree 12, connects to 1 community
- [[frontend-vscodetestsmultilangE2E.test.ts]] - degree 10, connects to 1 community
- [[extension.test.ts]] - degree 8, connects to 1 community
- [[panelHtml.ts]] - degree 6, connects to 1 community
- [[ref_path]] - degree 2, connects to 1 community