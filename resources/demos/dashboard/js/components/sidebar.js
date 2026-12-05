/**
 * FewFeww Dashboard - Sidebar Component
 * 
 * REACT MIGRATION NOTE:
 * In React, this becomes `src/components/Sidebar.tsx`.
 * Nav items can be rendered via mapping an array with Next.js / React Router `<Link>`.
 */

import { store } from '../store.js';

export function renderSidebar(containerEl) {
  const state = store.getState();
  const activeView = store.getActiveView();

  containerEl.innerHTML = `
    <div class="sidebar-header">
      <a class="brand-link" data-view="dashboard">
        <div class="brand-icon">⚡</div>
        <div class="brand-text-group">
          <span class="brand-title">FewFeww</span>
          <span class="brand-sub">AI Productivity & Nudge</span>
        </div>
      </a>
    </div>

    <div class="sidebar-nav-container">
      <div>
        <div class="nav-section-title">Navigation</div>
        <ul class="nav-list">
          <li class="nav-item ${activeView === 'chat' ? 'active' : ''}">
            <a class="nav-link" data-view="chat">
              <span class="nav-icon">💬</span>
              <span>Chat Companion</span>
            </a>
          </li>

          <li class="nav-item ${activeView === 'dashboard' ? 'active' : ''}">
            <a class="nav-link" data-view="dashboard">
              <span class="nav-icon">📊</span>
              <span>Dashboard</span>
            </a>
          </li>

          <li class="nav-item ${activeView === 'calendar' ? 'active' : ''}">
            <a class="nav-link" data-view="calendar">
              <span class="nav-icon">📅</span>
              <span>Calendar</span>
            </a>
          </li>

          <li class="nav-item ${activeView === 'reminders' ? 'active' : ''}">
            <a class="nav-link" data-view="reminders">
              <span class="nav-icon">🔔</span>
              <span>Reminders & Nudges</span>
            </a>
            <button class="nav-quick-add" title="Add Reminder" data-modal="add-reminder">+</button>
          </li>

          <li class="nav-item ${activeView === 'todos' ? 'active' : ''}">
            <a class="nav-link" data-view="todos">
              <span class="nav-icon">✅</span>
              <span>Tasks & To-Dos</span>
            </a>
            <button class="nav-quick-add" title="Add Task" data-modal="add-task">+</button>
          </li>

          <li class="nav-item ${activeView === 'habits' ? 'active' : ''}">
            <a class="nav-link" data-view="habits">
              <span class="nav-icon">📈</span>
              <span>Habits & Streaks</span>
            </a>
            <button class="nav-quick-add" title="Log Habit" data-modal="log-habit">+</button>
          </li>

          <li class="nav-item ${activeView === 'notes' ? 'active' : ''}">
            <a class="nav-link" data-view="notes">
              <span class="nav-icon">📝</span>
              <span>Notes Workspace</span>
            </a>
            <button class="nav-quick-add" title="New Note" data-modal="add-note">+</button>
          </li>

          <li class="nav-item ${activeView === 'circles' ? 'active' : ''}">
            <a class="nav-link" data-view="circles">
              <span class="nav-icon">👥</span>
              <span>Circles & Social</span>
            </a>
          </li>
        </ul>
      </div>

      <div>
        <div class="nav-section-title">System & Channels</div>
        <ul class="nav-list">
          <li class="nav-item ${activeView === 'settings' ? 'active' : ''}">
            <a class="nav-link" data-view="settings">
              <span class="nav-icon">⚙️</span>
              <span>Settings & BYOK</span>
            </a>
            <span class="badge badge-blue" style="font-size: 9px; padding: 2px 6px;">DPDP</span>
          </li>

          <li class="nav-item ${activeView === 'roadmap' ? 'active' : ''}">
            <a class="nav-link" data-view="roadmap">
              <span class="nav-icon">🚀</span>
              <span>Product Roadmap</span>
            </a>
          </li>
        </ul>
      </div>
    </div>

    <div class="sidebar-footer">
      <div class="user-profile-row">
        <div class="user-info" data-view="settings" title="Open Settings">
          <div class="user-avatar">${state.user.avatar}</div>
          <div class="user-details">
            <span class="user-name">${state.user.name}</span>
            <span class="user-sub">${state.user.phone}</span>
          </div>
        </div>
        <div class="user-actions">
          <button class="icon-btn" id="theme-toggle-btn" title="Toggle Dark/Light Mode">
            ${state.settings.theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </div>
    </div>
  `;

  // Attach navigation click listeners
  containerEl.querySelectorAll('[data-view]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const targetView = el.getAttribute('data-view');
      store.setView(targetView);

      // Close mobile drawer if open
      const sidebar = document.getElementById('sidebar');
      const overlay = document.getElementById('sidebar-overlay');
      if (sidebar && overlay) {
        sidebar.classList.remove('open');
        overlay.classList.remove('open');
      }
    });
  });

  // Attach quick-add modal triggers
  containerEl.querySelectorAll('[data-modal]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const modalType = el.getAttribute('data-modal');
      window.dispatchEvent(new CustomEvent('open-modal', { detail: { modalType } }));
    });
  });

  // Theme toggle
  const themeBtn = containerEl.querySelector('#theme-toggle-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      store.toggleTheme();
    });
  }
}
