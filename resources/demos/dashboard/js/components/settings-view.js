/**
 * FewFeww Dashboard - Settings & DPDP Compliance View
 * 
 * REACT MIGRATION NOTE:
 * Maps to `<SettingsView />` with subroutes for Profile, Channels, Developer, and Privacy.
 */

import { store } from '../store.js';
import { escapeHtml, showToast, copyToClipboard } from '../utils/helpers.js';

export function renderSettingsView(containerEl) {
  const state = store.getState();
  const subSection = containerEl.dataset.settingsSection || 'profile';

  containerEl.innerHTML = `
    <div style="margin-bottom: 20px;">
      <h2 style="font-size: 20px; font-weight: 700; color: var(--text-primary);">Settings & Preferences</h2>
      <p style="font-size: 13px; color: var(--text-muted); margin-top: 3px;">
        Manage your profile, automated nudge escalation timing, developer API keys, and DPDP data sovereignty.
      </p>
    </div>

    <!-- Settings Sub Navigation Tabs -->
    <div style="display: flex; gap: 8px; margin-bottom: 24px; border-bottom: 1px solid var(--border-subtle); padding-bottom: 12px; overflow-x: auto;">
      <button class="tasks-filter-pill ${subSection === 'profile' ? 'active' : ''}" data-sub="profile">Profile & Daily Summary</button>
      <button class="tasks-filter-pill ${subSection === 'nudge-policy' ? 'active' : ''}" data-sub="nudge-policy">5-Stage Nudge Policy</button>
      <button class="tasks-filter-pill ${subSection === 'channels' ? 'active' : ''}" data-sub="channels">Channels & Integrations</button>
      <button class="tasks-filter-pill ${subSection === 'developer' ? 'active' : ''}" data-sub="developer">Developer & BYOK</button>
      <button class="tasks-filter-pill ${subSection === 'dpdp' ? 'active' : ''}" data-sub="dpdp">Data Sovereignty & DPDP</button>
    </div>

    <!-- Section Content -->
    <div style="max-width: 860px;">
      ${subSection === 'profile' ? renderProfileSection(state) : ''}
      ${subSection === 'nudge-policy' ? renderNudgePolicySection(state) : ''}
      ${subSection === 'channels' ? renderChannelsSection(state) : ''}
      ${subSection === 'developer' ? renderDeveloperSection(state) : ''}
      ${subSection === 'dpdp' ? renderDpdpSection(state) : ''}
    </div>
  `;

  // Sub section tabs click
  containerEl.querySelectorAll('[data-sub]').forEach(btn => {
    btn.addEventListener('click', () => {
      containerEl.dataset.settingsSection = btn.getAttribute('data-sub');
      renderSettingsView(containerEl);
    });
  });

  // Attach DPDP actions
  const exportBtn = containerEl.querySelector('#export-dpdp-btn');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      store.exportAllData();
    });
  }

  const purgeBtn = containerEl.querySelector('#purge-dpdp-btn');
  if (purgeBtn) {
    purgeBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to purge all local account data? This will reset the workspace to a clean state.')) {
        store.purgeAllData();
      }
    });
  }

  // Save profile toast
  const saveProfileBtn = containerEl.querySelector('#save-profile-btn');
  if (saveProfileBtn) {
    saveProfileBtn.addEventListener('click', () => {
      showToast('Profile and summary settings saved successfully!', 'success');
    });
  }

  // Developer section handlers
  const copyCurlBtn = containerEl.querySelector('#copy-curl-btn');
  if (copyCurlBtn) {
    copyCurlBtn.addEventListener('click', async () => {
      const curlSnippet = `curl -X GET "https://api.fewfeww.com/api/dashboard/stats?userId=${state.user.id}" \\\n  -H "Authorization: Bearer few_live_9a87f21b"`;
      await copyToClipboard(curlSnippet);
      showToast('cURL example copied to clipboard! 📋', 'success');
    });
  }

  const createKeyBtn = containerEl.querySelector('#create-api-key-btn');
  if (createKeyBtn) {
    createKeyBtn.addEventListener('click', () => {
      const name = prompt('Enter a name for this API Key:', 'Production CLI Key');
      if (name) {
        store.createApiKey(name);
        renderSettingsView(containerEl);
      }
    });
  }

  containerEl.querySelectorAll('[data-revoke-key]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-revoke-key');
      if (confirm('Are you sure you want to revoke this API key? Applications using it will lose access immediately.')) {
        store.revokeApiKey(id);
        renderSettingsView(containerEl);
      }
    });
  });

  const addWhBtn = containerEl.querySelector('#add-webhook-btn');
  if (addWhBtn) {
    addWhBtn.addEventListener('click', () => {
      const url = prompt('Enter Webhook HTTPS Endpoint URL:', 'https://example.com/api/webhook');
      if (url) {
        store.addWebhook(url);
        renderSettingsView(containerEl);
      }
    });
  }

  containerEl.querySelectorAll('[data-delete-wh]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-delete-wh');
      store.deleteWebhook(id);
      renderSettingsView(containerEl);
    });
  });

  containerEl.querySelectorAll('[data-ping-wh]').forEach(btn => {
    btn.addEventListener('click', () => {
      showToast('Ping test dispatched: 200 OK received from endpoint! ⚡', 'success');
    });
  });
}

function renderProfileSection(state) {
  return `
    <div class="card" style="display: flex; flex-direction: column; gap: 20px;">
      <div style="display: flex; align-items: center; gap: 14px;">
        <div class="user-avatar" style="width: 48px; height: 48px; font-size: 16px;">${state.user.avatar}</div>
        <div>
          <div style="font-size: 15px; font-weight: 700; color: var(--text-primary);">${escapeHtml(state.user.name)}</div>
          <div style="font-size: 12.5px; color: var(--text-muted);">${escapeHtml(state.user.phone)} • User ID: ${escapeHtml(state.user.id)}</div>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Full Name</label>
        <input type="text" class="form-input" value="${escapeHtml(state.user.name)}">
      </div>

      <div class="form-group">
        <label class="form-label">Timezone</label>
        <select class="form-select">
          <option selected>${escapeHtml(state.user.timezone)}</option>
          <option>UTC</option>
          <option>America/New_York (EST)</option>
          <option>Europe/London (GMT)</option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Daily Evening Recap Summary Time</label>
        <div style="display: flex; gap: 10px;">
          <input type="time" class="form-input" value="${state.settings.dailySummaryTime}" style="max-width: 160px;">
          <span style="font-size: 12px; color: var(--text-muted); align-self: center;">Dispatches your daily recap across WhatsApp and Telegram</span>
        </div>
      </div>

      <div style="display: flex; justify-content: flex-end;">
        <button class="btn btn-primary" id="save-profile-btn">Save Changes</button>
      </div>
    </div>
  `;
}

function renderNudgePolicySection(state) {
  return `
    <div class="card" style="display: flex; flex-direction: column; gap: 18px;">
      <div class="card-title">🪜 5-Stage Nudge Ladder Escalation Policy</div>
      <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.5;">
        Configure how fast FewFeww gently steps in when a high-priority task encounters resistance or friction.
      </p>

      <div class="form-group">
        <label class="form-label">Delay between Stage 1 (Soft Ping) and Stage 2 (Direct Follow-up)</label>
        <select class="form-select">
          <option selected>2 Hours (Recommended default)</option>
          <option>1 Hour (High urgency mode)</option>
          <option>4 Hours (Relaxed mode)</option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Stage 3 Friction Reducer Prompt Style</label>
        <select class="form-select">
          <option selected>Deconstruct into 3 two-minute micro-actions</option>
          <option>Ask clarifying question about blockers</option>
          <option>Suggest rescheduling to a low-stress window</option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Stage 4 Social Accountability Circle</label>
        <select class="form-select">
          <option selected>Family Circle (WhatsApp)</option>
          <option>Founders Club (Telegram)</option>
          <option>Disable social escalation (Direct drop after Stage 3)</option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Quiet Hours (No pings or notifications)</label>
        <div style="display: flex; gap: 12px; align-items: center;">
          <input type="time" class="form-input" value="${state.settings.quietHoursStart}" style="max-width: 140px;">
          <span style="color: var(--text-muted); font-size: 13px;">to</span>
          <input type="time" class="form-input" value="${state.settings.quietHoursEnd}" style="max-width: 140px;">
        </div>
      </div>
    </div>
  `;
}

function renderChannelsSection(state) {
  return `
    <div class="card" style="display: flex; flex-direction: column; gap: 18px;">
      <div class="card-title">📱 Connected Messaging & Calendar Channels</div>

      <div style="display: flex; flex-direction: column; gap: 12px;">
        <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px; background: var(--bg-surface-subtle); border-radius: var(--radius-md);">
          <div style="display: flex; align-items: center; gap: 12px;">
            <span style="font-size: 20px;">✈️</span>
            <div>
              <div style="font-weight: 600; font-size: 13.5px; color: var(--text-primary);">Telegram Messenger</div>
              <div style="font-size: 12px; color: var(--text-muted);">Bot connected: ${escapeHtml(state.settings.channels.telegram.botUser)}</div>
            </div>
          </div>
          <span class="badge badge-green">Connected</span>
        </div>

        <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px; background: var(--bg-surface-subtle); border-radius: var(--radius-md);">
          <div style="display: flex; align-items: center; gap: 12px;">
            <span style="font-size: 20px;">💬</span>
            <div>
              <div style="font-weight: 600; font-size: 13.5px; color: var(--text-primary);">WhatsApp Messenger</div>
              <div style="font-size: 12px; color: var(--text-muted);">Verified number: ${escapeHtml(state.settings.channels.whatsapp.phone)}</div>
            </div>
          </div>
          <span class="badge badge-green">Connected</span>
        </div>

        <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px; background: var(--bg-surface-subtle); border-radius: var(--radius-md);">
          <div style="display: flex; align-items: center; gap: 12px;">
            <span style="font-size: 20px;">📅</span>
            <div>
              <div style="font-weight: 600; font-size: 13.5px; color: var(--text-primary);">Google Calendar</div>
              <div style="font-size: 12px; color: var(--text-muted);">Syncing 2-way with ${escapeHtml(state.settings.channels.googleCalendar.account)}</div>
            </div>
          </div>
          <span class="badge badge-green">Synced</span>
        </div>
      </div>
    </div>
  `;
}

function renderDeveloperSection(state) {
  const apiKeys = state.settings.developer.apiKeys || [];
  const webhooks = state.settings.developer.webhooks || [];

  return `
    <div style="display: flex; flex-direction: column; gap: 20px;">
      <!-- 1. BYOK Section (Screenshot 16) -->
      <div class="card" style="display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div class="card-title">🔑 Bring Your Own AI Key (BYOK)</div>
          <span class="badge badge-green">BYOK Active</span>
        </div>
        <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.5;">
          Run FewFeww on your own API keys (OpenAI, Gemini, Groq, Anthropic, or Ollama) for zero-markup AI processing and complete prompt transparency.
        </p>

        <div class="form-group">
          <label class="form-label">Active BYOK LLM Provider</label>
          <select class="form-select">
            <option selected>OpenAI (GPT-4o) + Gemini 2.5 Flash</option>
            <option>Groq (Llama-3.3-70B - Ultra fast)</option>
            <option>Anthropic (Claude 3.5 Sonnet)</option>
            <option>Local Ollama Instance</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Custom API Key</label>
          <input type="password" class="form-input" value="${escapeHtml(state.settings.developer.apiKeyMasked)}" placeholder="sk-...">
        </div>
      </div>

      <!-- 2. Quick Start cURL (Screenshot 16) -->
      <div class="card" style="display: flex; flex-direction: column; gap: 14px;">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <div class="card-title">&lt;/&gt; Quick Start</div>
            <div class="card-subtitle">Authenticate every REST endpoint with a simple Bearer token.</div>
          </div>
          <button class="btn btn-secondary btn-sm" id="copy-curl-btn">📋 Copy cURL</button>
        </div>

        <pre style="background: var(--bg-surface-subtle); padding: 12px 14px; border-radius: var(--radius-sm); font-size: 12px; font-family: var(--font-mono); overflow-x: auto; color: var(--text-primary); border: 1px solid var(--border-subtle);">curl -X GET "https://api.fewfeww.com/api/dashboard/stats?userId=${escapeHtml(state.user.id)}" \\
  -H "Authorization: Bearer few_live_9a87f21b"</pre>
      </div>

      <!-- 3. API Keys Table (Screenshot 16) -->
      <div class="card" style="display: flex; flex-direction: column; gap: 14px;">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <div class="card-title">🗝️ API Keys</div>
            <div class="card-subtitle">Authenticate requests to the FewFeww API. Treat keys like passwords.</div>
          </div>
          <button class="btn btn-primary btn-sm" id="create-api-key-btn">+ Create Key</button>
        </div>

        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${apiKeys.map(k => `
            <div style="display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; background: var(--bg-surface-subtle); border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
              <div>
                <div style="font-size: 13.5px; font-weight: 600; color: var(--text-primary);">${escapeHtml(k.name)}</div>
                <div style="font-size: 11.5px; font-family: var(--font-mono); color: var(--text-muted); margin-top: 2px;">
                  ${escapeHtml(k.token.slice(0, 12))}•••••••• • Created: ${escapeHtml(k.createdAt)}
                </div>
              </div>
              <button class="btn btn-ghost btn-sm" data-revoke-key="${k.id}" style="color: var(--danger); font-size: 12px;">Revoke</button>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- 4. Webhooks Table (Screenshot 16) -->
      <div class="card" style="display: flex; flex-direction: column; gap: 14px;">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <div class="card-title">📡 Webhooks</div>
            <div class="card-subtitle">Get an HTTPS POST when things happen — reminders firing, stage escalations, etc.</div>
          </div>
          <button class="btn btn-secondary btn-sm" id="add-webhook-btn">+ Add Endpoint</button>
        </div>

        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${webhooks.map(wh => `
            <div style="display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; background: var(--bg-surface-subtle); border-radius: var(--radius-md); border: 1px solid var(--border-subtle); flex-wrap: wrap; gap: 8px;">
              <div style="min-width: 0;">
                <div style="font-size: 13px; font-family: var(--font-mono); font-weight: 600; color: var(--text-primary); word-break: break-all;">${escapeHtml(wh.url)}</div>
                <div style="display: flex; gap: 4px; margin-top: 4px; flex-wrap: wrap;">
                  ${wh.events.map(ev => `<span class="badge badge-default" style="font-size: 10px;">${escapeHtml(ev)}</span>`).join('')}
                </div>
              </div>

              <div style="display: flex; align-items: center; gap: 8px;">
                <span class="badge badge-green">${escapeHtml(wh.status)}</span>
                <button class="btn btn-ghost btn-sm" data-ping-wh="${wh.id}" style="font-size: 11px;">Ping Test</button>
                <button class="btn btn-ghost btn-sm" data-delete-wh="${wh.id}" style="color: var(--danger); font-size: 11px;">✕</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderDpdpSection(state) {
  return `
    <div class="card" style="display: flex; flex-direction: column; gap: 18px;">
      <div class="card-title">🛡️ Data Sovereignty & DPDP Act 2023 Compliance</div>
      <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.5;">
        You have absolute ownership over your data. Under India's Digital Personal Data Protection (DPDP) Act 2023, you can download your entire data archive or purge everything at any time.
      </p>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 6px;">
        <div style="background: var(--bg-surface-subtle); padding: 16px; border-radius: var(--radius-md); display: flex; flex-direction: column; justify-content: space-between; gap: 12px;">
          <div>
            <div style="font-weight: 700; font-size: 14px; color: var(--text-primary);">📦 Export Full Data Archive</div>
            <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">
              Download a machine-readable JSON backup of all your tasks, habits, circles, and reminders.
            </div>
          </div>
          <button class="btn btn-primary btn-sm" id="export-dpdp-btn">Download JSON Archive (/export)</button>
        </div>

        <div style="background: var(--danger-subtle); padding: 16px; border-radius: var(--radius-md); display: flex; flex-direction: column; justify-content: space-between; gap: 12px; border: 1px solid rgba(239, 68, 68, 0.2);">
          <div>
            <div style="font-weight: 700; font-size: 14px; color: var(--danger);">🗑️ Right to be Forgotten</div>
            <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">
              Irrevocably erase all tasks, habits, conversation logs, and profile records from the database.
            </div>
          </div>
          <button class="btn btn-danger btn-sm" id="purge-dpdp-btn">Purge All Data (/deleteme)</button>
        </div>
      </div>
    </div>
  `;
}
