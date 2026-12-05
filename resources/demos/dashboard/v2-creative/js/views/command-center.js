/**
 * Command Center (Flagship Bento Grid View)
 */
import { store } from '../store.js';
import { ambientAudio } from '../audio-ambient.js';
import { escapeHtml, formatTimeUntilQuietHours, showToast } from '../utils/formatters.js';

export function renderCommandCenter(container) {
  const state = store.getState();
  const { user, vitalFocus, nudgeLadderItems } = state;

  // Calculate SVG circumference for momentum ring (r = 50 -> 2 * PI * 50 = 314.15)
  const circumference = 314.15;
  const offset = circumference - (state.user.momentumScore / 100) * circumference;

  const urgentNudge = nudgeLadderItems[0];

  container.innerHTML = `
    <div class="bento-grid">
      <!-- 1. Momentum & Velocity Card -->
      <div class="bento-card col-4">
        <div class="card-top">
          <div class="card-title-group">
            <div class="card-icon">⚡</div>
            <div>
              <div class="card-heading">Momentum Score</div>
              <div class="card-subheading">Daily follow-through velocity</div>
            </div>
          </div>
          <span class="telemetry-pill">
            <span class="pulse-dot"></span> Active Flow
          </span>
        </div>

        <div class="momentum-container">
          <div class="radial-ring-wrap">
            <svg width="120" height="120" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="50" stroke="rgba(255,255,255,0.08)" stroke-width="8" fill="none" />
              <circle cx="60" cy="60" r="50" stroke="url(#brandGrad)" stroke-width="8" fill="none"
                stroke-linecap="round"
                stroke-dasharray="${circumference}"
                stroke-dashoffset="${offset}"
                style="transition: stroke-dashoffset 0.6s var(--ease-snappy);" />
              <defs>
                <linearGradient id="brandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#6366f1" />
                  <stop offset="100%" stop-color="#06b6d4" />
                </linearGradient>
              </defs>
            </svg>
            <div class="radial-center-text">
              <div class="radial-score">${user.momentumScore}%</div>
              <div class="radial-label">Velocity</div>
            </div>
          </div>

          <div class="momentum-stats">
            <div class="stat-row">
              <span class="stat-row-label">Karma Points</span>
              <span class="stat-row-val">${user.karmaScore} pts</span>
            </div>
            <div class="stat-row">
              <span class="stat-row-label">Nudges Handled</span>
              <span class="stat-row-val">${nudgeLadderItems.length} active</span>
            </div>
            <div class="stat-row">
              <span class="stat-row-label">Quiet Hours</span>
              <span class="stat-row-val">${user.quietHours.start}–${user.quietHours.end}</span>
            </div>
          </div>
        </div>

        <!-- Ambient Focus Soundscape Bar -->
        <div class="ambient-player ${ambientAudio.isPlaying ? 'playing' : ''}" id="ambient-player-bar">
          <div class="ambient-info">
            <div class="ambient-wave">
              <div class="wave-bar"></div>
              <div class="wave-bar"></div>
              <div class="wave-bar"></div>
              <div class="wave-bar"></div>
            </div>
            <div>
              <div style="font-size: 13px; font-weight: 700;">Binaural Focus Drone</div>
              <div style="font-size: 11px; color: var(--text-dim);">3.9 Hz Theta synthesized tone</div>
            </div>
          </div>
          <button class="ambient-btn" id="btn-toggle-ambient">
            ${ambientAudio.isPlaying ? 'Pause' : 'Start Focus'}
          </button>
        </div>
      </div>

      <!-- 2. "The Vital Few" Today's Priority Board -->
      <div class="bento-card col-8">
        <div class="card-top">
          <div class="card-title-group">
            <div class="card-icon" style="background: rgba(16, 185, 129, 0.12); color: var(--brand-emerald);">🎯</div>
            <div>
              <div class="card-heading">The Vital Few — Morning Plan</div>
              <div class="card-subheading">Top 3 high-leverage priorities that actually move today</div>
            </div>
          </div>
          <button class="step-btn step-btn-primary" id="btn-add-vital">+ Quick Capture</button>
        </div>

        <div class="vital-list" id="vital-items-list">
          ${vitalFocus.map((item, idx) => `
            <div class="vital-item ${item.completed ? 'completed' : ''}" data-id="${item.id}">
              <div class="vital-checkbox">
                ${item.completed ? '✓' : ''}
              </div>
              <div class="vital-rank">${idx + 1}</div>
              <div class="vital-details">
                <div class="vital-title">${escapeHtml(item.title)}</div>
                <div class="vital-meta">
                  <span style="color: var(--brand-cyan); font-weight: 600;">#${escapeHtml(item.category)}</span>
                  <span>⏰ ${escapeHtml(item.dueTime)}</span>
                  ${item.stage > 0 ? `<span style="color: var(--brand-amber);">Stage ${item.stage} follow-up</span>` : ''}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- 3. Omnichannel Shield & Quiet Hours Telemetry -->
      <div class="bento-card col-6">
        <div class="card-top">
          <div class="card-title-group">
            <div class="card-icon" style="background: rgba(6, 182, 212, 0.12); color: var(--brand-cyan);">🛡️</div>
            <div>
              <div class="card-heading">Omnichannel Shield & Bridges</div>
              <div class="card-subheading">Anti-annoyance safeguards & gateway telemetry</div>
            </div>
          </div>
          <span style="font-size: 11px; font-weight: 600; color: var(--brand-cyan);">
            ${formatTimeUntilQuietHours(user.quietHours.start)}
          </span>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
          <div style="padding: 14px; border-radius: var(--radius-xs); background: rgba(255,255,255,0.02); border: 1px solid var(--border-subtle);">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
              <span style="font-size: 13px; font-weight: 700;">✈️ Telegram Bot</span>
              <span class="telemetry-pill" style="padding: 2px 8px; font-size: 10px;">Connected</span>
            </div>
            <div style="font-size: 12px; color: var(--text-dim);">${user.activeChannels.telegram.handle}</div>
            <div style="font-size: 11px; color: var(--brand-emerald); margin-top: 8px;">64-byte payload budget OK</div>
          </div>

          <div style="padding: 14px; border-radius: var(--radius-xs); background: rgba(255,255,255,0.02); border: 1px solid var(--border-subtle);">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
              <span style="font-size: 13px; font-weight: 700;">💬 WhatsApp</span>
              <span class="telemetry-pill" style="padding: 2px 8px; font-size: 10px;">Active</span>
            </div>
            <div style="font-size: 12px; color: var(--text-dim);">${user.activeChannels.whatsapp.phone}</div>
            <div style="font-size: 11px; color: var(--brand-emerald); margin-top: 8px;">Quiet hours enabled (22:00)</div>
          </div>
        </div>
      </div>

      <!-- 4. Next In Flight Nudge Spotlight -->
      <div class="bento-card col-6">
        <div class="card-top">
          <div class="card-title-group">
            <div class="card-icon" style="background: rgba(139, 92, 246, 0.12); color: var(--brand-violet);">🪜</div>
            <div>
              <div class="card-heading">Active Follow-Through Spotlight</div>
              <div class="card-subheading">Automated nudge escalation engine</div>
            </div>
          </div>
          <button class="step-btn" id="btn-view-all-nudges">View Ladder →</button>
        </div>

        ${urgentNudge ? `
          <div style="padding: 16px; border-radius: var(--radius-sm); background: rgba(139, 92, 246, 0.06); border: 1px solid rgba(139, 92, 246, 0.25);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <span style="font-size: 11px; font-weight: 700; color: var(--brand-violet); text-transform: uppercase;">Stage ${urgentNudge.currentStage}: ${escapeHtml(urgentNudge.stageName)}</span>
              <span style="font-size: 11px; color: var(--text-dim);">${escapeHtml(urgentNudge.dueOriginal)}</span>
            </div>
            <div style="font-size: 14px; font-weight: 700; margin-bottom: 12px;">${escapeHtml(urgentNudge.title)}</div>

            ${urgentNudge.frictionSubtasks && urgentNudge.frictionSubtasks.length > 0 ? `
              <div class="friction-reducer-box" style="margin-bottom: 12px;">
                <div style="font-size: 11px; font-weight: 700; color: var(--brand-violet); margin-bottom: 4px;">✨ 3 Frictionless Micro-Steps:</div>
                ${urgentNudge.frictionSubtasks.map(s => `
                  <div class="subtask-item"><span class="subtask-bullet">›</span> ${escapeHtml(s)}</div>
                `).join('')}
              </div>
            ` : ''}

            <div class="step-actions">
              <button class="step-btn step-btn-primary" data-action="complete-spotlight" data-id="${urgentNudge.id}">✓ Done</button>
              <button class="step-btn" data-action="snooze-spotlight" data-id="${urgentNudge.id}">💤 Snooze 1h</button>
              <button class="step-btn" data-action="escalate-spotlight" data-id="${urgentNudge.id}">🪜 Next Stage</button>
            </div>
          </div>
        ` : `
          <div style="padding: 24px; text-align: center; color: var(--text-muted); font-size: 13px;">
            🎉 All follow-through tasks completed! Zero task debt.
          </div>
        `}
      </div>
    </div>
  `;

  // Attach event listeners
  container.querySelectorAll('.vital-item').forEach(el => {
    el.addEventListener('click', () => {
      const id = el.getAttribute('data-id');
      store.toggleVitalTask(id);
    });
  });

  const btnAddVital = container.querySelector('#btn-add-vital');
  if (btnAddVital) {
    btnAddVital.addEventListener('click', () => {
      const task = prompt('Enter a high-leverage focus task for today:');
      if (task) {
        store.addVitalTask(task);
        showToast('Priority task captured!', 'success');
      }
    });
  }

  const btnToggleAmbient = container.querySelector('#btn-toggle-ambient');
  if (btnToggleAmbient) {
    btnToggleAmbient.addEventListener('click', () => {
      const isPlaying = ambientAudio.toggle();
      const playerBar = container.querySelector('#ambient-player-bar');
      if (isPlaying) {
        playerBar.classList.add('playing');
        btnToggleAmbient.textContent = 'Pause';
        showToast('Binaural focus audio active', 'info');
      } else {
        playerBar.classList.remove('playing');
        btnToggleAmbient.textContent = 'Start Focus';
      }
    });
  }

  const btnViewNudges = container.querySelector('#btn-view-all-nudges');
  if (btnViewNudges) {
    btnViewNudges.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('v2-navigate', { detail: 'ladder' }));
    });
  }

  container.querySelectorAll('[data-action="complete-spotlight"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      store.completeNudge(id);
      showToast('Task marked DONE! +25 Karma', 'success');
    });
  });

  container.querySelectorAll('[data-action="snooze-spotlight"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      store.snoozeNudge(id);
      showToast('Nudge snoozed by 1 hour', 'info');
    });
  });

  container.querySelectorAll('[data-action="escalate-spotlight"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      store.escalateNudge(id);
      showToast('Escalated to next stage', 'info');
    });
  });
}
