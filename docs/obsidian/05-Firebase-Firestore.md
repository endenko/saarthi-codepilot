---
title: Firebase Cloud Firestore Integration
date: 2026-12-21
tags:
  - saarthi-codepilot
  - firebase
  - firestore
  - security
status: active
---

# Firebase Cloud Firestore Integration

Back to [[00-Home|Project Hub]] · Related: [[03-Database-Schema]], [[04-CRM-Sync-Workflow]], [[06-Web-Studio-Localhost]]

## Collections & Security Architecture

> [!important] Admin SDK Backend Mediation
> All mutations (`users`, `code_logs`, `crm_leads`, atomic locks) run through the Express backend via `firebase-admin` (`backend-api/src/db/firebaseClient.ts` & `backend-api/src/db/firestoreRepository.ts`). Client SDK access is strictly locked down in `firestore.rules`.

| Collection | Purpose | Client Rules (`firestore.rules`) |
|---|---|---|
| `users/{userId}` | Developer accounts (`name`, `email`, `phone`, `plan`) | `get` owner-only when `hasNoExposedSecrets(resource.data)`; `list`/`write` denied |
| `code_logs/{logId}` | Sanitized AI debug/optimizer logs & telemetry | `read` owner-only (`resource.data.userId == request.auth.uid`); `write` denied |
| `crm_leads/{leadId}` | Karya Saarthi CRM leads & welcome email status | `read, write: if false` (Server Admin SDK only) |
| `crm_idempotency/{keyHash}` | Atomic transaction lock preventing duplicate CRM leads | `read, write: if false` (Server Admin SDK only) |
| `user_emails/{emailHash}` | Atomic transaction lock enforcing unique email addresses | `read, write: if false` (Server Admin SDK only) |

## Configuration Files

- `firebase.json` — Firestore rules, composite indexes, and local Emulator Suite (`127.0.0.1:8080`)
- `.firebaserc` — Default project (`saarthi-codepilot-dev`)
- `firestore.rules` — Authored via `firestore-rules-author` specialist
- `firestore.indexes.json` — Composite indexes for `code_logs (userId, createdAt DESC)` and `crm_leads (crmSyncStatus/email, createdAt DESC)`
