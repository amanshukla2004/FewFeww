/**
 * FewFeww Dashboard - Habits & Quantified Tracking View
 * 
 * REACT MIGRATION NOTE:
 * Maps to `<HabitsView />` using Chart.js or Recharts (`<LineChart />`, `<BarChart />`).
 */

import { store } from '../store.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderHabitsView(containerEl) {
  const state = store.getState();
  const weightHabit = state.habits.find(h => h.id === 'h_weight');
  const leetcodeHabit = state.habits.find(h => h.id === 'h_leetcode');

  containerEl.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
      <div>
        <h2 style="font-size: 20px; font-weight: 700; color: var(--text-primary);">Habits & Quantified Streaks</h2>
        <p style="font-size: 13px; color: var(--text-muted); margin-top: 3px;">
          Time-series metrics, consistency streaks, and habit tracking powered by FewFeww's habit service.
        </p>
      </div>

      <button class="btn btn-primary btn-sm" data-modal="log-habit">+ Log Metric Entry</button>
    </div>

    <!-- Habit Overview Stat Cards -->
    <div class="metrics-grid">
      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-label">Weight Metric</span>
          <span class="stat-icon">⚖️</span>
        </div>
        <div class="stat-value">${weightHabit ? weightHabit.current : '--'}</div>
        <div class="stat-subtext">
          <span class="badge badge-green">${weightHabit ? weightHabit.change : 'Tracking'}</span>
          <span>Target: ${weightHabit ? weightHabit.target : '70.0'} kg</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-label">LeetCode Solved</span>
          <span class="stat-icon">💻</span>
        </div>
        <div class="stat-value">${leetcodeHabit ? leetcodeHabit.current : '--'}</div>
        <div class="stat-subtext">
          <span class="badge badge-blue">${leetcodeHabit ? leetcodeHabit.change : '+0'}</span>
          <span>Goal: 2 / day</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-label">Current Streak</span>
          <span class="stat-icon">🔥</span>
        </div>
        <div class="stat-value">${state.user.streakDays} Days</div>
        <div class="stat-subtext">
          <span class="badge badge-amber">Consistent flow</span>
          <span>5-day record</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-label">Hydration</span>
          <span class="stat-icon">💧</span>
        </div>
        <div class="stat-value">2.5 L</div>
        <div class="stat-subtext">
          <span class="badge badge-blue">83% of daily target (3.0L)</span>
        </div>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="dashboard-columns-grid" style="margin-bottom: 24px;">
      <!-- Chart 1: Weight Over Time -->
      <div class="card">
        <div class="card-header-row">
          <div>
            <div class="card-title">⚖️ Weight Progress History (kg)</div>
            <div class="card-subtitle">Last 6 recorded checkpoints</div>
          </div>
          <span class="badge badge-green">-1.6 kg down</span>
        </div>

        <!-- Clean Responsive SVG Line Graph -->
        <div style="height: 220px; width: 100%; display: flex; align-items: flex-end; padding-top: 20px;">
          <svg viewBox="0 0 500 180" style="width: 100%; height: 100%; overflow: visible;">
            <!-- Grid lines -->
            <line x1="40" y1="20" x2="480" y2="20" stroke="var(--border-subtle)" stroke-dasharray="3,3" />
            <line x1="40" y1="70" x2="480" y2="70" stroke="var(--border-subtle)" stroke-dasharray="3,3" />
            <line x1="40" y1="120" x2="480" y2="120" stroke="var(--border-subtle)" stroke-dasharray="3,3" />
            <line x1="40" y1="160" x2="480" y2="160" stroke="var(--border-strong)" />

            <!-- Y-Axis labels -->
            <text x="5" y="24" fill="var(--text-muted)" font-size="10">73 kg</text>
            <text x="5" y="74" fill="var(--text-muted)" font-size="10">72 kg</text>
            <text x="5" y="124" fill="var(--text-muted)" font-size="10">71 kg</text>
            <text x="5" y="164" fill="var(--text-muted)" font-size="10">70 kg</text>

            <!-- Gradient Area Fill -->
            <defs>
              <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.3"/>
                <stop offset="100%" stop-color="#3b82f6" stop-opacity="0.0"/>
              </linearGradient>
            </defs>

            <!-- Line Points: (60, 30), (140, 50), (220, 70), (300, 90), (380, 100), (460, 110) -->
            <polygon points="60,30 140,50 220,70 300,90 380,100 460,110 460,160 60,160" fill="url(#weightGrad)" />
            <polyline points="60,30 140,50 220,70 300,90 380,100 460,110" fill="none" stroke="#3b82f6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>

            <!-- Points with circles & values -->
            <circle cx="60" cy="30" r="5" fill="#3b82f6" stroke="#fff" stroke-width="2"/>
            <text x="50" y="20" fill="var(--text-primary)" font-size="10" font-weight="600">72.8</text>

            <circle cx="140" cy="50" r="5" fill="#3b82f6" stroke="#fff" stroke-width="2"/>
            <circle cx="220" cy="70" r="5" fill="#3b82f6" stroke="#fff" stroke-width="2"/>
            <circle cx="300" cy="90" r="5" fill="#3b82f6" stroke="#fff" stroke-width="2"/>
            <circle cx="380" cy="100" r="5" fill="#3b82f6" stroke="#fff" stroke-width="2"/>

            <circle cx="460" cy="110" r="6" fill="#10b981" stroke="#fff" stroke-width="2"/>
            <text x="445" y="100" fill="#10b981" font-size="11" font-weight="700">71.2</text>
          </svg>
        </div>

        <div style="display: flex; justify-content: space-between; margin-top: 10px; padding: 0 20px; font-size: 11px; color: var(--text-muted);">
          <span>Nov 05</span>
          <span>Nov 09</span>
          <span>Nov 13</span>
          <span>Nov 17</span>
          <span>Nov 21</span>
          <span>Nov 23 (Today)</span>
        </div>
      </div>

      <!-- Chart 2: LeetCode Daily Bar Chart -->
      <div class="card">
        <div class="card-header-row">
          <div>
            <div class="card-title">💻 LeetCode Problem Solved Activity</div>
            <div class="card-subtitle">Daily count over the current week</div>
          </div>
          <span class="badge badge-blue">23 Total Solved</span>
        </div>

        <div style="height: 220px; width: 100%; display: flex; align-items: flex-end; justify-content: space-around; padding-top: 20px;">
          ${(leetcodeHabit ? leetcodeHabit.history : []).map(item => `
            <div style="display: flex; flex-direction: column; align-items: center; gap: 8px; flex: 1;">
              <span style="font-size: 11px; font-weight: 700; color: var(--text-primary);">${item.count}</span>
              <div style="width: 26px; height: ${item.count * 26}px; background: linear-gradient(180deg, #10b981, #059669); border-radius: 6px; box-shadow: 0 2px 6px rgba(16, 185, 129, 0.25);"></div>
              <span style="font-size: 11px; color: var(--text-muted); font-weight: 500;">${item.day}</span>
            </div>
          `).join('')}
        </div>

        <div style="margin-top: 14px; text-align: center; font-size: 12px; color: var(--text-secondary); background: var(--bg-surface-subtle); padding: 8px; border-radius: var(--radius-sm);">
          🔥 12-day problem solving streak active. You're in the top 8% of consistent problem solvers this month!
        </div>
      </div>
    </div>
  `;

  // Modal triggers
  containerEl.querySelectorAll('[data-modal]').forEach(el => {
    el.addEventListener('click', () => {
      const modalType = el.getAttribute('data-modal');
      window.dispatchEvent(new CustomEvent('open-modal', { detail: { modalType } }));
    });
  });
}
