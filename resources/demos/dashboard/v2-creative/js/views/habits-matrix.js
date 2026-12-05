/**
 * Habits & Weight Matrix View
 */
import { store } from '../store.js';
import { escapeHtml, showToast } from '../utils/formatters.js';

export function renderHabitsMatrix(container) {
  const { habits } = store.getState();
  const weightHabit = habits.find(h => h.id === 'h-weight') || habits[0];
  const leetcodeHabit = habits.find(h => h.id === 'h-leetcode') || habits[1];

  // Generate SVG polyline coordinates for weight trend
  // Target viewBox: 300 x 90
  const trend = weightHabit.trend || [84, 83.5, 83, 82.5, 82.4];
  const minVal = Math.min(...trend) - 1;
  const maxVal = Math.max(...trend) + 1;
  const range = maxVal - minVal || 1;

  const points = trend.map((val, idx) => {
    const x = (idx / (trend.length - 1)) * 280 + 10;
    const y = 80 - ((val - minVal) / range) * 70;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  container.innerHTML = `
    <div style="max-width: 900px; margin: 0 auto;">
      <div style="margin-bottom: 24px;">
        <h2 style="font-size: 22px; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 6px;">
          📈 Habits & Time-Series Velocity
        </h2>
        <p style="font-size: 13px; color: var(--text-muted);">
          Track physical transformation and intellectual consistency with zero friction.
        </p>
      </div>

      <div class="bento-grid">
        <!-- Weight Tracking Card -->
        <div class="bento-card col-7">
          <div class="card-top">
            <div class="card-title-group">
              <div class="card-icon" style="background: rgba(6, 182, 212, 0.12); color: var(--brand-cyan);">⚖️</div>
              <div>
                <div class="card-heading">Weight Trajectory</div>
                <div class="card-subheading">Current: <b>${weightHabit.current} ${weightHabit.unit}</b> (Target: ${weightHabit.target} ${weightHabit.unit})</div>
              </div>
            </div>
            <button class="step-btn step-btn-primary" id="btn-log-weight">+ Log Today</button>
          </div>

          <div style="padding: 12px 0;">
            <svg width="100%" height="110" viewBox="0 0 300 90" style="overflow: visible;">
              <!-- Grid lines -->
              <line x1="0" y1="20" x2="300" y2="20" stroke="rgba(255,255,255,0.05)" stroke-dasharray="3 3" />
              <line x1="0" y1="50" x2="300" y2="50" stroke="rgba(255,255,255,0.05)" stroke-dasharray="3 3" />
              <line x1="0" y1="80" x2="300" y2="80" stroke="rgba(255,255,255,0.05)" stroke-dasharray="3 3" />

              <!-- Sparkline path -->
              <polyline fill="none" stroke="var(--brand-cyan)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${points}" />

              <!-- Render dots -->
              ${trend.map((val, idx) => {
                const x = (idx / (trend.length - 1)) * 280 + 10;
                const y = 80 - ((val - minVal) / range) * 70;
                return `
                  <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="var(--bg-elevated)" stroke="var(--brand-cyan)" stroke-width="2.5" />
                  <text x="${x.toFixed(1)}" y="${(y - 8).toFixed(1)}" font-size="9" fill="var(--text-muted)" text-anchor="middle" font-family="var(--font-mono)">${val}</text>
                `;
              }).join('')}
            </svg>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-subtle); padding-top: 12px; margin-top: 12px; font-size: 12px; color: var(--text-dim);">
            <span>🔥 18-day tracking streak</span>
            <span style="color: var(--brand-emerald); font-weight: 600;">-2.6 kg over last 14 days</span>
          </div>
        </div>

        <!-- LeetCode Habit Card -->
        <div class="bento-card col-5">
          <div class="card-top">
            <div class="card-title-group">
              <div class="card-icon" style="background: rgba(16, 185, 129, 0.12); color: var(--brand-emerald);">💻</div>
              <div>
                <div class="card-heading">Algorithm Streak</div>
                <div class="card-subheading">Target: 5 problems / day</div>
              </div>
            </div>
            <span class="telemetry-pill">${leetcodeHabit.streak} Days</span>
          </div>

          <div style="margin: 20px 0;">
            <div style="font-size: 28px; font-weight: 800; color: var(--text-main);">
              ${leetcodeHabit.current} <span style="font-size: 14px; font-weight: 500; color: var(--text-muted);">/ 5 completed today</span>
            </div>
          </div>

          <!-- Weekly Days Matrix -->
          <div style="display: flex; gap: 8px; justify-content: space-between; margin-top: 16px;">
            ${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => `
              <div style="text-align: center;">
                <div style="width: 32px; height: 32px; border-radius: var(--radius-xs); background: ${leetcodeHabit.weeklyDays[i] ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255,255,255,0.04)'}; border: 1px solid ${leetcodeHabit.weeklyDays[i] ? 'var(--brand-emerald)' : 'var(--border-subtle)'}; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; color: ${leetcodeHabit.weeklyDays[i] ? 'var(--brand-emerald)' : 'var(--text-dim)'};">
                  ${leetcodeHabit.weeklyDays[i] ? '✓' : ''}
                </div>
                <span style="font-size: 10px; color: var(--text-dim); margin-top: 4px; display: block;">${day}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  const btnLog = container.querySelector('#btn-log-weight');
  if (btnLog) {
    btnLog.addEventListener('click', () => {
      const val = prompt('Enter today\'s weight in kg (e.g. 82.2):');
      if (val) {
        store.logWeight(val);
        showToast('Weight logged!', 'success');
      }
    });
  }
}
