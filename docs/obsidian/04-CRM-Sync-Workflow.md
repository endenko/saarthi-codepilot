---
title: Karya Saarthi CRM Sync Workflow
date: 2026-12-21
tags:
  - saarthi-codepilot
  - crm
  - webhooks
status: active
---

# Karya Saarthi CRM Sync Workflow

Back to [[00-Home|Project Hub]] · Related: [[02-API-Contract]], [[03-Database-Schema]]

## End-to-End Flow

1. **Extension UI**: Developer clicks **"Sign Up / Log In"** in the VS Code or Chrome side panel and submits `Name`, `Email`, and `Phone`.
2. **Backend Webhook**: Extension sends a POST request to `/api/webhooks/extension-signup` (or `/api/webhooks/user-signup`) with an optional `Idempotency-Key` and HMAC signature (`X-Saarthi-Signature`).
3. **CRM Lead Mapping**:
   - `source`: `"Saarthi CodePilot"`
   - `interest`: `"Tech/Development Services"`
   - Sanitized `name`, normalized `email`, sanitized `phone`
4. **Atomic Idempotency**:
   - Backed by a `UNIQUE` constraint on `crm_leads.idempotency_key`.
   - Replaying the same `Idempotency-Key` with the identical payload returns `200 OK` without creating duplicate CRM leads.
   - Reusing the same `Idempotency-Key` with a different payload fails loudly with `422 VALIDATION_ERROR`.
5. **Welcome Email Trigger**:
   > [!quote] Automated Developer Consultation Email
   > "Welcome to CodePilot! Need help with a bigger project? Reply to this email to get a free consultation."
6. **Unlimited Access Unlocked**: Backend signs and returns a Karya Saarthi JWT so subsequent `/api/code/analyze` requests bypass the 3/day Redis cap.
