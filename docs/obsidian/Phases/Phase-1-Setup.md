---
title: Phase 1 — Setup & Architecture
date: 2026-12-21
tags:
  - phase
  - saarthi-codepilot
phase: 1
status: done
steps_done: 5
steps_total: 5
owner: Backend & Architecture
---

# Phase 1: Setup & Architecture (Steps 1–5)

Back to [[00-Home|Project Hub]]

- [x] **Step 1 — Project Initialisation**: Monorepo initialized with Git, `frontend-vscode` (TypeScript), and `backend-api` (Node.js/Express/TypeScript).
- [x] **Step 2 — Backend Database Setup**: Supabase/PostgreSQL SQL migration (`users`, `code_logs`, `crm_leads`) + `SupabaseDataStore` & `InMemoryDataStore`.
- [x] **Step 3 — AI API Selection**: `GroqProvider` (Llama-3 primary) + `GeminiProvider` (automatic fallback) behind `AIOrchestrator`.
- [x] **Step 4 — Extension Manifest**: `frontend-vscode/package.json` configured with language activation events, Navy/Teal activity bar sidebar webview, commands, menus, keybindings, and settings.
- [x] **Step 5 — Authentication Flow**: Scrypt password hashing + HS256 JWT issuance/verification (`JwtService`) and `optionalAuth` / `requireAuth` middleware.
