---
title: Launch, Marketplace Packaging & Sentry Monitoring
date: 2026-12-21
tags:
  - saarthi-codepilot
  - release
  - monitoring
  - privacy
status: done
---

# Launch, Marketplace Packaging & Sentry Monitoring (Steps 24–30)

Back to [[00-Home|Project Hub]] · Related: [[Phase-5-Launch]], [[05-Firebase-Firestore]], [[06-Web-Studio-Localhost]]

## Release Artifacts (`dist-packages/`)

| Platform | Artifact | Ready Command / Upload Portal |
|---|---|---|
| VS Code Marketplace (\$0) | `dist-packages/saarthi-codepilot-0.1.0.vsix` | `vsce publish` (publisher: `karyasaarthi`) |
| Chrome Web Store (\$5 one-time) | `dist-packages/saarthi-codepilot-chrome-v0.1.0.zip` | Upload at Chrome Web Store Developer Console using `frontend-chrome/STORE_LISTING.md` |
| Postman Verification Suite | `docs/postman/Saarthi-CodePilot.postman_collection.json` | Import collection + `Saarthi-CodePilot.local.postman_environment.json` |
| Privacy Policy (`karyasaarthi.com`) | `web-studio/privacy.html` | Served live at `http://localhost:4000/privacy` & deployable to `https://karyasaarthi.com/privacy-policy` |

## Monitoring & Feedback Architecture (Step 30)

> [!tip] Zero-Secret Crash Telemetry
> `backend-api/src/services/monitoring/sentry.ts` configures `@sentry/node` with a `beforeSend` hook that scrubs `authorization`, `x-saarthi-signature`, `cookie`, and API keys (`gsk_*`, `AIza*`, `sk-*`) via `redactSecrets()` before events leave the host.

- **Feedback Endpoint**: `POST /api/feedback` validates `{ rating: 1..5, category, message, platform }`, sanitizes XSS/HTML payloads, and persists to Firestore `feedback/{feedbackId}` (guarded by `isValidFeedback` in `firestore.rules`) or Supabase `002_feedback_table.sql`.
- **Surfaces**: Feedback triggers are integrated into **Web Studio** (topbar modal + dashboard table), **VS Code Extension** (`saarthiCodePilot.sendFeedback` command + sidebar form), and **Chrome Extension** (`popup.html` + `SEND_FEEDBACK` service worker handler).
