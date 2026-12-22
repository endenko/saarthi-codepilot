---
type: community
cohesion: 0.11
members: 35
---

# AI Architecture & Theme Specs

**Cohesion:** 0.11 - loosely connected
**Members:** 35 nodes

## Members
- [[001_initial_schema.sql Migration]] - document - docs/obsidian/03-Database-Schema.md
- [[429 RATE_LIMIT_EXCEEDED (SIGN_IN_WITH_KARYA_SAARTHI)]] - rationale - docs/obsidian/02-API-Contract.md
- [[AIAnalysisOutputSchema (Strict 3-Key Output Contract)]] - rationale - docs/obsidian/01-Architecture.md
- [[AIOrchestrator (GroqProvider & GeminiProvider)]] - concept - docs/obsidian/Phases/Phase-1-Setup.md
- [[Atomic Idempotency (Idempotency-Key)]] - rationale - docs/obsidian/04-CRM-Sync-Workflow.md
- [[Automated Developer Consultation Welcome Email Trigger]] - concept - docs/obsidian/04-CRM-Sync-Workflow.md
- [[Brand & Theme Tokens (Navy 0B1F3A & Teal 14B8A6)]] - concept - docs/obsidian/01-Architecture.md
- [[CRM Lead Mapping (Source & Interest Attribution)]] - concept - docs/obsidian/04-CRM-Sync-Workflow.md
- [[DataStore Dual Storage Strategy (SupabaseDataStore  InMemoryDataStore)]] - rationale - docs/obsidian/03-Database-Schema.md
- [[GET apiauthme]] - concept - docs/obsidian/02-API-Contract.md
- [[GET apicodelogs]] - concept - docs/obsidian/02-API-Contract.md
- [[GET apihealth]] - concept - docs/obsidian/02-API-Contract.md
- [[Gemini API (Fallback Provider)]] - concept - docs/obsidian/01-Architecture.md
- [[Groq API (Llama-3 Primary)]] - concept - docs/obsidian/01-Architecture.md
- [[Groq Llama-3 to Gemini Automatic Fallback]] - rationale - docs/obsidian/01-Architecture.md
- [[JwtService & Auth Middleware (optionalAuth  requireAuth)]] - concept - docs/obsidian/Phases/Phase-1-Setup.md
- [[Karya Saarthi CRM Sync Workflow]] - document - docs/obsidian/04-CRM-Sync-Workflow.md
- [[POST apiauthlogin]] - concept - docs/obsidian/02-API-Contract.md
- [[POST apiauthregister]] - concept - docs/obsidian/02-API-Contract.md
- [[POST apicodeanalyze]] - concept - docs/obsidian/02-API-Contract.md
- [[POST apiwebhooksuser-signup (Alias apiwebhooksextension-signup)]] - concept - docs/obsidian/02-API-Contract.md
- [[Phase 1 Setup & Architecture (Steps 1-5)]] - document - docs/obsidian/Phases/Phase-1-Setup.md
- [[Phase 2 Backend Development (Steps 6-12)]] - document - docs/obsidian/Phases/Phase-2-Backend.md
- [[Prompt Injection Defense (UNTRUSTED_CODE)]] - rationale - docs/obsidian/01-Architecture.md
- [[REST API & Webhook Contract]] - document - docs/obsidian/02-API-Contract.md
- [[Redis Rate Limiter (3 Free RequestsDay Quota)]] - concept - docs/obsidian/01-Architecture.md
- [[Secret Hygiene (redactSecrets)]] - rationale - docs/obsidian/01-Architecture.md
- [[Security Sanitizer & Transport Controls (Step 12)]] - concept - docs/obsidian/01-Architecture.md
- [[Strict 3-Key Debugger Prompt Engineering (Step 7)]] - rationale - docs/obsidian/Phases/Phase-2-Backend.md
- [[Supabase  PostgreSQL Database Schema]] - document - docs/obsidian/03-Database-Schema.md
- [[System Architecture & AI Fallback]] - document - docs/obsidian/01-Architecture.md
- [[VS Code Extension Manifest (frontend-vscodepackage.json)]] - concept - docs/obsidian/Phases/Phase-1-Setup.md
- [[code_logs Table]] - concept - docs/obsidian/03-Database-Schema.md
- [[crm_leads Table]] - concept - docs/obsidian/03-Database-Schema.md
- [[users Table]] - concept - docs/obsidian/03-Database-Schema.md

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/AI_Architecture__Theme_Specs
SORT file.name ASC
```
