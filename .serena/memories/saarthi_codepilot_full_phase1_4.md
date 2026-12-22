# Saarthi CodePilot — Phases 1–4, Firebase Firestore & Web Studio Memory

## Active Components
- **Backend API (`backend-api/`)**: Express + TypeScript on `http://localhost:4000`.
  - **Firebase Cloud Firestore (`backend-api/src/db/firebaseClient.ts`, `firestoreRepository.ts`)**: `FirestoreDataStore` implementing `users`, `user_emails`, `code_logs`, `crm_leads`, `crm_idempotency` with atomic transactions. Protected by `firestore.rules` (authored via `firestore-rules-author`), `firebase.json`, and `firestore.indexes.json`.
  - **AI Pipeline**: `GroqProvider` (Llama-3 primary) -> `GeminiProvider` (fallback) -> optional `localDemoAnalyzer` when `ENABLE_LOCAL_AI_FALLBACK=true`.
  - **Dashboard API (`backend-api/src/routes/dashboardRoutes.ts`)**: `GET /api/dashboard/overview` and `GET /api/dashboard/leads`.
- **Web Studio (`web-studio/`)**: Navy Blue (`#0B1F3A`) & Teal (`#14B8A6`) developer workbench served at `http://localhost:4000` with strict Helmet CSP (`script-src 'self'`), real-time linter (`diagnostics.js`), Explain & Fix side panel, Karya Saarthi sign-in modal, Firebase & CRM monitor, and Phase 3/4 extension simulators.
- **Phase 3 VS Code Extension (`frontend-vscode/`)**: `extension.ts`, `SaarthiDiagnosticsManager` (`DiagnosticCollection` + Hover Explain & Fix + Quick Fix CodeActions), `SaarthiPanelProvider` (CSP nonce Navy/Teal webview), `captureActiveEditorContext`, `SaarthiApiClient` (SecretStorage JWT + 429 quota handling).
- **Phase 4 Chrome Extension (`frontend-chrome/`)**: Manifest V3 targeting Replit & GitHub Codespaces (`manifest.json`, `src/domScraper.js`, `src/content.js` Shadow DOM floating Ask Saarthi overlay, `src/background.js`, `popup.html`/`popup.js`).
- **Obsidian Vault (`docs/obsidian/`)**: Updated Phase 1–4 `status: done`, `05-Firebase-Firestore.md`, `06-Web-Studio-Localhost.md`, `Saarthi-CodePilot-Architecture.canvas` (16 nodes, 10 edges), `Roadmap-Tracker.base`.
