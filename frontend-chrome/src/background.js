const DEFAULT_API_BASE = 'http://localhost:4000';

async function getStorageState() {
  const stored = await chrome.storage.local.get([
    'apiBaseUrl',
    'jwtToken',
    'user',
    'clientId',
  ]);
  let clientId = stored.clientId;
  if (!clientId) {
    clientId = `chrome-${crypto.randomUUID()}`;
    await chrome.storage.local.set({ clientId });
  }
  return {
    apiBaseUrl: (stored.apiBaseUrl || DEFAULT_API_BASE).replace(/\/+$/, ''),
    jwtToken: stored.jwtToken || '',
    user: stored.user || null,
    clientId,
  };
}

async function handleAnalyzeCode(payload, fetchImpl = fetch) {
  const { apiBaseUrl, jwtToken, clientId } = await getStorageState();
  const headers = {
    'Content-Type': 'application/json',
    'X-Client-Id': clientId,
  };
  if (jwtToken) {
    headers.Authorization = `Bearer ${jwtToken}`;
  }

  const response = await fetchImpl(`${apiBaseUrl}/api/code/analyze`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      error: data.error || { code: 'API_ERROR', message: `HTTP ${response.status}` },
    };
  }
  return { ok: true, status: response.status, data };
}

async function handleExtensionSignup(payload, fetchImpl = fetch) {
  const { apiBaseUrl } = await getStorageState();
  const response = await fetchImpl(`${apiBaseUrl}/api/webhooks/extension-signup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': `chrome-${String(payload.email || '').trim().toLowerCase()}`,
    },
    body: JSON.stringify({ ...payload, platform: 'chrome' }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      error: data.error || { code: 'SIGNUP_ERROR', message: `HTTP ${response.status}` },
    };
  }

  await chrome.storage.local.set({
    jwtToken: data.token,
    user: data.user,
  });
  return { ok: true, status: response.status, data };
}

async function handleSendFeedback(payload, fetchImpl = fetch) {
  const { apiBaseUrl, jwtToken } = await getStorageState();
  const headers = { 'Content-Type': 'application/json' };
  if (jwtToken) headers.Authorization = `Bearer ${jwtToken}`;
  const response = await fetchImpl(`${apiBaseUrl}/api/feedback`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ ...payload, platform: 'chrome' }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      error: data.error || { code: 'FEEDBACK_ERROR', message: `HTTP ${response.status}` },
    };
  }
  return { ok: true, status: response.status, data };
}

if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!message || !message.type) return false;

    if (message.type === 'ANALYZE_CODE') {
      handleAnalyzeCode(message.payload)
        .then(sendResponse)
        .catch((err) =>
          sendResponse({
            ok: false,
            status: 0,
            error: { code: 'NETWORK_ERROR', message: err.message || 'Network error' },
          })
        );
      return true;
    }

    if (message.type === 'EXTENSION_SIGNUP') {
      handleExtensionSignup(message.payload)
        .then(sendResponse)
        .catch((err) =>
          sendResponse({
            ok: false,
            status: 0,
            error: { code: 'NETWORK_ERROR', message: err.message || 'Network error' },
          })
        );
      return true;
    }

    if (message.type === 'GET_STATUS') {
      getStorageState().then((state) => sendResponse({ ok: true, state }));
      return true;
    }

    if (message.type === 'SIGN_OUT') {
      chrome.storage.local.remove(['jwtToken', 'user']).then(() => {
        sendResponse({ ok: true });
      });
      return true;
    }

    if (message.type === 'SEND_FEEDBACK') {
      handleSendFeedback(message.payload)
        .then(sendResponse)
        .catch((err) =>
          sendResponse({
            ok: false,
            status: 0,
            error: { code: 'NETWORK_ERROR', message: err.message || 'Network error' },
          })
        );
      return true;
    }

    return false;
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    getStorageState,
    handleAnalyzeCode,
    handleExtensionSignup,
    handleSendFeedback,
  };
}
