---
title: Saarthi CodePilot Web Studio (Localhost)
date: 2026-12-21
tags:
  - saarthi-codepilot
  - frontend
  - web-studio
status: active
---

# Saarthi CodePilot Web Studio (`http://localhost:4000`)

Back to [[00-Home|Project Hub]] · Related: [[01-Architecture]], [[05-Firebase-Firestore]]

## Interactive Capabilities

Served directly by `backend-api` from `web-studio/` with strict Helmet CSP (`script-src 'self'`, zero inline scripts):

1. **IDE Studio Workbench**:
   - Line-numbered code editor with JavaScript, TypeScript, Python, and C++ buggy presets (off-by-one bug, O(n²) optimizer target, Python mutable default, C++ nullptr, secret redaction test).
   - Real-time client scanner (`web-studio/diagnostics.js`) displaying red logic squiggles and amber optimization warnings with one-click **Explain & Fix**.
   - Structured 3-key AI response (`explanation`, `fixed_code`, `best_practice`) with **Copy code** and **Apply to editor** actions.
   - Live 3/3 daily free quota pill that triggers the **Sign in with Karya Saarthi** modal on the 4th anonymous fix.
2. **Firebase & CRM Live Monitor**:
   - Real-time metrics from `GET /api/dashboard/overview` (`users`, `code_logs`, `crm_leads`, storage mode, avg latency).
3. **Phase 3 & Phase 4 Extension Previews**:
   - Live interactive **VS Code Sidebar** preview and **Chrome Manifest V3 Monaco DOM Scraper** simulator (`Ask Saarthi` floating overlay).
