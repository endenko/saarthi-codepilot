---
title: Supabase / PostgreSQL Database Schema
date: 2026-12-21
tags:
  - saarthi-codepilot
  - database
  - supabase
status: active
---

# Supabase / PostgreSQL Database Schema

Back to [[00-Home|Project Hub]] · Migration source: `backend-api/supabase/migrations/001_initial_schema.sql`

## Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ CODE_LOGS : generates
    USERS ||--o{ CRM_LEADS : syncs

    USERS {
        uuid id PK
        text name
        text email UK
        text phone
        text password_hash
        text plan
        timestamptz created_at
        timestamptz updated_at
    }

    CODE_LOGS {
        uuid id PK
        uuid user_id FK
        text client_fingerprint
        text language
        text mode
        text code_snippet
        text error_message
        text error_type
        text ai_provider
        boolean fallback_used
        jsonb ai_response
        integer latency_ms
        timestamptz created_at
    }

    CRM_LEADS {
        uuid id PK
        uuid user_id FK
        text name
        text email
        text phone
        text source
        text interest
        text crm_sync_status
        text crm_external_id
        boolean welcome_email_triggered
        text welcome_email_message
        text idempotency_key UK
        text request_hash
        text last_error
        timestamptz created_at
        timestamptz updated_at
    }
```

## Storage Strategy

> [!tip] Zero-Friction Local & Test Mode
> `DataStore` abstracts `SupabaseDataStore` (used automatically when `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are configured) and `InMemoryDataStore` (used automatically in local dev & automated tests without external credentials).
