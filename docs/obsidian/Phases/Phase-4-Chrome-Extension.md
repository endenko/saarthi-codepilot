---
title: Phase 4 — Chrome Extension (Web IDEs)
date: 2026-12-21
tags:
  - phase
  - saarthi-codepilot
phase: 4
status: done
steps_done: 4
steps_total: 4
owner: Chrome Extension
---

# Phase 4: Chrome Extension for Web IDEs (Steps 20–23)

Back to [[00-Home|Project Hub]] · Related: [[02-API-Contract]], [[06-Web-Studio-Localhost]]

- [x] **Step 20 — Chrome Manifest**: `frontend-chrome/manifest.json` (Manifest V3) targeting `https://replit.com/*`, `https://github.dev/*`, `https://*.github.dev/*`, and `https://*.app.github.dev/*`, with service worker (`src/background.js`) and toolbar popup (`popup.html`).
- [x] **Step 21 — Content Script Injection**: `frontend-chrome/src/content.js` injects a Shadow-DOM isolated Navy & Teal floating **"Ask Saarthi"** action button on supported Web IDEs.
- [x] **Step 22 — DOM Scraping**: `frontend-chrome/src/domScraper.js` extracts code & terminal error text safely from active selections, CodeMirror 6 (Replit), Monaco Editor (GitHub.dev / Codespaces), Ace Editor, and textareas.
- [x] **Step 23 — Rendering Output**: Displays Explanation, Fixed Code + Copy Code, Best Practice, and automatic "Sign in with Karya Saarthi" signup form on 429 inside the floating Shadow DOM overlay.
