<div align="center">
  <img src="web-studio/assets/brand-logo.png" alt="Karya Saarthi — Saarthi CodePilot" width="110" />
  <h1>Saarthi CodePilot</h1>
  <p><strong>AI-Powered Real-Time Debugging, Code Optimisation &amp; Developer Studio by Karya Saarthi</strong></p>
  <p>Maintained by <a href="https://github.com/Endenko"><strong>Endenko</strong></a> · Live Demo: <a href="https://saarthi-codepilot.vercel.app"><strong>saarthi-codepilot.vercel.app</strong></a></p>

  <p>
    <a href="https://saarthi-codepilot.vercel.app"><img src="https://img.shields.io/badge/Live-Vercel%20Production-000000?style=flat-square&logo=vercel" alt="Live on Vercel" /></a>
    <img src="https://img.shields.io/badge/Platform-Web%20Studio%20%7C%20VS%20Code%20%7C%20Chrome%20MV3-0D9488?style=flat-square" alt="Platform" />
    <img src="https://img.shields.io/badge/AI-Groq%20Llama--3%20%E2%86%92%20Gemini%20Fallback-0B1F3A?style=flat-square" alt="AI" />
    <img src="https://img.shields.io/badge/Database-Firebase%20Firestore%20%7C%20Supabase-F59E0B?style=flat-square" alt="Database" />
    <img src="https://img.shields.io/badge/Tests-28%2F28%20Passing-10B981?style=flat-square" alt="Tests" />
    <img src="https://img.shields.io/badge/License-MIT-64748B?style=flat-square" alt="License" />
  </p>
</div>

---

## Overview

**Saarthi CodePilot** is a full-stack AI debugging and code optimization suite built for **Karya Saarthi**. It combines a local **Web Studio**, a **Visual Studio Code Extension**, a **Chrome Manifest V3 Extension** (for Replit & GitHub Codespaces), and an **Express/TypeScript Backend API** backed by **Firebase Cloud Firestore** (with optional Supabase PostgreSQL), **Redis rate limiting**, **Karya Saarthi CRM lead sync**, and **Sentry telemetry**.

### Key Capabilities

| Surface | Highlights |
| --- | --- |
| **Web Studio (`web-studio/`)** | Interactive IDE workbench on `http://localhost:4000` with live syntax highlighting, red/amber wavy logic & optimizer squiggles, **16 multi-language bug/security samples** (JS, TS, Python, C++, Java), **8 designer themes** × **5 backgrounds** × **2 surfaces** (Crisp Solid / Frosted Glass), **Command Palette (`Ctrl+K`)**, click-to-jump diagnostics, line-by-line Diff View, one-click Apply & Undo Fix, offline Secret/XSS Scanner, and live Firebase/CRM dashboard. |
| **VS Code Extension (`frontend-vscode/`)** | Real-time `DiagnosticCollection` squiggles, hover **"Explain & Fix"** & Quick Fix `CodeActionProvider`, live integrated terminal error capture, CSP-hardened Webview side panel, Karya Saarthi auth, feedback, and scrubbed Sentry telemetry. Packaged as `.vsix`. |
| **Chrome Extension (`frontend-chrome/`)** | Manifest V3 extension targeting `https://replit.com/*` and `https://github.dev/*` with Shadow DOM floating **"Ask Saarthi"** button, Monaco / CodeMirror / Ace DOM code extraction, and floating AI fix overlay. |
| **Backend API (`backend-api/`)** | Express + TypeScript with **Groq Llama-3** primary inference + automatic **Gemini** fallback (and optional deterministic local fallback for offline demos), HS256 JWT + scrypt auth, Redis 3-free-fixes/day rate limiting, automatic secret & XSS sanitization, Karya Saarthi CRM webhook sync (`Source = "Saarthi CodePilot"`), and Resend welcome emails. |

---

## Architecture

```mermaid
flowchart LR
  subgraph Clients
    WS["Web Studio (localhost:4000)"]
    VSC["VS Code Extension (.vsix)"]
    CHR["Chrome Extension (MV3)"]
  end

  subgraph Backend["Backend API (Express / TypeScript)"]
    SEC["Helmet CSP + Secret/XSS Sanitizer"]
    RL["Redis Rate Limiter (3 free/day)"]
    AI["AI Orchestrator (Groq Llama-3 -> Gemini)"]
    CRM["CRM Webhook & Welcome Email"]
  end

  subgraph Data["Persistence & Observability"]
    FB["Firebase Cloud Firestore + firestore.rules"]
    SB["Supabase PostgreSQL (Optional)"]
    SN["Sentry Telemetry (Scrubbed)"]
  end

  WS & VSC & CHR --> SEC
  SEC --> RL --> AI
  SEC --> CRM
  AI & CRM --> FB
  AI & CRM -.-> SB
  Backend --> SN
```

---

## Repository Structure

```text
.
├── backend-api/          # Express/TypeScript API, AI orchestrator, auth, Redis, CRM, Firestore & Supabase repos
├── web-studio/           # Zero-build CSP-compliant Web Studio UI (8 themes, Ctrl+K palette, live CRM monitor, /privacy)
├── frontend-vscode/      # VS Code Extension (TypeScript, DiagnosticCollection, Webview side panel, Vitest)
├── frontend-chrome/      # Chrome Manifest V3 Extension for Replit & GitHub.dev (DOM scraper, Shadow DOM overlay)
├── dist-packages/        # Packaged release artifacts (Chrome .zip; .vsix generated via vsce)
├── docs/
│   ├── obsidian/         # Obsidian Knowledge Vault (30-step roadmap, Canvas architecture, Bases tracker)
│   └── postman/          # Postman v2.1 API verification collection & environment
├── graphify-out/         # Persistent Graphify knowledge graph (graph.html, graph.json, GRAPH_REPORT.md)
├── firebase.json         # Firebase Firestore config
├── firestore.rules       # Server-mediated Cloud Firestore Security Rules
└── firestore.indexes.json
```

---

## Quick Start

### 1. Clone &amp; Install Dependencies

```bash
git clone https://github.com/Endenko/saarthi-codepilot.git
cd saarthi-codepilot
npm --prefix backend-api install
npm --prefix frontend-vscode install
```

### 2. Configure Environment

Copy `backend-api/.env.example` to `backend-api/.env` and set your keys (or run in local demo mode without external API keys):

```env
PORT=4000
JWT_SECRET=change-me-to-a-long-random-secret
GROQ_API_KEY=
GEMINI_API_KEY=
ENABLE_LOCAL_AI_FALLBACK=true
DATABASE_PROVIDER=auto
FIREBASE_PROJECT_ID=saarthi-codepilot-dev
FREE_DAILY_LIMIT=3
```

### 3. Run the Backend & Web Studio

```bash
npm run dev:backend
```

Open in your browser:
- **Web Studio**: `http://localhost:4000`
- **Privacy Policy**: `http://localhost:4000/privacy`
- **Health Endpoint**: `http://localhost:4000/api/health`

### 4. Run Full Monorepo Verification

```bash
npm run verify
```

Runs TypeScript typecheck, production builds, and all unit/integration tests across `backend-api` (18 tests), `frontend-vscode` (6 tests), and `frontend-chrome` (4 tests).

---

## Web Studio Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl + K` | Open Command Palette (themes, backgrounds, 16 code samples, views, actions) |
| `Ctrl + Enter` | Run **Explain & Fix** on current code |
| `Ctrl + Shift + O` | Run **Code Optimiser** |
| `Ctrl + Shift + T` | Cycle through the **8 Brand Themes** |
| `?` | Open Keyboard Shortcuts help |
| `Esc` | Close active modal or popover |

---

## Key API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Live service health, storage engine, and AI provider status |
| `POST` | `/api/code/analyze` | Debug, optimize, or run logic checks (`{ explanation, fixed_code, best_practice }`) |
| `POST` | `/api/auth/signup` | Register user (scrypt + JWT), unlock unlimited fixes, and trigger CRM lead sync |
| `POST` | `/api/auth/login` | Authenticate existing user and return JWT |
| `POST` | `/api/webhooks/extension-signup` | Karya Saarthi CRM lead sync (`Source = "Saarthi CodePilot"`, welcome email) |
| `POST` | `/api/feedback` | Submit developer rating/review to Firestore/storage |
| `GET` | `/api/dashboard/overview` | Live telemetry for `users`, `code_logs`, `crm_leads`, and `feedback` |

---

## Installing Extensions

- **VS Code Extension**:
  ```bash
  npm --prefix frontend-vscode run build
  code --install-extension dist-packages/saarthi-codepilot-0.1.0.vsix
  ```
- **Chrome Extension (Manifest V3)**:
  1. Open `chrome://extensions`
  2. Enable **Developer mode**
  3. Click **Load unpacked** and select `frontend-chrome/`

---

## Security & Privacy

- Strict Helmet **Content Security Policy** (`script-src 'self'`, zero inline `<script>` or `style="..."` in Web Studio).
- Automatic redaction of leaked secrets (`gsk_*`, `AIza*`, `sk-*`, Bearer tokens, PEM keys) and XSS `<script>` tags before AI calls or database logging.
- Server-mediated Cloud Firestore rules in [`firestore.rules`](firestore.rules).

---

## License

MIT © Karya Saarthi · Maintained by [Endenko](https://github.com/Endenko)
