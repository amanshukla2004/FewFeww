/**
 * FewFeww Dashboard - Main Overview View
 * 
 * REACT MIGRATION NOTE:
 * Maps to `<DashboardOverview />`.
 * State is read from `store.getState()` and actions dispatch to `store`.
 */

import { store } from '../store.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderDashboardView(containerEl) {
  const state = store.getState();

  // Calculate metrics
  const pendingReminders = state.reminders.filter(r => r.status === 'PENDING');
  const completedReminders = state.reminders.filter(r => r.status === 'COMPLETED');
  const pendingTasks = state.tasks.filter(t => !t.completed);
  const completedTasks = state.tasks.filter(t => t.completed);
  const totalTasks = state.tasks.length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;

  // Time of day greeting
  const hour = new Date().getHours();
  let greeting = 'Good day';
  if (hour < 5 || hour >= 22) greeting = 'Up late';
  else if (hour < 12) greeting = 'Good morning';
  else if (hour < 17) greeting = 'Good afternoon';
  else greeting = 'Good evening';

  containerEl.innerHTML = `
    <!-- Top Greeting Header -->
    <div style="margin-bottom: 22px;">
      <div style="display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 10px;">
        <div>
          <h1 style="font-size: 24px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.02em;">
            ${greeting}, ${escapeHtml(state.user.name.split(' ')[0])}
          </h1>
          <p style="font-size: 13px; color: var(--text-muted); margin-top: 3px;">
            Monday, November 23 • ${pendingReminders.length} reminder${pendingReminders.length === 1 ? '' : 's'} scheduled today
          </p>
        </div>

        <div class="micro-tip">
          <span>💡</span>
          <span><b>The 2-minute rule:</b> If an action takes less than 2 minutes, do it immediately!</span>
        </div>
      </div>
    </div>

    <!-- Vital Few: Plan Your Day Banner -->
    <div class="focus-banner">
      <div class="focus-banner-left">
        <div class="focus-icon-box">🎯</div>
        <div>
          <div class="focus-heading">The Vital Few — Today's Top 3 Focus</div>
          <div class="focus-desc">Pick your top 3 high-impact items that truly move the needle today.</div>
          
          <!-- Render Top 3 Items if set -->
          <div style="display: flex; flex-direction: column; gap: 6px; margin-top: 10px;">
            ${state.user.top3.map(item => `
              <div style="display: flex; align-items: center; gap: 8px; font-size: 13px;">
                <input type="checkbox" class="top3-checkbox" data-top3-id="${item.id}" ${item.completed ? 'checked' : ''} style="cursor: pointer; accent-color: var(--brand-primary);">
                <span style="${item.completed ? 'text-decoration: line-through; color: var(--text-muted);' : 'color: var(--text-primary); font-weight: 500;'}">
                  ${escapeHtml(item.text)}
                </span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
      <div>
        <button class="btn btn-primary" id="edit-focus-btn">Plan my day</button>
      </div>
    </div>

    <!-- Onboarding Setup Checklist (matches Reference Screenshot 3) -->
    ${(() => {
      const checklist = state.onboardingChecklist || [];
      const completed = checklist.filter(i => i.completed).length;
      return `
        <div class="card" style="margin-bottom: 20px; padding: 16px 20px;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 14px; font-weight: 700; color: var(--text-primary);">Get set up with FewFeww</span>
              <span class="badge ${completed === checklist.length ? 'badge-green' : 'badge-default'}">${completed} of ${checklist.length} done — a minute each</span>
            </div>
            <div style="width: 140px; height: 6px; background: var(--bg-surface-subtle); border-radius: 3px; overflow: hidden;">
              <div style="width: ${(completed / (checklist.length || 1)) * 100}%; height: 100%; background: var(--brand-accent); transition: width var(--transition-fast);"></div>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 10px;">
            ${checklist.map(item => `
              <label style="display: flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer; padding: 6px 8px; border-radius: var(--radius-sm); background: var(--bg-surface-subtle);">
                <input type="checkbox" class="onboarding-checkbox" data-ob-id="${item.id}" ${item.completed ? 'checked' : ''} style="cursor: pointer; accent-color: var(--brand-accent);">
                <span style="${item.completed ? 'text-decoration: line-through; color: var(--text-muted);' : 'color: var(--text-primary); font-weight: 500;'}">${escapeHtml(item.label)}</span>
              </label>
            `).join('')}
          </div>
        </div>
      `;
    })()}

    <!-- Channels Banner -->
    <div class="channels-banner">
      <div style="display: flex; align-items: center; gap: 12px;">
        <span style="font-size: 18px;">⚡</span>
        <div>
          <span style="font-size: 13px; font-weight: 600; color: var(--text-primary);">FewFeww follows you everywhere</span>
          <span style="font-size: 12px; color: var(--text-muted); margin-left: 6px;">Capture tasks via voice or text from your favorite messaging apps</span>
        </div>
      </div>

      <div class="channel-chips">
        <div class="channel-chip">
          <span class="channel-chip-status"></span>
          <span>Telegram: @FewFewwDevBot</span>
        </div>
        <div class="channel-chip">
          <span class="channel-chip-status"></span>
          <span>WhatsApp Connected</span>
        </div>
        <button class="btn btn-secondary btn-sm" data-view="chat">Open Chat</button>
      </div>
    </div>

    <!-- 4 High-Level Metric Stat Cards -->
    <div class="metrics-grid">
      <!-- 1. Total Reminders -->
      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-label">Active Reminders</span>
          <span class="stat-icon">🔔</span>
        </div>
        <div class="stat-value">${state.reminders.length}</div>
        <div class="stat-subtext">
          <span class="badge badge-amber">${pendingReminders.length} pending</span>
          <span>${completedReminders.length} completed</span>
        </div>
      </div>

      <!-- 2. Total To-Dos -->
      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-label">Categorized To-Dos</span>
          <span class="stat-icon">📋</span>
        </div>
        <div class="stat-value">${totalTasks}</div>
        <div class="stat-subtext">
          <span class="badge badge-blue">${pendingTasks.length} pending</span>
          <span>${completedTasks.length} done</span>
        </div>
      </div>

      <!-- 3. Daily Streak -->
      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-label">Daily Streak</span>
          <span class="stat-icon">🔥</span>
        </div>
        <div class="stat-value">${state.user.streakDays} days</div>
        <div class="streak-dots">
          <span class="streak-dot active" title="Monday">M</span>
          <span class="streak-dot active" title="Tuesday">T</span>
          <span class="streak-dot active" title="Wednesday">W</span>
          <span class="streak-dot active" title="Thursday">T</span>
          <span class="streak-dot active today" title="Friday">F</span>
          <span class="streak-dot" title="Saturday">S</span>
          <span class="streak-dot" title="Sunday">S</span>
        </div>
      </div>

      <!-- 4. Completion Rate -->
      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-label">Task Completion Rate</span>
          <span class="stat-icon">⚡</span>
        </div>
        <div class="stat-value">${completionRate}%</div>
        <div class="stat-subtext">
          <span class="badge badge-green">${completedTasks.length} of ${totalTasks} tasks completed</span>
        </div>
      </div>
    </div>

    <!-- 7-Day Horizon (Your Week Ahead) -->
    <div class="card" style="margin-bottom: 24px;">
      <div class="card-header-row">
        <div>
          <div class="card-title">
            <span>📅 Your Week Ahead Horizon</span>
          </div>
          <div class="card-subtitle">Pending reminders and scheduled milestones for the next 7 days — click any day to inspect calendar</div>
        </div>
        <button class="btn btn-secondary btn-sm" data-view="calendar">View Full Calendar</button>
      </div>

      <div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 10px; margin-top: 14px;">
        ${[
          { label: 'Today (Mon)', dayNum: 23 },
          { label: 'Tue', dayNum: 24 },
          { label: 'Wed', dayNum: 25 },
          { label: 'Thu', dayNum: 26 },
          { label: 'Fri', dayNum: 27 },
          { label: 'Sat', dayNum: 28 },
          { label: 'Sun', dayNum: 29 }
        ].map((d, idx) => {
          const dateStr = `2026-11-${String(d.dayNum).padStart(2, '0')}`;
          const calCount = state.calendarEvents.filter(e => e.date === dateStr).length;
          // For today, include active pending reminders
          const count = idx === 0 ? calCount + pendingReminders.length : calCount;
          const barHeight = Math.min(56, Math.max(6, count * 16));

          return `
            <div style="background: var(--bg-surface-subtle); border-radius: var(--radius-md); padding: 12px 8px; text-align: center; border: 1px solid var(--border-subtle); cursor: pointer; transition: transform var(--transition-fast);" data-jump-day="${d.dayNum}" title="Click to view Nov ${d.dayNum} in Calendar">
              <div style="font-size: 11px; font-weight: 600; color: var(--text-muted);">${d.label}</div>
              <div style="height: 60px; display: flex; align-items: flex-end; justify-content: center; margin-top: 8px;">
                <div style="width: 22px; height: ${barHeight}px; background: ${idx === 0 ? 'var(--brand-primary)' : 'var(--brand-accent)'}; border-radius: 4px; opacity: ${count > 0 ? 1 : 0.25};"></div>
              </div>
              <div style="font-size: 11px; font-weight: 700; color: var(--text-primary); margin-top: 6px;">${count} item${count === 1 ? '' : 's'}</div>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <!-- Two-Column Focused Dashboard Split -->
    <div class="dashboard-columns-grid">
      <!-- Left Column: Upcoming Reminders & Active 5-Stage Nudge Ladder -->
      <div class="card">
        <div class="card-header-row">
          <div>
            <div class="card-title">
              <span>🔔 5-Stage Nudge Ladder Active</span>
              <span class="badge badge-amber">${pendingReminders.length} Pending</span>
            </div>
            <div class="card-subtitle">Automated intelligent follow-through with friction reduction & accountability</div>
          </div>
          <button class="btn btn-secondary btn-sm" data-modal="add-reminder">+ Reminder</button>
        </div>

        <div class="nudge-list">
          ${pendingReminders.length === 0 ? `
            <div style="padding: 24px; text-align: center; color: var(--text-muted); font-size: 13px;">
              All caught up! No pending nudges for today.
            </div>
          ` : pendingReminders.slice(0, 4).map(rem => renderNudgeCardHtml(rem)).join('')}
        </div>
      </div>

      <!-- Right Column: Recent Categorized To-Dos -->
      <div class="card">
        <div class="card-header-row">
          <div>
            <div class="card-title">
              <span>✅ Categorized Tasks</span>
              <span class="badge badge-blue">${pendingTasks.length} active</span>
            </div>
            <div class="card-subtitle">Work, Personal, Buy list, and Project categories</div>
          </div>
          <button class="btn btn-secondary btn-sm" data-view="todos">View Board</button>
        </div>

        <!-- Inline Quick Add Input -->
        <div style="display: flex; gap: 8px; margin-bottom: 14px;">
          <input type="text" id="dash-quick-task-input" placeholder="+ Add a task and press Enter..." style="flex: 1; padding: 8px 12px; font-size: 13px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface-subtle); outline: none; color: var(--text-primary);">
          <select id="dash-quick-task-category" style="padding: 8px; font-size: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface-subtle); color: var(--text-secondary); outline: none;">
            <option value="General">General</option>
            <option value="buy list">Buy List</option>
            <option value="Work">Work</option>
            <option value="Personal">Personal</option>
          </select>
        </div>

        <div style="display: flex; flex-direction: column; gap: 8px; max-height: 400px; overflow-y: auto;">
          ${state.tasks.slice(0, 7).map(task => `
            <div class="task-row ${task.completed ? 'completed' : ''}">
              <input type="checkbox" class="task-checkbox" data-task-id="${task.id}" ${task.completed ? 'checked' : ''}>
              <span class="task-title-text">${escapeHtml(task.title)}</span>
              <span class="task-category-tag">[${escapeHtml(task.category)}]</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  // Attach event listeners for Nudge Ladder buttons
  containerEl.querySelectorAll('[data-nudge-action]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const action = btn.getAttribute('data-nudge-action');
      const remId = btn.getAttribute('data-rem-id');

      if (action === 'done') {
        store.completeReminder(remId);
      } else if (action === 'snooze-1h') {
        store.snoozeReminder(remId, '1h');
      } else if (action === 'escalate') {
        store.escalateNudge(remId);
      } else if (action === 'drop') {
        store.dropReminder(remId);
      }
    });
  });

  // Attach task checkbox click listeners
  containerEl.querySelectorAll('.task-checkbox').forEach(cb => {
    cb.addEventListener('change', () => {
      const taskId = cb.getAttribute('data-task-id');
      store.toggleTask(taskId);
    });
  });

  // Attach top3 focus item checkbox listeners
  containerEl.querySelectorAll('.top3-checkbox').forEach(cb => {
    cb.addEventListener('change', () => {
      const top3Id = cb.getAttribute('data-top3-id');
      store.toggleTop3Item(top3Id);
    });
  });

  // Inline quick task add on enter key
  const quickInput = containerEl.querySelector('#dash-quick-task-input');
  const catSelect = containerEl.querySelector('#dash-quick-task-category');
  if (quickInput) {
    quickInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const title = quickInput.value.trim();
        const category = catSelect ? catSelect.value : 'General';
        if (title) {
          store.addTask(title, category);
          quickInput.value = '';
        }
      }
    });
  }

  // Onboarding setup checkbox listeners
  containerEl.querySelectorAll('.onboarding-checkbox').forEach(cb => {
    cb.addEventListener('change', () => {
      const obId = cb.getAttribute('data-ob-id');
      store.toggleOnboarding(obId);
    });
  });

  // Week-ahead calendar jump listeners
  containerEl.querySelectorAll('[data-jump-day]').forEach(el => {
    el.addEventListener('click', () => {
      const day = el.getAttribute('data-jump-day');
      containerEl.dataset.selectedDay = day;
      store.setView('calendar');
    });
  });

  // Edit Focus Top 3 trigger
  const editFocusBtn = containerEl.querySelector('#edit-focus-btn');
  if (editFocusBtn) {
    editFocusBtn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('open-modal', { detail: { modalType: 'plan-day' } }));
    });
  }

  // Navigation shortcuts
  containerEl.querySelectorAll('[data-view]').forEach(el => {
    el.addEventListener('click', () => {
      const view = el.getAttribute('data-view');
      store.setView(view);
    });
  });

  containerEl.querySelectorAll('[data-modal]').forEach(el => {
    el.addEventListener('click', () => {
      const modalType = el.getAttribute('data-modal');
      window.dispatchEvent(new CustomEvent('open-modal', { detail: { modalType } }));
    });
  });
}

/**
 * Helper to render an individual 5-Stage Nudge Card HTML
 */
function renderNudgeCardHtml(rem) {
  const stage = rem.nudgeStage || 1;

  return `
    <div class="nudge-item-card stage-${stage}">
      <div class="nudge-top-meta">
        <div class="nudge-title-row">
          <span class="nudge-bell-icon">🔔</span>
          <div>
            <div class="nudge-title">${escapeHtml(rem.title)}</div>
            <div class="nudge-due-badge">
              <span>⏰ ${escapeHtml(rem.dueTime)}</span>
              <span>•</span>
              <span class="badge badge-default">${escapeHtml(rem.category)}</span>
              ${rem.recurrence ? `<span class="badge badge-blue">${escapeHtml(rem.recurrence)}</span>` : ''}
            </div>
          </div>
        </div>
      </div>

      <!-- 5-Stage Ladder Visual Progress -->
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
            <div class="friction-title">⚡ Friction Reducer Active (Micro-steps):</div>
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

      <!-- Action Buttons -->
      <div class="nudge-actions-row">
        <button class="nudge-btn nudge-btn-done" data-nudge-action="done" data-rem-id="${rem.id}">
          ✓ Done (+15 Karma)
        </button>
        <button class="nudge-btn" data-nudge-action="snooze-1h" data-rem-id="${rem.id}">
          ⏱️ Snooze 1h
        </button>
        <button class="nudge-btn nudge-btn-escalate" data-nudge-action="escalate" data-rem-id="${rem.id}" title="Escalate to next nudge ladder stage">
          ⚡ Escalate Ladder
        </button>
        <button class="nudge-btn nudge-btn-drop" data-nudge-action="drop" data-rem-id="${rem.id}" title="Gracefully drop with zero guilt">
          Archive
        </button>
      </div>
    </div>
  `;
}
