---
title: Phase 5 — Testing, Launch & Optimisation
date: 2026-12-21
tags:
  - phase
  - saarthi-codepilot
phase: 5
status: done
steps_done: 7
steps_total: 7
owner: QA & Release
---

# Phase 5: Testing, Launch & Optimisation (Steps 24–30)

Back to [[00-Home|Project Hub]] · Related: [[07-Launch-Publishing-Monitoring]], [[02-API-Contract]], [[05-Firebase-Firestore]]

- [x] **Step 24 — Unit Testing (Backend) & <1.5s SLA**: Postman Collection v2.1 (`docs/postman/Saarthi-CodePilot.postman_collection.json`) + automated Vitest latency benchmarks (`tests/phase5/launchVerification.test.ts`) verifying all endpoints under 1,500 ms.
- [x] **Step 25 — End-to-End Testing (Frontend)**: Multi-language real-bug E2E accuracy tests for **Python**, **JavaScript**, and **C++** across backend AI, VS Code diagnostics (`frontend-vscode/tests/multilangE2E.test.ts`), and Chrome Web IDE DOM scraper (`frontend-chrome/tests/multilangE2E.test.ts`).
- [x] **Step 26 — CRM Verification**: Verified full extension signup -> `crm_leads` (`Source = "Saarthi CodePilot"`, `Interest = "Tech/Development Services"`) -> welcome email trigger -> live dashboard visibility via `FirestoreDataStore`.
- [x] **Step 27 — Privacy Policy**: Dedicated marketplace-compliant Privacy Policy page (`web-studio/privacy.html`) served at `/privacy` & `/privacy-policy` and ready for `karyasaarthi.com/privacy-policy`.
- [x] **Step 28 — VS Code Marketplace Publishing**: Completed Marketplace metadata, `icon.png` (128×128), `README.md`, `CHANGELOG.md`, `LICENSE`, `.vscodeignore`, and packaged installable `dist-packages/saarthi-codepilot-0.1.0.vsix`.
- [x] **Step 29 — Chrome Web Store Publishing**: Added 16/48/128 PNG icons, `STORE_LISTING.md` (single purpose + permission justifications), and packaged `dist-packages/saarthi-codepilot-chrome-v0.1.0.zip`.
- [x] **Step 30 — Monitoring & Feedback Loop**: Integrated `@sentry/node` with `beforeSend` secret scrubbing, VS Code `ExtensionTelemetry`, `POST /api/feedback` + Firestore `feedback/{feedbackId}` rules (`firestore.rules`), and in-app Feedback UIs across Web Studio, VS Code, and Chrome.
