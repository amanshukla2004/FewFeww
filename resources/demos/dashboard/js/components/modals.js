/**
 * FewFeww Dashboard - Modal Dialogs Manager
 * 
 * REACT MIGRATION NOTE:
 * Maps to separate React Dialog components (`<PlanDayModal />`, `<AddReminderModal />`, etc.)
 * managed by an active modal state or URL hash.
 */

import { store } from '../store.js';
import { escapeHtml, showToast } from '../utils/helpers.js';

export function initModalManager() {
  const container = document.getElementById('modal-container');
  if (!container) return;

  window.addEventListener('open-modal', (e) => {
    const { modalType, extra } = e.detail;
    renderModal(container, modalType, extra);
  });

  // Close on Escape key
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal(container);
    }
  });
}

function closeModal(container) {
  container.innerHTML = '';
}

function renderModal(container, modalType, extra = {}) {
  const state = store.getState();

  let title = 'Dialog';
  let bodyHtml = '';

  if (modalType === 'plan-day') {
    title = '🎯 The Vital Few — Plan Your Top 3';
    const top3 = state.user.top3 || [
      { text: '' }, { text: '' }, { text: '' }
    ];
    bodyHtml = `
      <div style="font-size: 13px; color: var(--text-muted); line-height: 1.4;">
        Pareto Principle: 20% of your tasks drive 80% of your output. What are the 3 vital tasks that will make today a decisive victory?
      </div>

      <div class="form-group">
        <label class="form-label">Priority 1 (The Single Big Domino)</label>
        <input type="text" class="form-input" id="top1-input" value="${escapeHtml(top3[0]?.text || '')}" placeholder="e.g. Finish full-stack take-home architecture">
      </div>

      <div class="form-group">
        <label class="form-label">Priority 2 (Secondary Momentum)</label>
        <input type="text" class="form-input" id="top2-input" value="${escapeHtml(top3[1]?.text || '')}" placeholder="e.g. Daily LeetCode medium problem">
      </div>

      <div class="form-group">
        <label class="form-label">Priority 3 (Closing the Loop)</label>
        <input type="text" class="form-input" id="top3-input" value="${escapeHtml(top3[2]?.text || '')}" placeholder="e.g. Send weekly sprint update to circle">
      </div>
    `;
  } else if (modalType === 'add-reminder') {
    title = '🔔 Set New Reminder (5-Stage Ladder Active)';
    const defaultTime = extra && extra.date ? `${extra.date}, 10:00 AM` : 'Today, 05:00 PM';
    bodyHtml = `
      <div class="form-group">
        <label class="form-label">What should FewFeww remind you about? *</label>
        <input type="text" class="form-input" id="rem-title-input" placeholder="e.g. Review vendor agreement" autofocus>
      </div>

      <div class="form-group">
        <label class="form-label">When? *</label>
        <input type="text" class="form-input" id="rem-time-input" value="${escapeHtml(defaultTime)}" placeholder="Today, 5:00 PM or Nov 25, 10:00 AM">
      </div>

      <div class="form-group">
        <label class="form-label">Category</label>
        <select class="form-select" id="rem-cat-input">
          <option value="Work">Work</option>
          <option value="Personal">Personal</option>
          <option value="Habits">Habits</option>
          <option value="Health">Health</option>
        </select>
      </div>

      <div style="font-size: 11.5px; color: var(--text-muted); background: var(--bg-surface-subtle); padding: 8px 12px; border-radius: var(--radius-sm);">
        ℹ️ The 5-Stage Nudge Ladder will gently escalate from soft ping to friction breakdown if you don't complete this on time.
      </div>
    `;
  } else if (modalType === 'add-task') {
    title = '✅ Add To-Do Item';
    bodyHtml = `
      <div class="form-group">
        <label class="form-label">Task Title *</label>
        <input type="text" class="form-input" id="task-title-input" placeholder="e.g. USB-C charging cable" autofocus>
      </div>

      <div class="form-group">
        <label class="form-label">List / Category *</label>
        <select class="form-select" id="task-cat-input">
          <option value="General">General</option>
          <option value="buy list">Buy List</option>
          <option value="Personal">Personal</option>
        </select>
      </div>
    `;
  } else if (modalType === 'create-circle') {
    title = '👥 Create New Circle';
    bodyHtml = `
      <div class="form-group">
        <label class="form-label">Circle Name *</label>
        <input type="text" class="form-input" id="circle-name-input" placeholder="e.g. Founders Mastermind" autofocus>
      </div>

      <div class="form-group">
        <label class="form-label">Description (Optional)</label>
        <textarea class="form-textarea" id="circle-desc-input" placeholder="What is the shared purpose of this circle?"></textarea>
      </div>

      <div class="form-group">
        <label class="form-label">Circle Icon</label>
        <select class="form-select" id="circle-icon-input">
          <option value="work">💼 Work / Projects</option>
          <option value="family">🏡 Family & Household</option>
          <option value="friends">🏋️ Friends & Fitness</option>
          <option value="general">⚡ General Accountability</option>
        </select>
      </div>
    `;
  } else if (modalType === 'invite-circle') {
    title = '✉️ Invite Someone to Circle';
    bodyHtml = `
      <div class="form-group">
        <label class="form-label">Contact Name *</label>
        <input type="text" class="form-input" id="invite-name-input" placeholder="e.g. Rohan Sharma" autofocus>
      </div>

      <div class="form-group">
        <label class="form-label">Country & Phone Number *</label>
        <div style="display: flex; gap: 8px;">
          <input type="text" class="form-input" value="+91" style="max-width: 70px;">
          <input type="text" class="form-input" id="invite-phone-input" placeholder="9876543210">
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Target Circle</label>
        <select class="form-select" id="invite-circle-select">
          ${state.circles.map(c => `<option value="${c.id}">${escapeHtml(c.name)} (${c.channel})</option>`).join('')}
        </select>
      </div>

      <div class="form-note">
        FewFeww will send a polite WhatsApp / Telegram deep link invitation. Once they accept, you can assign shared reminders and set them as your Stage 4 accountability partner.
      </div>
    `;
  } else if (modalType === 'log-habit') {
    title = '📈 Log Metric / Habit Entry';
    bodyHtml = `
      <div class="form-group">
        <label class="form-label">Metric Type</label>
        <select class="form-select" id="habit-metric-type">
          <option value="weight">⚖️ Body Weight (kg)</option>
          <option value="leetcode">💻 LeetCode Problem Solved</option>
          <option value="water">💧 Water Intake (Liters)</option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Recorded Value *</label>
        <input type="number" step="0.1" class="form-input" id="habit-val-input" placeholder="e.g. 71.0" autofocus>
      </div>
    `;
  } else if (modalType === 'add-note') {
    title = '📝 Create New Note';
    bodyHtml = `
      <div class="form-group">
        <label class="form-label">Note Title *</label>
        <input type="text" class="form-input" id="note-title-input" placeholder="e.g. API Microservices Heuristics" autofocus>
      </div>

      <div class="form-group">
        <label class="form-label">Content / Markdown</label>
        <textarea class="form-textarea" id="note-content-input" placeholder="Write thoughts, voice transcripts, or meeting notes..."></textarea>
      </div>

      <div class="form-group">
        <label class="form-label">Tags (comma separated)</label>
        <input type="text" class="form-input" id="note-tags-input" placeholder="#fewfeww, #architecture">
      </div>
    `;
  }

  container.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop-el">
      <div class="modal-dialog">
        <div class="modal-header">
          <h3 class="modal-title">${title}</h3>
          <button class="modal-close-btn" id="modal-close-btn">&times;</button>
        </div>
        <div class="modal-body">
          ${bodyHtml}
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary btn-sm" id="modal-cancel-btn">Cancel</button>
          <button class="btn btn-primary btn-sm" id="modal-submit-btn">Save</button>
        </div>
      </div>
    </div>
  `;

  // Close handlers
  const closeBtn = container.querySelector('#modal-close-btn');
  const cancelBtn = container.querySelector('#modal-cancel-btn');
  const backdrop = container.querySelector('#modal-backdrop-el');

  if (closeBtn) closeBtn.addEventListener('click', () => closeModal(container));
  if (cancelBtn) cancelBtn.addEventListener('click', () => closeModal(container));
  if (backdrop) {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(container);
    });
  }

  // Submit handler
  const submitBtn = container.querySelector('#modal-submit-btn');
  const dialogEl = container.querySelector('.modal-dialog');

  // Support Enter key submission on text inputs
  if (dialogEl && submitBtn) {
    dialogEl.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          submitBtn.click();
        }
      });
    });
  }

  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      if (modalType === 'plan-day') {
        const f1 = container.querySelector('#top1-input')?.value;
        const f2 = container.querySelector('#top2-input')?.value;
        const f3 = container.querySelector('#top3-input')?.value;
        store.updateTop3(f1, f2, f3);
      } else if (modalType === 'add-reminder') {
        const title = container.querySelector('#rem-title-input')?.value;
        const time = container.querySelector('#rem-time-input')?.value;
        const cat = container.querySelector('#rem-cat-input')?.value;
        if (title) store.addReminder(title, time, cat);
      } else if (modalType === 'add-task') {
        const title = container.querySelector('#task-title-input')?.value;
        const cat = container.querySelector('#task-cat-input')?.value;
        if (title) store.addTask(title, cat);
      } else if (modalType === 'create-circle') {
        const name = container.querySelector('#circle-name-input')?.value;
        const desc = container.querySelector('#circle-desc-input')?.value;
        const icon = container.querySelector('#circle-icon-input')?.value;
        if (name) store.createCircle(name, desc, icon);
      } else if (modalType === 'invite-circle') {
        const name = container.querySelector('#invite-name-input')?.value;
        const phone = container.querySelector('#invite-phone-input')?.value;
        const circleId = container.querySelector('#invite-circle-select')?.value;
        if (name) {
          store.addContact(name, phone ? `+91 ${phone}` : '+91 98765 00000', circleId);
        } else {
          showToast('Please enter a contact name', 'warning');
          return;
        }
      } else if (modalType === 'log-habit') {
        const type = container.querySelector('#habit-metric-type')?.value;
        const val = container.querySelector('#habit-val-input')?.value;
        if (type === 'weight' && val) {
          const w = store.getState().habits.find(h => h.id === 'h_weight');
          if (w) {
            w.current = `${val} kg`;
            w.history.push({ date: 'Today', value: parseFloat(val) });
            store.notify('habit-update');
            showToast(`Logged weight: ${val} kg`, 'success');
          }
        } else {
          showToast(`Logged entry: ${val}`, 'success');
        }
      } else if (modalType === 'add-note') {
        const title = container.querySelector('#note-title-input')?.value;
        const content = container.querySelector('#note-content-input')?.value;
        const tags = container.querySelector('#note-tags-input')?.value.split(',').map(s => s.trim()).filter(Boolean);
        if (title) store.addNote(title, content, tags);
      }

      closeModal(container);
    });
  }
}
