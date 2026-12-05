/**
 * FewFeww Dashboard - Reminders & 5-Stage Nudge Ladder View
 * 
 * REACT MIGRATION NOTE:
 * Maps to `<RemindersView />` and `<NudgeLadderFeed />`.
 */

import { store } from '../store.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderRemindersView(containerEl) {
  const state = store.getState();
  const scopeTab = containerEl.dataset.scopeTab || 'my'; // 'my' | 'to_me' | 'by_me'
  const activeTab = containerEl.dataset.filterTab || 'all'; // 'all' | 'pending' | 'escalated' | 'completed'
  const sortOrder = containerEl.dataset.sortOrder || 'newest'; // 'newest' | 'oldest'

  // 1. Filter by Scope (My Reminders vs To Me vs By Me)
  let list = state.reminders;
  if (scopeTab === 'my') {
    list = list.filter(r => !r.assignedBy || r.assignedBy === 'me');
  } else if (scopeTab === 'to_me') {
    list = list.filter(r => r.assignedBy && r.assignedBy !== 'me');
  } else if (scopeTab === 'by_me') {
    list = list.filter(r => r.assignedTo && r.assignedTo !== 'me');
  }

  // 2. Filter by Status
  if (activeTab === 'pending') {
    list = list.filter(r => r.status === 'PENDING');
  } else if (activeTab === 'escalated') {
    list = list.filter(r => r.status === 'PENDING' && r.nudgeStage >= 2);
  } else if (activeTab === 'completed') {
    list = list.filter(r => r.status === 'COMPLETED');
  }

  // 3. Sort Order
  if (sortOrder === 'oldest') {
    list = [...list].reverse();
  }

  const myCount = state.reminders.filter(r => !r.assignedBy || r.assignedBy === 'me').length;
  const toMeCount = state.reminders.filter(r => r.assignedBy && r.assignedBy !== 'me').length;
  const byMeCount = state.reminders.filter(r => r.assignedTo && r.assignedTo !== 'me').length;

  containerEl.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
      <div>
        <h2 style="font-size: 20px; font-weight: 700; color: var(--text-primary);">Reminders & 5-Stage Nudge Ladder</h2>
        <p style="font-size: 13px; color: var(--text-muted); margin-top: 3px;">
          Smart follow-through that reduces friction and breaks inertia instead of producing anxiety.
        </p>
      </div>

      <div style="display: flex; align-items: center; gap: 10px;">
        <button class="btn btn-secondary btn-sm" id="explain-ladder-btn">ℹ️ How Nudge Ladder Works</button>
        <button class="btn btn-primary btn-sm" data-modal="add-reminder">+ Reminder</button>
      </div>
    </div>

    <!-- Scope Tabs (matches Reference Screenshot 6: My Reminders / To Me / By Me) -->
    <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 16px; flex-wrap: wrap;">
      <div style="display: flex; gap: 6px;">
        <button class="tasks-filter-pill ${scopeTab === 'my' ? 'active' : ''}" data-rem-scope="my">
          My Reminders (${myCount})
        </button>
        <button class="tasks-filter-pill ${scopeTab === 'to_me' ? 'active' : ''}" data-rem-scope="to_me">
          To Me (${toMeCount})
        </button>
        <button class="tasks-filter-pill ${scopeTab === 'by_me' ? 'active' : ''}" data-rem-scope="by_me">
          By Me (${byMeCount})
        </button>
      </div>

      <!-- Sort Toggle -->
      <div style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--text-muted);">
        <span>Sort:</span>
        <button class="btn btn-ghost btn-sm" id="sort-order-toggle" style="font-size: 11.5px; padding: 3px 8px;">
          ${sortOrder === 'newest' ? '⏱️ Newest first' : '⏳ Oldest first'}
        </button>
      </div>
    </div>

    <!-- Status Filter Tabs -->
    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 20px; border-bottom: 1px solid var(--border-subtle); padding-bottom: 12px;">
      <button class="tasks-filter-pill ${activeTab === 'all' ? 'active' : ''}" data-rem-tab="all">
        All
      </button>
      <button class="tasks-filter-pill ${activeTab === 'pending' ? 'active' : ''}" data-rem-tab="pending">
        Pending (${state.reminders.filter(r => r.status === 'PENDING').length})
      </button>
      <button class="tasks-filter-pill ${activeTab === 'escalated' ? 'active' : ''}" data-rem-tab="escalated">
        Escalated Stages 2-4 (${state.reminders.filter(r => r.status === 'PENDING' && r.nudgeStage >= 2).length})
      </button>
      <button class="tasks-filter-pill ${activeTab === 'completed' ? 'active' : ''}" data-rem-tab="completed">
        Completed (${state.reminders.filter(r => r.status === 'COMPLETED').length})
      </button>
    </div>

    <!-- Nudge Ladder Explanation Box (Collapsible) -->
    <div id="ladder-explainer" style="display: none; background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); padding: 18px; margin-bottom: 24px; box-shadow: var(--shadow-sm);">
      <div style="font-size: 14px; font-weight: 700; color: var(--text-primary); margin-bottom: 8px;">
        🪜 The 5-Stage Nudge Ladder Philosophy:
      </div>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; font-size: 12.5px;">
        <div style="padding: 10px; background: var(--bg-surface-subtle); border-radius: var(--radius-sm);">
          <b style="color: var(--brand-accent);">Stage 1: Soft Ping</b>
          <div style="color: var(--text-muted); margin-top: 2px;">Gentle reminder on WhatsApp/Telegram. Zero pressure.</div>
        </div>
        <div style="padding: 10px; background: var(--bg-surface-subtle); border-radius: var(--radius-sm);">
          <b style="color: var(--warning);">Stage 2: Direct Follow-Up</b>
          <div style="color: var(--text-muted); margin-top: 2px;">Polite inquiry asking if you hit a blocker or want to reschedule.</div>
        </div>
        <div style="padding: 10px; background: var(--bg-surface-subtle); border-radius: var(--radius-sm);">
          <b style="color: #ea580c;">Stage 3: Friction Reducer</b>
          <div style="color: var(--text-muted); margin-top: 2px;">AI breaks task into 3 trivial 2-minute micro-actions.</div>
        </div>
        <div style="padding: 10px; background: var(--bg-surface-subtle); border-radius: var(--radius-sm);">
          <b style="color: var(--danger);">Stage 4: Social Circle Ping</b>
          <div style="color: var(--text-muted); margin-top: 2px;">Pings your accountability buddy in your WhatsApp Circle.</div>
        </div>
        <div style="padding: 10px; background: var(--bg-surface-subtle); border-radius: var(--radius-sm);">
          <b style="color: var(--text-muted);">Stage 5: Guilt-Free Drop</b>
          <div style="color: var(--text-muted); margin-top: 2px;">Gracefully archives task. No anxiety, no endless guilt.</div>
        </div>
      </div>
    </div>

    <!-- Reminder Cards List -->
    <div class="nudge-list">
      ${list.length === 0 ? `
        <div style="padding: 48px; text-align: center; color: var(--text-muted);">
          <div style="font-size: 32px; margin-bottom: 8px;">🎉</div>
          <div style="font-weight: 600; font-size: 15px;">No reminders found in this tab</div>
          <p style="font-size: 13px; margin-top: 4px;">Click "+ Reminder" above to create one with automated follow-through.</p>
        </div>
      ` : list.map(rem => renderDetailedReminderCard(rem)).join('')}
    </div>
  `;

  // Explainer toggle
  const explainBtn = containerEl.querySelector('#explain-ladder-btn');
  const explainerBox = containerEl.querySelector('#ladder-explainer');
  if (explainBtn && explainerBox) {
    explainBtn.addEventListener('click', () => {
      const isVisible = explainerBox.style.display !== 'none';
      explainerBox.style.display = isVisible ? 'none' : 'block';
      explainBtn.textContent = isVisible ? 'ℹ️ How Nudge Ladder Works' : '✕ Hide Explainer';
    });
  }

  // Scope tabs click (My Reminders vs To Me vs By Me)
  containerEl.querySelectorAll('[data-rem-scope]').forEach(btn => {
    btn.addEventListener('click', () => {
      containerEl.dataset.scopeTab = btn.getAttribute('data-rem-scope');
      renderRemindersView(containerEl);
    });
  });

  // Sort toggle
  const sortBtn = containerEl.querySelector('#sort-order-toggle');
  if (sortBtn) {
    sortBtn.addEventListener('click', () => {
      const current = containerEl.dataset.sortOrder || 'newest';
      containerEl.dataset.sortOrder = current === 'newest' ? 'oldest' : 'newest';
      renderRemindersView(containerEl);
    });
  }

  // Filter tabs click
  containerEl.querySelectorAll('[data-rem-tab]').forEach(tabBtn => {
    tabBtn.addEventListener('click', () => {
      const tab = tabBtn.getAttribute('data-rem-tab');
      containerEl.dataset.filterTab = tab;
      renderRemindersView(containerEl);
    });
  });

  // Action buttons
  containerEl.querySelectorAll('[data-rem-action]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const action = btn.getAttribute('data-rem-action');
      const remId = btn.getAttribute('data-rem-id');

      if (action === 'done') store.completeReminder(remId);
      else if (action === 'snooze-1h') store.snoozeReminder(remId, '1h');
      else if (action === 'snooze-tomorrow') store.snoozeReminder(remId, 'tomorrow');
      else if (action === 'escalate') store.escalateNudge(remId);
      else if (action === 'drop') store.dropReminder(remId);
    });
  });

  // Modal triggers
  containerEl.querySelectorAll('[data-modal]').forEach(el => {
    el.addEventListener('click', () => {
      const modalType = el.getAttribute('data-modal');
      window.dispatchEvent(new CustomEvent('open-modal', { detail: { modalType } }));
    });
  });
}

function renderDetailedReminderCard(rem) {
  const stage = rem.nudgeStage || 1;
  const isDone = rem.status === 'COMPLETED';
  const isDropped = rem.status === 'DROPPED';

  return `
    <div class="nudge-item-card stage-${stage}" style="${isDone ? 'opacity: 0.75;' : ''}">
      <div class="nudge-top-meta">
        <div class="nudge-title-row">
          <span class="nudge-bell-icon">${isDone ? '✓' : '🔔'}</span>
          <div>
            <div class="nudge-title" style="${isDone ? 'text-decoration: line-through;' : ''}">${escapeHtml(rem.title)}</div>
            <div class="nudge-due-badge">
              <span>⏰ ${escapeHtml(rem.dueTime)}</span>
              <span>•</span>
              <span class="badge badge-default">${escapeHtml(rem.category)}</span>
              ${rem.recurrence ? `<span class="badge badge-blue">${escapeHtml(rem.recurrence)}</span>` : ''}
              ${rem.assignedBy && rem.assignedBy !== 'me' ? `<span class="badge badge-amber">From: ${escapeHtml(rem.assignedBy)}</span>` : ''}
              ${rem.assignedTo && rem.assignedTo !== 'me' ? `<span class="badge badge-purple">To: ${escapeHtml(rem.assignedTo)}</span>` : ''}
              ${rem.snoozeCount ? `<span class="badge badge-amber">Snoozed ${rem.snoozeCount}x</span>` : ''}
            </div>
          </div>
        </div>

        <div>
          <span class="badge ${isDone ? 'badge-green' : isDropped ? 'badge-default' : stage >= 4 ? 'badge-red' : stage >= 2 ? 'badge-amber' : 'badge-blue'}">
            ${isDone ? 'COMPLETED' : isDropped ? 'ARCHIVED' : `Stage ${stage} / 5`}
          </span>
        </div>
      </div>

      <!-- 5-Stage Ladder Visual Progress Bar -->
      <div class="ladder-track-container">
        <div class="ladder-header">
          <span class="ladder-stage-title">${escapeHtml(rem.stageLabel)}</span>
          <div class="ladder-step-dots">
            <span class="ladder-step ${stage >= 1 ? 'filled' : ''}"></span>
            <span class="ladder-step ${stage >= 2 ? 'filled' : ''}"></span>
            <span class="ladder-step ${stage >= 3 ? 'filled' : ''}"></span>
            <span class="ladder-step ${stage >= 4 ? 'filled' : ''}"></span>
            <span class="ladder-step ${stage >= 5 ? 'filled' : ''}"></span>
          </div>
        </div>

        ${stage === 3 && rem.frictionSteps ? `
          <div class="friction-box">
            <div class="friction-title">⚡ Friction Reducer Micro-steps:</div>
            ${rem.frictionSteps.map(step => `<div class="friction-step-item">• ${escapeHtml(step)}</div>`).join('')}
          </div>
        ` : ''}

        ${stage === 4 && rem.buddyNote ? `
          <div class="buddy-alert-box">
            <span>👥</span>
            <span>${escapeHtml(rem.buddyNote)}</span>
          </div>
        ` : ''}
      </div>

      ${!isDone && !isDropped ? `
        <div class="nudge-actions-row">
          <button class="nudge-btn nudge-btn-done" data-rem-action="done" data-rem-id="${rem.id}">
            ✓ Done (+15 Karma)
          </button>
          <button class="nudge-btn" data-rem-action="snooze-1h" data-rem-id="${rem.id}">
            ⏱️ Snooze 1h
          </button>
          <button class="nudge-btn" data-rem-action="snooze-tomorrow" data-rem-id="${rem.id}">
            ☀️ Tomorrow
          </button>
          <button class="nudge-btn nudge-btn-escalate" data-rem-action="escalate" data-rem-id="${rem.id}" title="Escalate ladder stage">
            ⚡ Escalate Stage
          </button>
          <button class="nudge-btn nudge-btn-drop" data-rem-action="drop" data-rem-id="${rem.id}" title="Archive without guilt">
            Archive (Drop)
          </button>
        </div>
      ` : ''}
    </div>
  `;
}
