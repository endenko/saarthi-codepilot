# Chrome Web Store Submission Listing — Saarthi CodePilot (Step 29)

## Store Metadata
- **Extension Name**: Saarthi CodePilot — AI Debugger for Web IDEs
- **Publisher**: Karya Saarthi (`karyasaarthi.com`)
- **Category**: Developer Tools
- **Privacy Policy URL**: `https://karyasaarthi.com/privacy-policy`
- **Support URL**: `https://karyasaarthi.com/support`
- **Package File**: `dist-packages/saarthi-codepilot-chrome-v0.1.0.zip`

## Single Purpose Description
Saarthi CodePilot injects an on-demand floating "Ask Saarthi" debugging and optimization assistant into Replit and GitHub Codespaces editors so developers can explain, fix, and optimize buggy code without leaving their browser IDE.

## Permission Justifications
- `storage`: Stores the user's configured backend URL, anonymous client ID, and optional Karya Saarthi JWT session token locally in `chrome.storage.local`.
- `activeTab`: Reads only the active supported Web IDE tab when the developer clicks "Ask Saarthi".
- `clipboardWrite`: Powers the one-click "Copy Code" button inside the floating AI response overlay.
- Host permissions (`https://replit.com/*`, `https://github.dev/*`, `https://*.github.dev/*`, `https://*.app.github.dev/*`): Strictly scoped to supported Web IDEs so the floating button never loads on unrelated websites.

## Publishing Checklist ($5 One-Time Chrome Web Store Developer Fee)
1. Register publisher account at https://chrome.google.com/webstore/devconsole ($5 one-time fee).
2. Upload `dist-packages/saarthi-codepilot-chrome-v0.1.0.zip`.
3. Paste the Single Purpose Description & Permission Justifications above.
4. Link `https://karyasaarthi.com/privacy-policy` (HTML source ready at `web-studio/privacy.html`).
5. Upload 1280x800 screenshots of the Navy & Teal Web IDE floating overlay and submit for review.
