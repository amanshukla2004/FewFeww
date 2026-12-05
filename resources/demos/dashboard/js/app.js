/**
 * FewFeww Dashboard - Application Bootstrap & View Router
 * 
 * REACT MIGRATION NOTE:
 * In React, this is `src/App.tsx` with `<BrowserRouter>` or Next.js App Router `layout.tsx`.
 * Each view dynamically mounts inside the `<main>` view-slot based on reactive state.
 */

import { store } from './store.js';
import { renderSidebar } from './components/sidebar.js';
import { renderHeader } from './components/header.js';
import { renderDashboardView } from './components/dashboard-view.js';
import { renderChatView } from './components/chat-view.js';
import { renderRemindersView } from './components/reminders-view.js';
import { renderTasksView } from './components/tasks-view.js';
import { renderHabitsView } from './components/habits-view.js';
import { renderCalendarView } from './components/calendar-view.js';
import { renderNotesView } from './components/notes-view.js';
import { renderCirclesView } from './components/circles-view.js';
import { renderSettingsView } from './components/settings-view.js';
import { renderRoadmapView } from './components/roadmap-view.js';
import { initModalManager } from './components/modals.js';

function initApp() {
  const sidebarEl = document.getElementById('sidebar');
  const headerEl = document.getElementById('header');
  const mainViewEl = document.getElementById('main-view');

  if (!sidebarEl || !headerEl || !mainViewEl) {
    console.error('App mount nodes missing.');
    return;
  }

  // Set initial theme
  const initialTheme = store.getState().settings.theme || 'light';
  document.documentElement.setAttribute('data-theme', initialTheme);

  // Initialize modals
  initModalManager();

  // Initial sync from Fastify backend (/api/dashboard/stats)
  store.syncFromBackend();

  // Primary view renderer
  function renderCurrentView(isViewChange = false) {
    const activeView = store.getActiveView();

    // Re-render chrome
    renderSidebar(sidebarEl);
    renderHeader(headerEl);

    // Fade-in animation class ONLY on view transitions (not every click/toggle)
    if (isViewChange) {
      mainViewEl.className = 'view-content-wrapper fade-in';
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      mainViewEl.className = 'view-content-wrapper';
    }

    // Route view
    switch (activeView) {
      case 'dashboard':
        renderDashboardView(mainViewEl);
        break;
      case 'chat':
        renderChatView(mainViewEl);
        break;
      case 'reminders':
        renderRemindersView(mainViewEl);
        break;
      case 'todos':
        renderTasksView(mainViewEl);
        break;
      case 'habits':
        renderHabitsView(mainViewEl);
        break;
      case 'calendar':
        renderCalendarView(mainViewEl);
        break;
      case 'notes':
        renderNotesView(mainViewEl);
        break;
      case 'circles':
        renderCirclesView(mainViewEl);
        break;
      case 'settings':
        renderSettingsView(mainViewEl);
        break;
      case 'roadmap':
        renderRoadmapView(mainViewEl);
        break;
      default:
        renderDashboardView(mainViewEl);
        break;
    }
  }

  // Subscribe to store updates
  store.subscribe((state, eventKey) => {
    // If the active view changed or data updated, re-render
    const isViewChange = eventKey === 'view-change';
    renderCurrentView(isViewChange);
  });

  // Initial render with view transition
  renderCurrentView(true);

  console.log('⚡ FewFeww Demo Dashboard mounted. State store initialized.');
}

// Run on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
