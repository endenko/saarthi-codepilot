document.addEventListener('DOMContentLoaded', () => {
  const apiInput = document.getElementById('api-url');
  const statusEl = document.getElementById('status');
  const fbText = document.getElementById('fb-text');

  chrome.runtime.sendMessage({ type: 'GET_STATUS' }, (res) => {
    if (res && res.ok) {
      apiInput.value = res.state.apiBaseUrl;
      statusEl.textContent = res.state.user
        ? `Signed in as ${res.state.user.name} (Unlimited)`
        : 'Free tier active (3 fixes/day)';
    }
  });

  document.getElementById('save-btn').addEventListener('click', async () => {
    const val = apiInput.value.trim() || 'http://localhost:4000';
    await chrome.storage.local.set({ apiBaseUrl: val });
    statusEl.textContent = 'API endpoint saved.';
  });

  document.getElementById('signout-btn').addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'SIGN_OUT' }, () => {
      statusEl.textContent = 'Signed out.';
    });
  });

  document.getElementById('fb-btn').addEventListener('click', () => {
    const msg = fbText.value.trim();
    if (msg.length < 3) {
      statusEl.textContent = 'Please enter at least 3 characters.';
      return;
    }
    chrome.runtime.sendMessage(
      { type: 'SEND_FEEDBACK', payload: { rating: 5, category: 'ux', message: msg } },
      (res) => {
        if (res && res.ok) {
          fbText.value = '';
          statusEl.textContent = 'Feedback sent — thank you!';
        } else {
          statusEl.textContent = res?.error?.message || 'Could not send feedback.';
        }
      }
    );
  });
});
