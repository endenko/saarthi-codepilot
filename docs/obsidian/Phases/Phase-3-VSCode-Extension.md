---
title: Phase 3 — Frontend Development (VS Code Extension)
date: 2026-12-21
tags:
  - phase
  - saarthi-codepilot
phase: 3
status: done
steps_done: 7
steps_total: 7
owner: VS Code Extension
---

# Phase 3: Frontend Development — VS Code Extension (Steps 13–19)

Back to [[00-Home|Project Hub]] · Related: [[02-API-Contract]], [[06-Web-Studio-Localhost]]

- [x] **Step 13 — Extension Activation**: Full `frontend-vscode/src/extension.ts` wiring Status Bar, SecretStorage JWT, globalState client ID, commands, diagnostics, and WebviewViewProvider.
- [x] **Step 14 — Webview Panel Creation**: CSP-hardened Navy Blue (`#0B1F3A`) & Teal (`#14B8A6`) side panel (`src/webview/SaarthiPanelProvider.ts`, `src/webview/panelHtml.ts`).
- [x] **Step 15 — Code Context Capture**: `src/services/contextCapture.ts` captures highlighted selections or smart cursor-line windows alongside active VS Code Problems diagnostics.
- [x] **Step 16 — Diagnostic Integration (Linter)**: `src/services/diagnosticsEngine.ts` + `src/services/diagnosticsProvider.ts` publish red logic-error squiggles, amber Code Optimiser squiggles, Hover "Explain & Fix" links, and lightbulb Quick Fix CodeActions.
- [x] **Step 17 — Fetch API Call**: `src/services/apiClient.ts` connects to `POST /api/code/analyze`, `POST /api/webhooks/extension-signup`, and `POST /api/auth/login` with structured 429 quota detection.
- [x] **Step 18 — Display AI Output**: Renders explanation, fixed code with "Copy Code" and "Apply Fix to Editor", best practices, and provider/latency telemetry.
- [x] **Step 19 — Sign-up UI**: Built-in "Sign in with Karya Saarthi" form inside the sidebar webview unlocking unlimited AI fixes and syncing CRM leads.
