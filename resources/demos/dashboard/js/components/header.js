/**
 * FewFeww Dashboard - Top Header Component
 * 
 * REACT MIGRATION NOTE:
 * Maps to `<Header />`. Breadcrumbs update based on router path.
 */

import { store } from '../store.js';
import { escapeHtml } from '../utils/helpers.js';

const VIEW_TITLES = {
  dashboard: { title: 'Dashboard', icon: '📊' },
  chat: { title: 'Chat Companion', icon: '💬' },
  calendar: { title: 'Calendar', icon: '📅' },
  reminders: { title: 'Reminders & 5-Stage Nudge Ladder', icon: '🔔' },
  todos: { title: 'Categorized Tasks & To-Dos', icon: '✅' },
  habits: { title: 'Habits & Quantified Streaks', icon: '📈' },
  notes: { title: 'Notes Workspace', icon: '📝' },
  circles: { title: 'Circles & Social Accountability', icon: '👥' },
  settings: { title: 'Settings & DPDP Data Sovereignty', icon: '⚙️' },
  roadmap: { title: 'Product Roadmap', icon: '🚀' }
};

let headerOutsideClickListener = null;

export function renderHeader(containerEl) {
  const state = store.getState();
  const activeView = store.getActiveView();
  const meta = VIEW_TITLES[activeView] || { title: 'Dashboard', icon: '📊' };
  const notifications = state.notifications || [];
  const unreadCount = notifications.filter(n => n.unread).length;

  if (headerOutsideClickListener) {
    document.removeEventListener('click', headerOutsideClickListener);
    headerOutsideClickListener = null;
  }

  containerEl.innerHTML = `
    <div class="header-left">
      <button class="mobile-menu-btn" id="mobile-menu-trigger" aria-label="Toggle navigation">
        ☰
      </button>
      <div class="header-breadcrumbs">
        <span class="breadcrumb-icon">${meta.icon}</span>
        <span>${meta.title}</span>
      </div>
    </div>

    <div class="header-right">
      <!-- Live Server Connection Status -->
      <div class="karma-badge" style="background: ${state.backendConnected ? 'rgba(16, 185, 129, 0.1)' : 'rgba(234, 179, 8, 0.1)'}; color: ${state.backendConnected ? 'var(--brand-accent)' : '#eab308'}; border: 1px solid ${state.backendConnected ? 'rgba(16, 185, 129, 0.25)' : 'rgba(234, 179, 8, 0.25)'};" title="${state.backendConnected ? 'Connected to live Fastify backend' : 'Local resilience mode'}">
        <span style="display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: ${state.backendConnected ? '#10b981' : '#eab308'}; margin-right: 4px;"></span>
        <span style="font-size: 11px; font-weight: 600;">${state.backendConnected ? 'LIVE' : 'OFFLINE'}</span>
      </div>

      <!-- Gamification / Karma points badge -->
      <div class="karma-badge" title="FewFeww Karma Points for completing tasks and maintaining streaks">
        <span class="karma-trophy">🏆</span>
        <span>${state.user.karmaPoints} pts</span>
        <span class="karma-rank">• EXPLORER</span>
      </div>

      <button class="header-action-btn" id="plan-day-quick-btn">
        <span>☀️</span>
        <span>Plan My Day</span>
      </button>

      <!-- Notification Bell with Interactive Popover -->
      <div style="position: relative;">
        <button class="header-action-btn notification-badge-indicator" id="notif-btn" title="Notifications (${unreadCount} unread)">
          <span>🔔</span>
          ${unreadCount > 0 ? '<span class="notification-dot"></span>' : ''}
        </button>

        <div id="notif-popover" style="display: none; position: absolute; right: 0; top: 42px; width: 320px; background: var(--bg-surface-elevated); border: 1px solid var(--border-strong); border-radius: var(--radius-lg); box-shadow: var(--shadow-xl); z-index: 100; padding: 12px; animation: fadeIn 150ms ease-out;">
          <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border-subtle); padding-bottom: 8px; margin-bottom: 10px;">
            <span style="font-size: 13px; font-weight: 700; color: var(--text-primary);">Notifications & Pings</span>
            <button class="btn btn-ghost btn-sm" id="clear-notif-btn" style="font-size: 11px; padding: 2px 6px;">Mark all read</button>
          </div>
          <div style="display: flex; flex-direction: column; gap: 8px; max-height: 280px; overflow-y: auto;">
            ${notifications.length === 0 ? `
              <div style="padding: 16px; text-align: center; color: var(--text-muted); font-size: 12px;">No notifications.</div>
            ` : notifications.map(n => `
              <div style="padding: 8px 10px; background: ${n.unread ? 'var(--bg-surface-subtle)' : 'transparent'}; border-radius: var(--radius-sm); border-left: 3px solid ${n.unread ? 'var(--brand-accent)' : 'transparent'};">
                <div style="display: flex; justify-content: space-between; font-size: 12px; font-weight: 600; color: var(--text-primary);">
                  <span>${escapeHtml(n.title)}</span>
                  <span style="font-size: 10px; color: var(--text-muted); font-weight: normal;">${escapeHtml(n.time)}</span>
                </div>
                <div style="font-size: 11.5px; color: var(--text-secondary); margin-top: 2px;">${escapeHtml(n.desc)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  // Attach mobile menu trigger
  const menuBtn = containerEl.querySelector('#mobile-menu-trigger');
  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      const sidebar = document.getElementById('sidebar');
      const overlay = document.getElementById('sidebar-overlay');
      if (sidebar && overlay) {
        sidebar.classList.toggle('open');
        overlay.classList.toggle('open');
      }
    });
  }

  // Plan Day quick button
  const planBtn = containerEl.querySelector('#plan-day-quick-btn');
  if (planBtn) {
    planBtn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('open-modal', { detail: { modalType: 'plan-day' } }));
    });
  }

  // Notification popover toggle
  const notifBtn = containerEl.querySelector('#notif-btn');
  const notifPopover = containerEl.querySelector('#notif-popover');
  const clearNotifBtn = containerEl.querySelector('#clear-notif-btn');

  if (notifBtn && notifPopover) {
    notifBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isVisible = notifPopover.style.display !== 'none';
      notifPopover.style.display = isVisible ? 'none' : 'block';
    });

    headerOutsideClickListener = (e) => {
      if (!notifPopover.contains(e.target) && e.target !== notifBtn) {
        notifPopover.style.display = 'none';
      }
    };
    document.addEventListener('click', headerOutsideClickListener);
  }

  if (clearNotifBtn) {
    clearNotifBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      store.markNotificationsRead();
      if (notifPopover) notifPopover.style.display = 'none';
    });
  }
}
