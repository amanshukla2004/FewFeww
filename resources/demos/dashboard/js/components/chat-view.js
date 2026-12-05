/**
 * FewFeww Dashboard - Chat Companion View
 * 
 * REACT MIGRATION NOTE:
 * Maps to `<ChatView />` with WebSocket or SSE connection to `/api/chat` in production.
 */

import { store } from '../store.js';
import { escapeHtml } from '../utils/helpers.js';

let activeOutsideClickListener = null;

export function renderChatView(containerEl) {
  const state = store.getState();

  // Clean up previous outside click listener if any to prevent memory leak
  if (activeOutsideClickListener) {
    document.removeEventListener('click', activeOutsideClickListener);
    activeOutsideClickListener = null;
  }

  containerEl.innerHTML = `
    <div class="chat-view-container">
      <!-- Omnichannel Connectivity Banner -->
      <div class="chat-channel-banner">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span>📱</span>
          <span><b>Omnichannel sync:</b> Chatting here also syncs seamlessly with your Telegram & WhatsApp bots.</span>
        </div>
        <div class="chat-channel-links">
          <a href="https://t.me/FewFewwDevBot" target="_blank" rel="noopener noreferrer" style="color: var(--brand-accent); font-weight: 600; text-decoration: none; font-size: 12px;">Open in Telegram ↗</a>
        </div>
      </div>

      <!-- Chat Stream Messages -->
      <div class="chat-stream" id="chat-stream">
        ${state.chatMessages.map(msg => renderChatMessage(msg)).join('')}
      </div>

      <!-- Bottom Chat Input Bar -->
      <div class="chat-input-wrapper">
        <!-- Quick Action Drawer Popover (+) -->
        <div class="quick-drawer" id="chat-quick-drawer">
          <div class="drawer-header">Quick Capture Shortcuts</div>
          <button class="drawer-item" data-action="quick-reminder">
            <span class="drawer-icon">🔔</span>
            <div>
              <div style="font-weight: 600;">Set a Reminder</div>
              <div class="drawer-item-desc">FewFeww pings you with 5-stage ladder</div>
            </div>
          </button>

          <button class="drawer-item" data-action="quick-task">
            <span class="drawer-icon">✅</span>
            <div>
              <div style="font-weight: 600;">Add a To-Do</div>
              <div class="drawer-item-desc">Straight into your categorized lists</div>
            </div>
          </button>

          <button class="drawer-item" data-action="quick-habit">
            <span class="drawer-icon">📈</span>
            <div>
              <div style="font-weight: 600;">Log Habit / Weight</div>
              <div class="drawer-item-desc">Maintain daily streaks & time series</div>
            </div>
          </button>

          <div class="drawer-header" style="margin-top: 4px;">Integrations</div>
          <button class="drawer-item" data-action="connect-telegram">
            <span class="drawer-icon">✈️</span>
            <div>
              <div style="font-weight: 600;">Telegram Bot</div>
              <div class="drawer-item-desc">@FewFewwDevBot (Active)</div>
            </div>
          </button>

          <button class="drawer-item" data-action="connect-whatsapp">
            <span class="drawer-icon">💬</span>
            <div>
              <div style="font-weight: 600;">WhatsApp Bot</div>
              <div class="drawer-item-desc">+91 98765 43210 (Active)</div>
            </div>
          </button>
        </div>

        <!-- Input Box -->
        <div class="chat-input-box">
          <button class="chat-action-btn" id="drawer-toggle-btn" title="Quick Actions Drawer">
            +
          </button>
          <button class="chat-action-btn" id="voice-memo-btn" title="Voice Input (Transcribe audio)">
            🎙️
          </button>
          <input type="text" class="chat-input-field" id="chat-input" placeholder="Message FewFeww or type 'Remind me...', 'Add todo...', 'Log weight 71kg'..." autocomplete="off">
          <button class="chat-action-btn chat-send-btn" id="chat-send-btn" title="Send Message">
            ➔
          </button>
        </div>
        <div class="chat-input-tip">
          Tip: type @ for contacts, # for circles, or talk naturally in voice memos.
        </div>
      </div>
    </div>
  `;

  // Scroll stream to bottom
  const streamEl = containerEl.querySelector('#chat-stream');
  if (streamEl) {
    streamEl.scrollTop = streamEl.scrollHeight;
  }

  // Quick Action Drawer toggle with '+' to '✕' icon morphing
  const drawerToggle = containerEl.querySelector('#drawer-toggle-btn');
  const drawer = containerEl.querySelector('#chat-quick-drawer');
  if (drawerToggle && drawer) {
    const closeDrawer = () => {
      drawer.classList.remove('open');
      drawerToggle.textContent = '+';
      drawerToggle.title = 'Quick Actions Drawer';
    };

    drawerToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = drawer.classList.toggle('open');
      drawerToggle.textContent = isOpen ? '✕' : '+';
      drawerToggle.title = isOpen ? 'Close Shortcuts' : 'Quick Actions Drawer';
    });

    activeOutsideClickListener = (e) => {
      if (drawer && !drawer.contains(e.target) && e.target !== drawerToggle) {
        closeDrawer();
      }
    };
    document.addEventListener('click', activeOutsideClickListener);
  }

  // Drawer item clicks
  containerEl.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const act = btn.getAttribute('data-action');
      if (drawer) drawer.classList.remove('open');

      if (act === 'quick-reminder') {
        window.dispatchEvent(new CustomEvent('open-modal', { detail: { modalType: 'add-reminder' } }));
      } else if (act === 'quick-task') {
        window.dispatchEvent(new CustomEvent('open-modal', { detail: { modalType: 'add-task' } }));
      } else if (act === 'quick-habit') {
        window.dispatchEvent(new CustomEvent('open-modal', { detail: { modalType: 'log-habit' } }));
      } else if (act === 'connect-telegram') {
        window.open('https://t.me/FewFewwDevBot', '_blank');
      }
    });
  });

  // Voice memo simulation
  const voiceBtn = containerEl.querySelector('#voice-memo-btn');
  if (voiceBtn) {
    voiceBtn.addEventListener('click', () => {
      const input = containerEl.querySelector('#chat-input');
      if (input) {
        input.value = "Voice note transcribed: Remind me to review the quarterly roadmap tonight at 8 PM";
        input.focus();
      }
    });
  }

  // Send message handler
  const sendBtn = containerEl.querySelector('#chat-send-btn');
  const inputEl = containerEl.querySelector('#chat-input');

  const handleSend = () => {
    if (!inputEl) return;
    const text = inputEl.value.trim();
    if (text) {
      store.sendChatMessage(text);
      inputEl.value = '';
    }
  };

  if (sendBtn && inputEl) {
    sendBtn.addEventListener('click', handleSend);
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        handleSend();
      }
    });
  }

  // Attach card action listeners inside chat stream
  containerEl.querySelectorAll('[data-chat-action]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const action = btn.getAttribute('data-chat-action');
      const remId = btn.getAttribute('data-rem-id');

      if (action === 'snooze') {
        store.snoozeReminder(remId, '1h');
      } else if (action === 'done') {
        store.completeReminder(remId);
      } else if (action === 'plan-day') {
        window.dispatchEvent(new CustomEvent('open-modal', { detail: { modalType: 'plan-day' } }));
      }
    });
  });
}

function renderChatMessage(msg) {
  const isUser = msg.sender === 'User';

  if (isUser) {
    return `
      <div class="chat-row user">
        <div class="chat-bubble">${escapeHtml(msg.text)}</div>
        <div class="chat-meta">${escapeHtml(msg.timestamp)}</div>
      </div>
    `;
  }

  // Rich AI Message Types
  if (msg.type === 'digest') {
    const c = msg.content;
    return `
      <div class="chat-row assistant">
        <div class="chat-card">
          <div class="chat-card-header">
            <span>${escapeHtml(c.title)}</span>
            <span class="badge badge-amber">Morning Plan</span>
          </div>
          <div style="font-size: 13px; font-style: italic; color: var(--text-secondary); margin-bottom: 10px;">
            "${escapeHtml(c.quote)}"
          </div>
          <div style="display: flex; flex-direction: column; gap: 4px; font-size: 13px;">
            ${c.top3.map((item, idx) => `
              <div style="display: flex; align-items: center; gap: 6px;">
                <span style="font-weight: 700; color: var(--brand-accent);">${idx + 1}.</span>
                <span>${escapeHtml(item)}</span>
              </div>
            `).join('')}
          </div>
          <div class="chat-card-actions">
            <button class="btn btn-primary btn-sm" data-chat-action="plan-day">
              Edit Focus Top 3
            </button>
          </div>
        </div>
        <div class="chat-meta">${escapeHtml(msg.sender)} • ${escapeHtml(msg.timestamp)}</div>
      </div>
    `;
  }

  if (msg.type === 'nudge_card') {
    const c = msg.content;
    return `
      <div class="chat-row assistant">
        <div class="chat-card">
          <div class="chat-card-header">
            <span>🔔 SMART REMINDER</span>
            <span class="badge badge-blue">${escapeHtml(c.stageLabel || 'Stage 1')}</span>
          </div>
          <div class="chat-card-title">${escapeHtml(c.title)}</div>
          <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 8px;">
            ⏰ ${escapeHtml(c.time)}
          </div>
          <div style="font-size: 12px; color: var(--text-secondary); background: var(--bg-surface-subtle); padding: 8px; border-radius: var(--radius-sm);">
            ${escapeHtml(c.note)}
          </div>
          <div class="chat-card-actions">
            <button class="btn btn-primary btn-sm" data-chat-action="done" data-rem-id="${c.reminderId}">
              ✓ Mark Done
            </button>
            <button class="btn btn-secondary btn-sm" data-chat-action="snooze" data-rem-id="${c.reminderId}">
              ⏱️ Snooze 1h
            </button>
          </div>
        </div>
        <div class="chat-meta">${escapeHtml(msg.sender)} • ${escapeHtml(msg.timestamp)}</div>
      </div>
    `;
  }

  // Standard assistant text bubble
  return `
    <div class="chat-row assistant">
      <div class="chat-bubble">${escapeHtml(msg.text)}</div>
      <div class="chat-meta">${escapeHtml(msg.sender)} • ${escapeHtml(msg.timestamp)}</div>
    </div>
  `;
}
