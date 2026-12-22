---
title: REST API & Webhook Contract
date: 2026-12-21
tags:
  - saarthi-codepilot
  - api
  - backend
status: active
---

# REST API & Webhook Contract

Back to [[00-Home|Project Hub]] · Related: [[01-Architecture]], [[04-CRM-Sync-Workflow]]

## Endpoints Overview

| Method | Path | Auth | Rate Limit | Purpose |
|---|---|---|---|---|
| `GET` | `/api/health` | Public | None | Service, storage, Redis, and AI provider readiness |
| `POST` | `/api/auth/register` | Public | None | Create Karya Saarthi account + JWT (+ optional CRM sync) |
| `POST` | `/api/auth/login` | Public | None | Authenticate credentials and issue HS256 JWT |
| `GET` | `/api/auth/me` | Bearer JWT | None | Fetch authenticated developer profile & plan |
| `POST` | `/api/code/analyze` | Optional JWT | 3/day anon, unlimited authed | Debug, optimize, or diagnose code with Groq -> Gemini fallback |
| `GET` | `/api/code/logs` | Bearer JWT | None | Paginated code analysis history (`?page=1&pageSize=20`) |
| `POST` | `/api/webhooks/user-signup` | Optional HMAC | None | Extension signup -> Karya Saarthi CRM Lead + JWT |
| `POST` | `/api/webhooks/extension-signup` | Optional HMAC | None | Alias for `/api/webhooks/user-signup` |

## `POST /api/code/analyze`

### Request
```json
{
  "code": "function sum(arr) { let total = 0; for (let i = 0; i <= arr.length; i++) total += arr[i]; return total; }",
  "errorMessage": "NaN returned for numeric array",
  "language": "javascript",
  "mode": "debug",
  "filename": "math.js"
}
```

### Success Response (`200 OK`)
```json
{
  "explanation": "The loop condition i <= arr.length accesses arr[arr.length], which is undefined and turns total into NaN.",
  "fixed_code": "function sum(arr) { let total = 0; for (let i = 0; i < arr.length; i++) total += arr[i]; return total; }",
  "best_practice": "Use strict < arr.length bounds or Array.prototype.reduce to avoid off-by-one indexing bugs.",
  "meta": {
    "provider": "groq",
    "fallbackUsed": false,
    "errorType": "RuntimeError",
    "latencyMs": 284,
    "remainingFreeRequests": 2,
    "authenticated": false,
    "secretsRedacted": false
  }
}
```

### Rate Limit Exceeded (`429 Too Many Requests`)
> [!warning] Sign-In Trigger
> When anonymous users exhaust their 3 daily fixes, the API returns `upgradeAction: "SIGN_IN_WITH_KARYA_SAARTHI"` so the VS Code / Chrome extension displays the sign-in prompt immediately.

```json
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Daily free limit of 3 AI fixes reached. Sign in with Karya Saarthi to unlock unlimited usage.",
    "upgradeAction": "SIGN_IN_WITH_KARYA_SAARTHI",
    "details": {
      "limit": 3,
      "resetAt": "2026-12-22T00:00:00.000Z",
      "retryAfterSeconds": 43200
    }
  }
}
```
