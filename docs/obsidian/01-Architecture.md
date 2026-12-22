---
title: System Architecture & AI Fallback
date: 2026-12-21
tags:
  - saarthi-codepilot
  - architecture
  - ai-pipeline
status: active
---

# System Architecture & AI Fallback

Back to [[00-Home|Project Hub]] · Related: [[02-API-Contract]], [[03-Database-Schema]], [[04-CRM-Sync-Workflow]]

## Brand & Theme Tokens

| Token | Value | Usage |
|---|---|---|
| Primary Navy | `#0B1F3A` | Side panel surface & extension icon |
| Accent Teal | `#14B8A6` | Explain & Fix CTA, highlights, active tab |
| Soft Mint | `#5EEAD4` | Inline accents & code diff markers |
| Error Red | `#EF4444` | Real-time logic error squiggly lines |
| Optimizer Amber | `#F59E0B` | Inefficient loop & optimization warnings |

## Groq Llama-3 to Gemini Automatic Fallback (Steps 3, 7, 8)

> [!important] Strict 3-Key Output Contract
> Every AI response is validated via Zod against `AIAnalysisOutputSchema`:
> `{ "explanation": string, "fixed_code": string, "best_practice": string }`.

```mermaid
sequenceDiagram
    participant IDE as VS Code / Chrome Ext
    participant API as Express /api/code/analyze
    participant RL as Redis Rate Limiter
    participant SAN as Security Sanitizer
    participant GROQ as Groq API (Llama-3)
    participant GEM as Gemini API (Fallback)
    participant DB as Supabase code_logs

    IDE->>API: POST /api/code/analyze (code, errorMessage, optional JWT)
    API->>RL: Check anonymous 3/day quota (skipped if JWT valid)
    RL-->>API: Allowed (remaining count) or 429 SIGN_IN_WITH_KARYA_SAARTHI
    API->>SAN: Redact API keys, neutralize script/prompt delimiters
    API->>GROQ: System prompt + <UNTRUSTED_CODE> payload
    alt Groq succeeds with valid 3-key JSON
        GROQ-->>API: { explanation, fixed_code, best_practice }
    else Groq returns 429 / 5xx / timeout / malformed JSON
        API->>GEM: Automatic fallback with JSON schema mode
        GEM-->>API: { explanation, fixed_code, best_practice }
    end
    API->>DB: Insert sanitized log (user_id, error_type, provider, latency_ms)
    API-->>IDE: 200 OK JSON + RateLimit headers
```

## Security Controls (Step 12)

1. **Boundary Validation**: Zod schemas on every request body, query, and third-party AI response.
2. **Secret Hygiene**: `redactSecrets()` strips `gsk_*`, `AIza*`, `sk-*`, `Bearer` tokens, and PEM private keys before forwarding code to external LLMs or writing to `code_logs` and structured logs.
3. **Prompt Injection Defense**: Untrusted developer code and terminal errors are delimited with `<UNTRUSTED_CODE>` / `<UNTRUSTED_ERROR>` and delimiter breakout tags are escaped.
4. **Transport & Web Protection**: Helmet CSP headers, strict CORS allowlist (`replit.com`, `github.dev`, `vscode-webview://*`), `100kb` JSON payload cap, and constant-time HMAC-SHA256 webhook verification.
