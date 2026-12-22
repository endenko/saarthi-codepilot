# Saarthi CodePilot — Phase 1 & 2 Architecture Memory

## Repository Structure
- `backend-api/`: Node.js + Express + TypeScript REST API (`src/app.ts`, `src/index.ts`)
- `frontend-vscode/`: VS Code Extension manifest (`package.json`), API contracts (`src/types/api.ts`), and Phase 1 entry (`src/extension.ts`)
- `docs/obsidian/`: Obsidian Knowledge Vault (`00-Home.md`, `Saarthi-CodePilot-Architecture.canvas`, `Roadmap-Tracker.base`, Phase 1-5 notes)
- `graphify-out/`: Persistent Graphify knowledge graph (`graph.json`, `graph.html`, `GRAPH_REPORT.md`, `obsidian/`)

## Core Backend Symbols
- `createApp` (`backend-api/src/app.ts`): DI Express factory wiring health, auth, code analysis, and CRM webhooks.
- `AIOrchestrator` (`backend-api/src/services/ai/aiOrchestrator.ts`): Routes `GroqProvider` (Llama-3 primary) -> `GeminiProvider` (fallback on 429/5xx/timeout/invalid JSON).
- `DEBUGGER_SYSTEM_PROMPT` (`backend-api/src/services/ai/prompts.ts`): Strict 3-key JSON debugger prompt (`explanation`, `fixed_code`, `best_practice`) with `<UNTRUSTED_CODE>` delimiters.
- `RedisRateLimitStore` / `createFreeTierRateLimiter` (`backend-api/src/services/cache/redisClient.ts`, `backend-api/src/middleware/rateLimiter.ts`): Atomic Lua script enforcing 3 free fixes/day for non-logged-in users; authenticated Karya Saarthi JWTs bypass limit.
- `CRMService` (`backend-api/src/services/crm/crmService.ts`): Maps signups to Karya Saarthi CRM (`Source = "Saarthi CodePilot"`, `Interest = "Tech/Development Services"`), honours atomic `Idempotency-Key`, signs outbound webhooks with HMAC-SHA256, and triggers welcome email.
- `sanitizeCodeInput` / `sanitizePlainText` / `redactSecrets` (`backend-api/src/utils/sanitizer.ts`, `backend-api/src/utils/logger.ts`): Redacts leaked API keys (`gsk_*`, `AIza*`, `sk-*`, Bearer, private keys) and neutralizes `<script>` / prompt delimiter breakouts.

## Next Milestones (Phases 3-5)
- Phase 3: Full Navy/Teal VS Code WebviewPanel, DiagnosticCollection real-time squiggles, Hover Explain & Fix action, Sign in with Karya Saarthi UI.
- Phase 4: Chrome Extension Manifest V3 for Replit & GitHub Codespaces.
- Phase 5: Postman latency benchmarks (<1.5s), E2E multi-language testing, Privacy Policy, Marketplace publishing, Sentry.
