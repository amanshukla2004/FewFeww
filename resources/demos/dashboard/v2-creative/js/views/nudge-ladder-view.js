/**
 * 5-Stage Nudge Ladder View & Interactive Simulator
 */
import { store } from '../store.js';
import { escapeHtml, showToast } from '../utils/formatters.js';

export function renderNudgeLadderView(container) {
  const { nudgeLadderItems } = store.getState();

  container.innerHTML = `
    <div style="max-width: 900px; margin: 0 auto;">
      <!-- Header Banner -->
      <div style="margin-bottom: 28px;">
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
          <span style="font-size: 24px;">🪜</span>
          <h2 style="font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">The 5-Stage Follow-Through Ladder</h2>
        </div>
        <p style="font-size: 13px; color: var(--text-muted); line-height: 1.6;">
          Instead of passive alarms that get dismissed and ignored, FewFeww uses kinetic follow-through. Tasks escalate gracefully across 5 distinct stages until completed or consciously released without guilt.
        </p>
      </div>

      <!-- Active Nudges Deck -->
      <div class="bento-card" style="margin-bottom: 32px;">
        <div class="card-top">
          <div class="card-title-group">
            <div class="card-icon" style="background: rgba(99, 102, 241, 0.15); color: var(--brand-primary);">⚡</div>
            <div>
              <div class="card-heading">Active Items on Ladder (${nudgeLadderItems.length})</div>
              <div class="card-subheading">Live automated nudges waiting for user or peer response</div>
            </div>
          </div>
          <button class="step-btn step-btn-primary" id="btn-add-nudge-item">+ Capture New Promise</button>
        </div>

        <div style="display: flex; flex-direction: column; gap: 14px;">
          ${nudgeLadderItems.map(item => `
            <div style="padding: 16px; border-radius: var(--radius-sm); background: rgba(255,255,255,0.02); border: 1px solid var(--border-subtle);">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <span class="telemetry-pill" style="color: var(--brand-cyan); font-size: 11px;">
                  Stage ${item.currentStage} of 5: ${escapeHtml(item.stageName)}
                </span>
                <span style="font-size: 11px; color: var(--text-dim);">${escapeHtml(item.dueOriginal)}</span>
              </div>

              <div style="font-size: 15px; font-weight: 700; margin-bottom: 10px;">${escapeHtml(item.title)}</div>

              ${item.frictionSubtasks && item.frictionSubtasks.length > 0 ? `
                <div class="friction-reducer-box" style="margin-bottom: 12px;">
                  <div style="font-size: 11px; font-weight: 700; color: var(--brand-violet); margin-bottom: 6px;">
                    ✨ AI Friction-Reducer Micro-Steps:
                  </div>
                  ${item.frictionSubtasks.map(st => `
                    <div class="subtask-item"><span class="subtask-bullet">›</span> ${escapeHtml(st)}</div>
                  `).join('')}
                </div>
              ` : ''}

              <div class="step-actions">
                <button class="step-btn step-btn-primary" data-action="done" data-id="${item.id}">✓ Complete [Done]</button>
                <button class="step-btn" data-action="snooze" data-id="${item.id}">💤 Snooze 1h</button>
                <button class="step-btn" data-action="escalate" data-id="${item.id}">🪜 Escalate Next Stage</button>
                <button class="step-btn" style="color: var(--brand-rose); border-color: rgba(244, 63, 94, 0.3);" data-action="drop" data-id="${item.id}">✕ Graceful Drop</button>
              </div>
            </div>
          `).join('')}

          ${nudgeLadderItems.length === 0 ? `
            <div style="padding: 30px; text-align: center; color: var(--text-dim); font-size: 13px;">
              No pending items on the ladder right now!
            </div>
          ` : ''}
        </div>
      </div>

      <!-- The 5 Architecture Stages Visualizer -->
      <h3 style="font-size: 16px; font-weight: 700; margin-bottom: 16px;">The 5 Stages in Practice</h3>
      <div class="ladder-timeline">
        <!-- Stage 1 -->
        <div class="ladder-step stage-1">
          <div class="step-node">1</div>
          <div class="step-card">
            <div class="step-header">
              <div class="step-title">Stage 1: Primary Telegram Alert</div>
              <div class="step-timing">At Scheduled Time</div>
            </div>
            <p class="step-desc">
              Direct interactive Telegram message right when due. Zero imaginary apps or silent badges. Includes 1-tap quick buttons: [Done], [Snooze 1h], [Tomorrow], [Drop].
            </p>
          </div>
        </div>

        <!-- Stage 2 -->
        <div class="ladder-step stage-2">
          <div class="step-node">2</div>
          <div class="step-card">
            <div class="step-header">
              <div class="step-title">Stage 2: Reality Check</div>
              <div class="step-timing">+15 Minutes Overdue</div>
            </div>
            <p class="step-desc">
              Direct Telegram check-in. Assumes you were momentarily in flow or away, asking if you finished it or need a 1-hour nudge push.
            </p>
          </div>
        </div>

        <!-- Stage 3 -->
        <div class="ladder-step stage-3 active">
          <div class="step-node">3</div>
          <div class="step-card">
            <div class="step-header">
              <div class="step-title">Stage 3: Friction Reducer (2-Min Micro-Chunker)</div>
              <div class="step-timing">+30 Minutes Overdue</div>
            </div>
            <p class="step-desc">
              Tackles ADHD task paralysis. Instead of repeating the intimidating task, the AI breaks it into a single 2-minute starter micro-step to kickstart momentum.
            </p>
          </div>
        </div>

        <!-- Stage 4 -->
        <div class="ladder-step stage-4">
          <div class="step-node">4</div>
          <div class="step-card">
            <div class="step-header">
              <div class="step-title">Stage 4: Timebox Sprint Choice</div>
              <div class="step-timing">+3 Hours Overdue</div>
            </div>
            <p class="step-desc">
              100% in Telegram. Zero voice calls. Prompts a focused 15-minute timer sprint right now, or lets you shift it to the evening without anxiety.
            </p>
          </div>
        </div>

        <!-- Stage 5 -->
        <div class="ladder-step stage-5">
          <div class="step-node">5</div>
          <div class="step-card">
            <div class="step-header">
              <div class="step-title">Stage 5: Guilt-Free Graceful Drop & Reschedule</div>
              <div class="step-timing">+90 Minutes / End of Day</div>
            </div>
            <p class="step-desc">
              <b>Strict Privacy:</b> Personal tasks never notify family or friends. Gives you a clean psychological slate: reschedule for tomorrow or drop guilt-free.
            </p>
          </div>
        </div>
      </div>
    </div>
  `;

  // Attach event actions
  container.querySelectorAll('[data-action="done"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      store.completeNudge(id);
      showToast('Promise fulfilled! +25 Karma', 'success');
    });
  });

  container.querySelectorAll('[data-action="snooze"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      store.snoozeNudge(id);
      showToast('Snoozed for 1 hour', 'info');
    });
  });

  container.querySelectorAll('[data-action="escalate"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      store.escalateNudge(id);
      showToast('Nudge escalated to next ladder stage', 'info');
    });
  });

  container.querySelectorAll('[data-action="drop"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      if (confirm('Drop this task guilt-free? It will be archived without penalty.')) {
        store.dropNudge(id);
        showToast('Task released guilt-free', 'info');
      }
    });
  });

  const btnAdd = container.querySelector('#btn-add-nudge-item');
  if (btnAdd) {
    btnAdd.addEventListener('click', () => {
      const title = prompt('Enter a promise/task to track on the ladder:');
      if (title && title.trim()) {
        store.state.nudgeLadderItems.unshift({
          id: 'nl-' + Date.now(),
          title: title.trim(),
          dueOriginal: 'Just now',
          currentStage: 1,
          stageName: 'Gentle Whisper (+2h)',
          frictionSubtasks: [],
          status: 'active'
        });
        store.saveState();
        showToast('Task added to Nudge Ladder!', 'success');
      }
    });
  }
}
