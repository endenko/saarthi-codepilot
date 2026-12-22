# Graph Report - Building_project  (2026-12-21)

## Corpus Check
- Corpus is ~34,071 words - fits in a single context window. You may not need a graph.

## Summary
- 731 nodes · 1515 edges · 36 communities (25 shown, 11 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 73 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Express App & Config
- VS Code Extension & Telemetry
- Auth, Rate Limit & Security
- Backend Dependencies & Sentry
- Launch, Privacy & Obsidian Hub
- VS Code Marketplace Manifest
- Repositories & CRM Integration
- AI Architecture & Theme Specs
- AI Orchestrator & Analyzer
- Firebase Firestore & Rules Specs
- VS Code Extension Contributions
- Chrome Extension Package & Worker
- Serena Project Configuration
- Chrome Manifest V3 Config
- Backend TypeScript Configuration
- VS Code TypeScript Configuration
- Firestore Data Store Methods
- In-Memory Store & Feedback
- Monorepo Workspace Scripts
- Localhost Web Studio UI
- CRM Lead Sync Operations
- DataStore Interface Contract
- User Account Repository Queries
- Supabase Data Store Methods
- Phase 5 Launch Test Harness
- Firestore Unit Test Harness
- Navy & Teal SVG Brand Icon
- VS Code 128px PNG Icon
- Chrome 128px Store Icon
- Chrome 16px Toolbar Favicon
- Chrome 48px Management Icon
- Extension Interactive Previews
- IDE Studio Capabilities

## God Nodes (most connected - your core abstractions)
1. `DataStore` - 33 edges
2. `createApp()` - 24 edges
3. `CRMLeadRecord` - 24 edges
4. `SupabaseDataStore` - 22 edges
5. `InMemoryDataStore` - 21 edges
6. `AppConfig` - 20 edges
7. `FirestoreDataStore` - 20 edges
8. `UserRecord` - 18 edges
9. `Logger` - 17 edges
10. `JwtService` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Phase 3 VS Code Extension Active Components` --semantically_similar_to--> `Phase 3: VS Code Extension Roadmap (Steps 13-19)`  [INFERRED] [semantically similar]
  .serena/memories/saarthi_codepilot_full_phase1_4.md → docs/obsidian/Phases/Phase-3-VSCode-Extension.md
- `Phase 4 Chrome Extension Active Components` --semantically_similar_to--> `Phase 4: Chrome Extension for Web IDEs (Steps 20-23)`  [INFERRED] [semantically similar]
  .serena/memories/saarthi_codepilot_full_phase1_4.md → docs/obsidian/Phases/Phase-4-Chrome-Extension.md
- `Zero-Secret Sentry Crash Telemetry (beforeSend Scrubbing)` --semantically_similar_to--> `Pre-Inference Secret Redaction & Firestore/scrypt Security`  [INFERRED] [semantically similar]
  docs/obsidian/07-Launch-Publishing-Monitoring.md → web-studio/privacy.html
- `Chrome Extension Scoped Permissions & Host Isolation` --semantically_similar_to--> `Chrome Web Store Limited Use & Narrow Host Permissions Policy`  [INFERRED] [semantically similar]
  frontend-chrome/STORE_LISTING.md → web-studio/privacy.html
- `Chrome Popup Feedback Form` --semantically_similar_to--> `Web Studio Developer Feedback Modal`  [INFERRED] [semantically similar]
  frontend-chrome/popup.html → web-studio/index.html

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Sanitized AI Debugging, Quota & Fallback Pipeline** — serena_memories_saarthi_codepilot_phase1_2_secret_sanitizer, serena_memories_saarthi_codepilot_phase1_2_redis_rate_limiter, serena_memories_saarthi_codepilot_phase1_2_ai_orchestrator, serena_memories_saarthi_codepilot_phase1_2_debugger_prompt, serena_memories_saarthi_codepilot_full_phase1_4_ai_pipeline [INFERRED 0.95]
- **AI Code Analysis Request & Fallback Pipeline** — docs_obsidian_02_api_contract_postapicodeanalyze, docs_obsidian_01_architecture_redisratelimiter, docs_obsidian_01_architecture_securitysanitizer, docs_obsidian_01_architecture_groqgeminifallback, docs_obsidian_01_architecture_aianalysisoutputschema, docs_obsidian_03_database_schema_codelogs [EXTRACTED 1.00]
- **Freemium Quota to Karya Saarthi CRM Lead Conversion Loop** — docs_obsidian_02_api_contract_ratelimitexceeded429, docs_obsidian_04_crm_sync_workflow_crmsyncworkflow, docs_obsidian_03_database_schema_crmleads, docs_obsidian_04_crm_sync_workflow_welcomeemailtrigger, docs_obsidian_phases_phase_1_setup_jwtservice [EXTRACTED 1.00]
- **Admin-SDK Mediated Firestore Collections & Atomic Locks** — docs_obsidian_05_firebase_firestore_admin_mediation, docs_obsidian_05_firebase_firestore_users_collection, docs_obsidian_05_firebase_firestore_code_logs_collection, docs_obsidian_05_firebase_firestore_crm_leads_collection, docs_obsidian_05_firebase_firestore_atomic_locks [EXTRACTED 1.00]
- **Cross-Surface Developer Feedback Loop (Step 30)** — docs_obsidian_07_launch_publishing_monitoring_feedback_pipeline, web_studio_index_feedback_modal, frontend_chrome_popup_feedback_form, frontend_vscode_changelog_v0_1_0, web_studio_index_firebase_crm_dashboard [EXTRACTED 1.00]
- **Marketplace Privacy, Secret Redaction & Host Scoping Compliance** — web_studio_privacy_policy_page, web_studio_privacy_secret_redaction, web_studio_privacy_narrow_host_policy, frontend_chrome_store_listing_permission_justifications, docs_obsidian_07_launch_publishing_monitoring_zero_secret_sentry [INFERRED 0.95]
- **Karya Saarthi Freemium 3/Day Rate Limit to CRM Lead Funnel** — readme_auth_rate_limiting, readme_karya_saarthi_crm_sync, web_studio_index_auth_modal, frontend_vscode_readme_freemium_auth, docs_obsidian_phases_phase_5_launch_crm_verification_flow [INFERRED 0.95]

## Communities (36 total, 11 thin omitted)

### Community 0 - "Express App & Config"
Cohesion: 0.08
Nodes (33): AppDependencies, BuiltApp, createApp(), resolveDataStore(), AppConfig, EnvSchema, loadConfig(), createFirestoreClient() (+25 more)

### Community 1 - "VS Code Extension & Telemetry"
Cohesion: 0.07
Nodes (26): activate(), ExtensionSignupResponse, SaarthiApiClient, SaarthiApiError, captureActiveEditorContext(), CapturedCodeContext, extractLineWindow(), CodeFinding (+18 more)

### Community 2 - "Auth, Rate Limit & Security"
Cohesion: 0.10
Nodes (35): toPublicUser(), createOptionalAuthMiddleware(), createRequireAuthMiddleware(), extractBearerToken(), createFreeTierRateLimiter(), AuthRouterDeps, createAuthRouter(), CodeRouterDeps (+27 more)

### Community 3 - "Backend Dependencies & Sentry"
Cohesion: 0.05
Nodes (51): dependencies, cors@^2.8.5, dotenv@^16.4.7, express@^4.21.2, firebase-admin@^14.7.0, helmet@^8.0.0, ioredis@^5.4.2, jsonwebtoken@^9.0.2 (+43 more)

### Community 4 - "Launch, Privacy & Obsidian Hub"
Cohesion: 0.09
Nodes (40): Visual Architecture Canvas (Saarthi-CodePilot-Architecture.canvas), Saarthi CodePilot Obsidian Knowledge Vault Hub, 30-Step Delivery Roadmap Tracker (Roadmap-Tracker.base), Cross-Surface Feedback API Pipeline (POST /api/feedback), Launch, Marketplace Packaging & Monitoring Guide, Marketplace Release Artifacts (dist-packages), CRM Lead Sync & Welcome Email Verification (Step 26), Backend <1.5s Latency SLA & Postman Verification (Step 24) (+32 more)

### Community 5 - "VS Code Marketplace Manifest"
Cohesion: 0.06
Nodes (38): activationEvents, bugs, url, categories, description, devDependencies, @types/node@^22.13.4, @types/vscode@^1.90.0 (+30 more)

### Community 6 - "Repositories & CRM Integration"
Cohesion: 0.12
Nodes (26): CreateFeedbackInput, CreateUserInput, CRMLeadPayload, signWebhookPayload(), SyncLeadInput, AIAnalysisOutputSchema, ClientPlatform, CodeAnalyzeInput (+18 more)

### Community 7 - "AI Architecture & Theme Specs"
Cohesion: 0.11
Nodes (27): Brand & Theme Tokens (Navy #0B1F3A & Teal #14B8A6), Gemini API (Fallback Provider), Groq API (Llama-3 Primary), Redis Rate Limiter (3 Free Requests/Day Quota), Security Sanitizer & Transport Controls (Step 12), System Architecture & AI Fallback, GET /api/auth/me, GET /api/code/logs (+19 more)

### Community 8 - "AI Orchestrator & Analyzer"
Cohesion: 0.15
Nodes (18): CreateCodeLogInput, AIOrchestrator, OrchestratedAIResult, analyzeCodeLocally(), buildUserPrompt(), DEBUGGER_SYSTEM_PROMPT, MODE_INSTRUCTIONS, AIAnalysisRequest (+10 more)

### Community 9 - "Firebase Firestore & Rules Specs"
Cohesion: 0.08
Nodes (29): Firestore code_logs Collection, Firebase Config, Security Rules & Composite Indexes, Firestore crm_leads Collection, Firebase Cloud Firestore Integration Guide, Firestore users Collection, Saarthi CodePilot Web Studio Localhost Guide, Firebase & CRM Live Monitor Capability, VS Code Extension Activation & SecretStorage JWT (+21 more)

### Community 10 - "VS Code Extension Contributions"
Cohesion: 0.07
Nodes (28): properties, title, contributes, commands, configuration, keybindings, menus, views (+20 more)

### Community 11 - "Chrome Extension Package & Worker"
Cohesion: 0.10
Nodes (16): description, devDependencies, jsdom@^26.0.0, vitest@^3.0.7, vitest, name, private, scripts (+8 more)

### Community 12 - "Serena Project Configuration"
Cohesion: 0.08
Nodes (25): activation_command, activation_command_timeout, added_modes, agent_interface, default_modes, encoding, excluded_apis, excluded_tools (+17 more)

### Community 13 - "Chrome Manifest V3 Config"
Cohesion: 0.09
Nodes (22): action, default_icon, default_popup, default_title, background, service_worker, content_scripts, 128 (+14 more)

### Community 14 - "Backend TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, declaration, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noImplicitReturns, noUnusedLocals (+10 more)

### Community 15 - "VS Code TypeScript Configuration"
Cohesion: 0.12
Nodes (16): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, lib, module, noImplicitReturns, noUnusedLocals, noUnusedParameters (+8 more)

### Community 16 - "Firestore Data Store Methods"
Cohesion: 0.14
Nodes (5): FirestoreDataStore, hashDocKey(), CreateCRMLeadInput, DashboardStats, PaginatedCodeLogs

### Community 17 - "In-Memory Store & Feedback"
Cohesion: 0.16
Nodes (3): InMemoryDataStore, CodeLogRecord, FeedbackRecord

### Community 18 - "Monorepo Workspace Scripts"
Cohesion: 0.13
Nodes (14): description, name, private, scripts, build:backend, build:vscode, dev:backend, test:backend (+6 more)

### Community 19 - "Localhost Web Studio UI"
Cohesion: 0.28
Nodes (14): closeAuthModal(), handleLoginSubmit(), handleSignupSubmit(), loadDashboardOverview(), loadPreset(), openAuthModal(), renderRealtimeDiagnostics(), runCodeAnalysis() (+6 more)

### Community 20 - "CRM Lead Sync Operations"
Cohesion: 0.33
Nodes (3): SyncLeadResult, CRMLeadRecord, CRMSyncStatus

### Community 24 - "Phase 5 Launch Test Harness"
Cohesion: 0.43
Nodes (3): createInMemoryFirestoreDouble(), docRef(), ensure()

### Community 25 - "Firestore Unit Test Harness"
Cohesion: 0.43
Nodes (3): createMockFirestore(), ensureCol(), makeDocRef()

### Community 26 - "Navy & Teal SVG Brand Icon"
Cohesion: 0.60
Nodes (5): Saarthi Brand Color Palette (#0B1F3A Navy, #14B8A6 Teal, #5EEAD4 Soft Mint), Saarthi CodePilot SVG Brand Icon, Code Brackets and Slash Visual Motif (</>), 24x24 Rounded Square Badge Container (rx=5), Saarthi CodePilot VS Code Extension Brand Identity

### Community 27 - "VS Code 128px PNG Icon"
Cohesion: 0.67
Nodes (3): Navy, Teal, and Mint Icon Palette (#0B1F3A, #14B8A6, #5EEAD4), Stylized Code Tag Emblem (</>), VS Code Marketplace PNG Icon (128x128)

## Knowledge Gaps
- **19 isolated node(s):** `Web Studio Developer Workbench Summary`, `Phase 1 & 2 Architecture Memory`, `GET /api/health`, `IDE Studio Workbench Capabilities`, `Firebase & CRM Live Monitor Capability` (+14 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 226 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `DataStore` connect `DataStore Interface Contract` to `Express App & Config`, `Auth, Rate Limit & Security`, `Repositories & CRM Integration`, `Firestore Data Store Methods`, `In-Memory Store & Feedback`, `CRM Lead Sync Operations`, `Supabase Data Store Methods`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **What connects `Web Studio Developer Workbench Summary`, `Phase 1 & 2 Architecture Memory`, `GET /api/health` to the rest of the system?**
  _19 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Express App & Config` be split into smaller, more focused modules?**
  _Cohesion score 0.07836538461538461 - nodes in this community are weakly interconnected._
- **Why does `express` connect `Auth, Rate Limit & Security` to `Express App & Config`, `Backend Dependencies & Sentry`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Should `VS Code Extension & Telemetry` be split into smaller, more focused modules?**
  _Cohesion score 0.07213114754098361 - nodes in this community are weakly interconnected._
- **Should `Auth, Rate Limit & Security` be split into smaller, more focused modules?**
  _Cohesion score 0.10062893081761007 - nodes in this community are weakly interconnected._
- **Should `Backend Dependencies & Sentry` be split into smaller, more focused modules?**
  _Cohesion score 0.05052790346907994 - nodes in this community are weakly interconnected._