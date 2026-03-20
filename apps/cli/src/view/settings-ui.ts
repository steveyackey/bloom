// =============================================================================
// Bloom Settings UI - API Key management page
// =============================================================================

/**
 * Render the settings HTML page for API key management.
 */
export function renderSettingsHTML(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Bloom Settings - API Keys</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Outfit:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>${getSettingsStyles()}</style>
</head>
<body>
  <div class="app">
    <header class="header">
      <div class="header-left">
        <a href="/" class="logo">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
            <circle cx="12" cy="12" r="4" fill="currentColor"/>
          </svg>
          <span class="logo-text">bloom settings</span>
        </a>
      </div>
      <div class="header-right">
        <a href="/" class="btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          <span>Back to View</span>
        </a>
      </div>
    </header>

    <main class="settings-main">
      <div class="settings-container">
        <div class="settings-section">
          <div class="section-header">
            <div>
              <h2 class="section-title">API Keys</h2>
              <p class="section-desc">
                Manage API keys for programmatic access to the Bloom API.
                Keys authenticate as the local user with full permissions.
              </p>
            </div>
            <button class="btn btn-primary" onclick="showCreateDialog()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 5v14M5 12h14"/>
              </svg>
              Create Key
            </button>
          </div>

          <div class="auth-notice" id="auth-notice" style="display: none;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <path d="M12 16v-4M12 8h.01"/>
            </svg>
            <span>
              No API keys exist yet. The API is currently open (local-only mode).
              Creating your first key will enable authentication on all API endpoints.
            </span>
          </div>

          <div id="keys-list" class="keys-list">
            <div class="loading-state">Loading API keys...</div>
          </div>
        </div>

        <div class="settings-section">
          <h2 class="section-title">Usage</h2>
          <p class="section-desc">Use your API key with any of the following methods:</p>
          <div class="code-examples">
            <div class="code-block">
              <div class="code-label">Authorization Header</div>
              <pre><code>curl -H "Authorization: Bearer bloom_your_key_here" \\
  http://localhost:3000/api/tasks</code></pre>
            </div>
            <div class="code-block">
              <div class="code-label">X-API-Key Header</div>
              <pre><code>curl -H "X-API-Key: bloom_your_key_here" \\
  http://localhost:3000/api/tasks</code></pre>
            </div>
            <div class="code-block">
              <div class="code-label">Query Parameter (for SSE)</div>
              <pre><code>curl "http://localhost:3000/api/events?api_key=bloom_your_key_here"</code></pre>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Create Key Dialog -->
    <div class="dialog-overlay" id="create-dialog" style="display: none;" onclick="hideCreateDialog(event)">
      <div class="dialog" onclick="event.stopPropagation()">
        <h3 class="dialog-title">Create API Key</h3>
        <p class="dialog-desc">Give your key a descriptive name so you can identify it later.</p>
        <form onsubmit="createKey(event)">
          <input type="text" id="key-name" class="input" placeholder="e.g., CI Pipeline, Mobile App, Local Dev"
                 required autofocus maxlength="100" />
          <div class="dialog-actions">
            <button type="button" class="btn" onclick="hideCreateDialog()">Cancel</button>
            <button type="submit" class="btn btn-primary" id="create-btn">Create Key</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Key Created Dialog -->
    <div class="dialog-overlay" id="created-dialog" style="display: none;" onclick="hideCreatedDialog(event)">
      <div class="dialog" onclick="event.stopPropagation()">
        <h3 class="dialog-title">API Key Created</h3>
        <p class="dialog-desc dialog-warning">
          Copy your key now. It will not be shown again.
        </p>
        <div class="key-display" id="new-key-display">
          <code id="new-key-value"></code>
          <button class="btn btn-copy" onclick="copyKey()" title="Copy to clipboard">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
            </svg>
          </button>
        </div>
        <div class="dialog-actions">
          <button class="btn btn-primary" onclick="hideCreatedDialog()">Done</button>
        </div>
      </div>
    </div>
  </div>

  <script>
${getSettingsScript()}
  </script>
</body>
</html>`;
}

function getSettingsStyles(): string {
  return `
:root {
  --bg-base: #0a0a0b;
  --bg-surface: #111113;
  --bg-elevated: #18181b;
  --bg-hover: #222226;
  --border-subtle: #27272a;
  --border-default: #3f3f46;
  --border-strong: #52525b;
  --text-primary: #fafafa;
  --text-secondary: #a1a1aa;
  --text-tertiary: #71717a;
  --text-muted: #52525b;
  --status-done: #22c55e;
  --status-blocked: #ef4444;
  --accent: #6366f1;
  --accent-muted: #4f46e5;
  --warning: #f59e0b;
  --font-sans: 'Outfit', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --header-height: 56px;
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.4);
  --shadow-md: 0 4px 12px rgba(0,0,0,0.5);
  --shadow-lg: 0 8px 24px rgba(0,0,0,0.6);
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
}

* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { height: 100%; }
body {
  font-family: var(--font-sans);
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-primary);
  background: var(--bg-base);
  -webkit-font-smoothing: antialiased;
}

.app { display: flex; flex-direction: column; min-height: 100vh; }

.header {
  height: var(--header-height);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--space-5);
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border-subtle);
  flex-shrink: 0;
}

.header-left, .header-right {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.logo {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  color: var(--text-primary);
  text-decoration: none;
}

.logo svg { color: var(--accent); }

.logo-text {
  font-weight: 600;
  font-size: 15px;
  letter-spacing: -0.02em;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.15s ease;
  text-decoration: none;
}

.btn:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
  border-color: var(--border-default);
}

.btn-primary {
  background: var(--accent);
  border-color: var(--accent);
  color: white;
}

.btn-primary:hover {
  background: var(--accent-muted);
  border-color: var(--accent-muted);
  color: white;
}

.btn-danger {
  color: var(--status-blocked);
}
.btn-danger:hover {
  background: rgba(239, 68, 68, 0.15);
  border-color: var(--status-blocked);
  color: var(--status-blocked);
}

.settings-main {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-8);
}

.settings-container {
  max-width: 800px;
  margin: 0 auto;
}

.settings-section {
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  margin-bottom: var(--space-6);
}

.section-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: var(--space-5);
  gap: var(--space-4);
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: var(--space-2);
}

.section-desc {
  font-size: 13px;
  color: var(--text-secondary);
  max-width: 500px;
}

.auth-notice {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-4);
  background: rgba(99, 102, 241, 0.08);
  border: 1px solid rgba(99, 102, 241, 0.2);
  border-radius: var(--radius-md);
  margin-bottom: var(--space-5);
  font-size: 13px;
  color: var(--text-secondary);
}

.auth-notice svg {
  flex-shrink: 0;
  color: var(--accent);
  margin-top: 1px;
}

.keys-list { display: flex; flex-direction: column; gap: var(--space-3); }

.loading-state {
  padding: var(--space-8);
  text-align: center;
  color: var(--text-tertiary);
}

.empty-keys {
  padding: var(--space-8);
  text-align: center;
  color: var(--text-tertiary);
  font-size: 13px;
}

.key-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4);
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  transition: border-color 0.15s ease;
}

.key-card:hover { border-color: var(--border-default); }

.key-card.revoked { opacity: 0.5; }

.key-info { display: flex; flex-direction: column; gap: var(--space-1); }

.key-name {
  font-weight: 500;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.key-badge {
  display: inline-flex;
  padding: 1px 6px;
  font-size: 10px;
  font-weight: 600;
  border-radius: var(--radius-sm);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.key-badge.active {
  background: rgba(34, 197, 94, 0.15);
  color: var(--status-done);
}

.key-badge.revoked {
  background: rgba(239, 68, 68, 0.15);
  color: var(--status-blocked);
}

.key-meta {
  display: flex;
  gap: var(--space-4);
  font-size: 12px;
  color: var(--text-tertiary);
  font-family: var(--font-mono);
}

.key-actions {
  display: flex;
  gap: var(--space-2);
}

.code-examples {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin-top: var(--space-4);
}

.code-block {
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.code-label {
  padding: var(--space-2) var(--space-3);
  font-size: 11px;
  font-weight: 600;
  color: var(--text-tertiary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid var(--border-subtle);
  background: var(--bg-surface);
}

.code-block pre {
  padding: var(--space-3);
  margin: 0;
  overflow-x: auto;
}

.code-block code {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.6;
}

/* Dialog */
.dialog-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  backdrop-filter: blur(4px);
}

.dialog {
  background: var(--bg-surface);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  width: 100%;
  max-width: 480px;
  box-shadow: var(--shadow-lg);
}

.dialog-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: var(--space-2);
}

.dialog-desc {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: var(--space-5);
}

.dialog-warning {
  color: var(--warning);
}

.input {
  width: 100%;
  padding: var(--space-3);
  font-family: inherit;
  font-size: 14px;
  color: var(--text-primary);
  background: var(--bg-elevated);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  outline: none;
  transition: border-color 0.15s ease;
  margin-bottom: var(--space-5);
}

.input:focus { border-color: var(--accent); }

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-3);
}

.key-display {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3);
  background: var(--bg-elevated);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  margin-bottom: var(--space-5);
}

.key-display code {
  flex: 1;
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--warning);
  word-break: break-all;
  user-select: all;
}

.btn-copy {
  flex-shrink: 0;
  padding: var(--space-2);
  background: transparent;
  border: none;
}

::-webkit-scrollbar { width: 8px; height: 8px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--border-default); border-radius: 4px; }
::-webkit-scrollbar-thumb:hover { background: var(--border-strong); }
`;
}

function getSettingsScript(): string {
  return `
let newRawKey = '';

async function loadKeys() {
  try {
    const res = await fetch('/api/api-keys');

    // If auth is required but no key provided (shouldn't happen on settings page)
    if (res.status === 401) {
      document.getElementById('keys-list').innerHTML =
        '<div class="empty-keys">Authentication required. Create a key via CLI: <code>bloom config api-key create &lt;name&gt;</code></div>';
      return;
    }

    const data = await res.json();
    renderKeys(data.keys);
  } catch (err) {
    document.getElementById('keys-list').innerHTML =
      '<div class="empty-keys">Failed to load API keys: ' + escapeHtml(err.message) + '</div>';
  }
}

function renderKeys(keys) {
  const list = document.getElementById('keys-list');
  const notice = document.getElementById('auth-notice');

  if (keys.length === 0) {
    list.innerHTML = '<div class="empty-keys">No API keys yet. Create one to enable API authentication.</div>';
    notice.style.display = 'flex';
    return;
  }

  notice.style.display = 'none';

  list.innerHTML = keys.map(key => {
    const statusBadge = key.isActive
      ? '<span class="key-badge active">Active</span>'
      : '<span class="key-badge revoked">Revoked</span>';

    const lastUsed = key.lastUsedAt || 'Never';

    const actions = key.isActive
      ? '<button class="btn btn-danger" onclick="revokeKey(\\'' + key.id + '\\')">Revoke</button>'
      : '<button class="btn btn-danger" onclick="deleteKey(\\'' + key.id + '\\')">Delete</button>';

    return '<div class="key-card' + (key.isActive ? '' : ' revoked') + '">' +
      '<div class="key-info">' +
        '<div class="key-name">' + escapeHtml(key.name) + ' ' + statusBadge + '</div>' +
        '<div class="key-meta">' +
          '<span>' + escapeHtml(key.keyPrefix) + '</span>' +
          '<span>Created: ' + escapeHtml(key.createdAt) + '</span>' +
          '<span>Last used: ' + escapeHtml(lastUsed) + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="key-actions">' + actions + '</div>' +
    '</div>';
  }).join('');
}

function showCreateDialog() {
  document.getElementById('create-dialog').style.display = 'flex';
  document.getElementById('key-name').value = '';
  document.getElementById('key-name').focus();
}

function hideCreateDialog(event) {
  if (event && event.target !== event.currentTarget) return;
  document.getElementById('create-dialog').style.display = 'none';
}

function hideCreatedDialog(event) {
  if (event && event.target !== event.currentTarget) return;
  document.getElementById('created-dialog').style.display = 'none';
  newRawKey = '';
  loadKeys();
}

async function createKey(event) {
  event.preventDefault();
  const name = document.getElementById('key-name').value.trim();
  if (!name) return;

  const btn = document.getElementById('create-btn');
  btn.disabled = true;
  btn.textContent = 'Creating...';

  try {
    const res = await fetch('/api/api-keys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });

    const data = await res.json();
    if (!res.ok) {
      alert('Error: ' + (data.error || 'Failed to create key'));
      return;
    }

    newRawKey = data.rawKey;
    document.getElementById('new-key-value').textContent = data.rawKey;
    document.getElementById('create-dialog').style.display = 'none';
    document.getElementById('created-dialog').style.display = 'flex';
  } catch (err) {
    alert('Error creating key: ' + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Create Key';
  }
}

async function copyKey() {
  try {
    await navigator.clipboard.writeText(newRawKey);
    const btn = document.querySelector('.btn-copy');
    btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--status-done)" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>';
    setTimeout(() => {
      btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
    }, 2000);
  } catch {
    // Fallback: select the text
    const el = document.getElementById('new-key-value');
    const range = document.createRange();
    range.selectNodeContents(el);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }
}

async function revokeKey(id) {
  if (!confirm('Revoke this API key? It will no longer be accepted for authentication.')) return;

  try {
    const res = await fetch('/api/api-keys/' + id + '/revoke', { method: 'POST' });
    if (res.ok) {
      loadKeys();
    } else {
      const data = await res.json();
      alert('Error: ' + (data.error || 'Failed to revoke key'));
    }
  } catch (err) {
    alert('Error revoking key: ' + err.message);
  }
}

async function deleteKey(id) {
  if (!confirm('Permanently delete this API key? This cannot be undone.')) return;

  try {
    const res = await fetch('/api/api-keys/' + id, { method: 'DELETE' });
    if (res.ok) {
      loadKeys();
    } else {
      const data = await res.json();
      alert('Error: ' + (data.error || 'Failed to delete key'));
    }
  } catch (err) {
    alert('Error deleting key: ' + err.message);
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Initialize
document.addEventListener('DOMContentLoaded', loadKeys);
`;
}
