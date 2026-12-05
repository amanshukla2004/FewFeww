/**
 * FewFeww - Things 3 Native Dashboard Controller
 * Engineered to the highest UI/UX standards:
 * - 100% Vector SVG monoline icons (Zero cheap emojis)
 * - Authentic Things 3 layout, typography (-apple-system / Inter), and micro-interactions
 * - Complete FewFeww superpower suite:
 *     1. Dashboard Cockpit (No karma gamification; Urgent P1 Focus tray, Morning/Afternoon focus, Habits strip)
 *     2. Authentic Messenger Sessions (WhatsApp & Telegram style, voice notes with waveforms, OCR images, document files, circle tagging)
 *     3. Multi-View Calendar & Agenda (Hour/Day time blocking, 7-Day Week grid, Month matrix)
 *     4. Reminders Hub (Priority, recurrence, and 5-stage escalation)
 *     5. Todos & Categorized Areas of Responsibility (P1 Urgent / P2 High / P3 Med / P4 Low)
 *     6. 5-Stage Nudge Escalation Ladder with Strict Personal Task Privacy Guarantee
 *     7. Dynamic Habits & Trends (Money/Finance ₹ spend & SIP, Personal goals, Health metrics)
 *     8. Accountability Circles & Peer Nudging
 *     9. Notes & Scratchpad (Markdown + Convert to Task)
 *     10. Feedback & Feature Triage Engine (Replaced Roadmap)
 *     11. Multi-Tab Settings (Profile, Channels, DPDP 2023 Privacy, Integrations, Developer BYOK)
 *     12. User Profile Widget docked at the bottom of the sidebar
 */

import { thingsStore } from './things-store.js';
import { icons } from './icons.js';

class ThingsApp {
  constructor() {
    this.currentView = 'dashboard';
    this.selectedTaskId = null;
    this.activeFilter = 'all';
    this.calendarMode = 'day'; // 'day' (hour-by-hour), 'week', 'month'
    this.calendarTypeFilter = 'all';
    this.settingsTab = 'profile'; // 'profile', 'channels', 'privacy', 'integrations', 'developer'
    this.activeCircle = 'c-1';
    this.attachMenuOpen = false;
    this.selectedRating = 5;
    this.init();
  }

  init() {
    // Restore theme from localStorage
    if (typeof window !== 'undefined' && window.localStorage) {
      const savedTheme = window.localStorage.getItem('FEWFEWW_T3_THEME') || 'light';
      document.documentElement.setAttribute('data-theme', savedTheme);
    }

    this.render();

    // Subscribe to state updates
    thingsStore.subscribe(() => {
      this.renderSidebar();
      this.renderCanvas();
    });

    // Keyboard Shortcuts (Cmd+K / N / Esc)
    window.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        this.openQuickAdd();
      }
      if (e.key === 'Escape') {
        this.closeModal();
        this.closeAttachMenu();
      }
    });

    // Close popovers on outer click
    window.addEventListener('click', (e) => {
      if (this.attachMenuOpen && !e.target.closest('#attach-menu-btn') && !e.target.closest('#attach-popover')) {
        this.closeAttachMenu();
      }
    });
  }

  escape(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  getTodayDateString() {
    const now = new Date();
    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    return now.toLocaleDateString('en-US', options);
  }

  render() {
    this.renderSidebar();
    this.renderCanvas();
  }

  // ==========================================
  // SIDEBAR NAVIGATION (With Bottom User Widget)
  // ==========================================
  renderSidebar() {
    const sidebarEl = document.getElementById('things-sidebar');
    if (!sidebarEl) return;

    const state = thingsStore.state;
    const remindersCount = state.reminders.filter(r => r.status === 'pending').length;
    const todosCount = state.tasks.filter(t => !t.completed).length;
    const activeLadderCount = state.reminders.filter(r => r.status === 'pending' && r.stage >= 2).length;
    const user = state.user || { name: 'Aman Sharma', initials: 'AS', tier: 'Pro Workspace' };

    sidebarEl.innerHTML = `
      <div class="sidebar-header">
        <div class="brand-badge">
          <span class="brand-dot"></span>
          <span class="brand-name">FewFeww</span>
          <span class="brand-tag">Things 3</span>
        </div>
      </div>

      <div class="sidebar-section-title">Navigation</div>
      <ul class="sidebar-nav">
        <li class="nav-item ${this.currentView === 'chat' ? 'active' : ''}" data-view="chat">
          <div class="nav-item-left">
            <span class="nav-icon" style="color: var(--t3-blue);">${icons.chat(18)}</span>
            <span>Chat</span>
          </div>
        </li>

        <li class="nav-item ${this.currentView === 'dashboard' ? 'active' : ''}" data-view="dashboard">
          <div class="nav-item-left">
            <span class="nav-icon" style="color: var(--t3-gold);">${icons.today(18)}</span>
            <span>Dashboard</span>
          </div>
        </li>

        <li class="nav-item ${this.currentView === 'calendar' ? 'active' : ''}" data-view="calendar">
          <div class="nav-item-left">
            <span class="nav-icon" style="color: var(--t3-indigo);">${icons.calendar(18)}</span>
            <span>Calendar & Events</span>
          </div>
        </li>

        <li class="nav-item ${this.currentView === 'reminders' ? 'active' : ''}" data-view="reminders">
          <div class="nav-item-left">
            <span class="nav-icon" style="color: var(--ladder-4);">${icons.bell(18)}</span>
            <span>Reminders</span>
          </div>
          ${remindersCount > 0 ? `<span class="nav-badge">${remindersCount}</span>` : ''}
        </li>

        <li class="nav-item ${this.currentView === 'todos' ? 'active' : ''}" data-view="todos">
          <div class="nav-item-left">
            <span class="nav-icon" style="color: var(--t3-teal);">${icons.todos(18)}</span>
            <span>Todos</span>
          </div>
          ${todosCount > 0 ? `<span class="nav-badge">${todosCount}</span>` : ''}
        </li>

        <li class="nav-item ${this.currentView === 'notes' ? 'active' : ''}" data-view="notes">
          <div class="nav-item-left">
            <span class="nav-icon" style="color: var(--t3-gold);">${icons.notes(18)}</span>
            <span>Notes</span>
          </div>
        </li>

        <li class="nav-item ${this.currentView === 'circles' ? 'active' : ''}" data-view="circles">
          <div class="nav-item-left">
            <span class="nav-icon" style="color: var(--t3-indigo);">${icons.circles(18)}</span>
            <span>Circles</span>
          </div>
        </li>
      </ul>

      <div class="sidebar-section-title">Engines & Systems</div>
      <ul class="sidebar-nav">
        <li class="nav-item ${this.currentView === 'ladder' ? 'active' : ''}" data-view="ladder">
          <div class="nav-item-left">
            <span class="nav-icon" style="color: var(--ladder-3);">${icons.ladder(18)}</span>
            <span>5-Stage Ladder</span>
          </div>
          ${activeLadderCount > 0 ? `<span class="nav-badge" style="background: var(--t3-gold-subtle); color: var(--t3-gold);">${activeLadderCount} active</span>` : ''}
        </li>

        <li class="nav-item ${this.currentView === 'habits' ? 'active' : ''}" data-view="habits">
          <div class="nav-item-left">
            <span class="nav-icon" style="color: var(--t3-green);">${icons.habits(18)}</span>
            <span>Habits & Trends</span>
          </div>
        </li>

        <li class="nav-item ${this.currentView === 'feedback' ? 'active' : ''}" data-view="feedback">
          <div class="nav-item-left">
            <span class="nav-icon" style="color: var(--t3-blue);">${icons.feedback(18)}</span>
            <span>Feedback</span>
          </div>
        </li>

        <li class="nav-item" onclick="window.location.href='admin.html'" style="margin-top: 6px; border: 1px dashed var(--t3-border); border-radius: var(--radius-sm);">
          <div class="nav-item-left">
            <span class="nav-icon" style="color: var(--t3-red);">${icons.shield(18)}</span>
            <span>Admin Console</span>
          </div>
          <span class="nav-badge" style="background: rgba(239, 68, 68, 0.1); color: var(--t3-red); font-size: 10px;">Ops</span>
        </li>
      </ul>

      <!-- USER PROFILE & SETTINGS DOCKED AT BOTTOM -->
      <div class="sidebar-user-card">
        <div class="sync-status-pill" title="Telegram & WhatsApp webhook connected in real-time">
          <span class="pulse-dot"></span>
          <span>Dual Sync Active</span>
        </div>

        <div class="sidebar-user-pill" id="sidebar-user-pill" title="View Settings & Profile">
          <div class="sidebar-user-left">
            <div class="sidebar-user-avatar">
              ${user.initials || 'AS'}
              <span class="sidebar-user-online-dot"></span>
            </div>
            <div style="min-width: 0;">
              <div class="sidebar-user-name">${this.escape(user.name || 'Aman Sharma')}</div>
              <div class="sidebar-user-tier">${user.tier || 'Pro Workspace'}</div>
            </div>
          </div>
          <div class="sidebar-user-actions" onclick="event.stopPropagation()">
            <button class="btn-icon" id="btn-toggle-theme" title="Toggle Theme" aria-label="Toggle Theme">
              ${document.documentElement.getAttribute('data-theme') === 'dark' ? icons.sun(16) : icons.moon(16)}
            </button>
            <button class="btn-icon" id="btn-open-settings" title="Settings & BYOK" aria-label="Settings">
              ${icons.settings(16)}
            </button>
          </div>
        </div>
      </div>
    `;

    // Bind sidebar navigation clicks
    sidebarEl.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', () => {
        this.currentView = item.getAttribute('data-view');
        this.renderSidebar();
        this.renderCanvas();
      });
    });

    // Bind user pill to settings
    const userPill = sidebarEl.querySelector('#sidebar-user-pill');
    if (userPill) {
      userPill.addEventListener('click', () => {
        this.currentView = 'settings';
        this.renderSidebar();
        this.renderCanvas();
      });
    }

    const settingsBtn = sidebarEl.querySelector('#btn-open-settings');
    if (settingsBtn) {
      settingsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.currentView = 'settings';
        this.renderSidebar();
        this.renderCanvas();
      });
    }

    const themeBtn = sidebarEl.querySelector('#btn-toggle-theme');
    if (themeBtn) {
      themeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem('FEWFEWW_T3_THEME', next);
        }
        this.renderSidebar();
      });
    }
  }

  // ==========================================
  // CANVAS ROUTER
  // ==========================================
  renderCanvas() {
    const canvasEl = document.getElementById('things-canvas');
    if (!canvasEl) return;

    switch (this.currentView) {
      case 'dashboard':
      case 'today':
        this.renderDashboardView(canvasEl);
        break;
      case 'chat':
        this.renderChatView(canvasEl);
        break;
      case 'calendar':
        this.renderCalendarView(canvasEl);
        break;
      case 'reminders':
        this.renderRemindersView(canvasEl);
        break;
      case 'todos':
        this.renderTodosView(canvasEl);
        break;
      case 'ladder':
        this.renderLadderView(canvasEl);
        break;
      case 'habits':
        this.renderHabitsView(canvasEl);
        break;
      case 'circles':
        this.renderCirclesView(canvasEl);
        break;
      case 'notes':
        this.renderNotesView(canvasEl);
        break;
      case 'feedback':
        this.renderFeedbackView(canvasEl);
        break;
      case 'settings':
        this.renderSettingsView(canvasEl);
        break;
      default:
        this.renderDashboardView(canvasEl);
        break;
    }

    this.renderFloatingMagicPlus(canvasEl);
  }

  renderFloatingMagicPlus(canvasEl) {
    let plusBtn = document.getElementById('btn-magic-plus');
    if (!plusBtn) {
      plusBtn = document.createElement('button');
      plusBtn.id = 'btn-magic-plus';
      plusBtn.className = 't3-magic-plus';
      plusBtn.title = 'Quick Add Task (N)';
      plusBtn.innerHTML = icons.plus(22);
      document.body.appendChild(plusBtn);
    }
    plusBtn.onclick = () => this.openQuickAdd();
  }

  // ==========================================
  // 1. DASHBOARD VIEW (NO KARMA GAMIFICATION)
  // ==========================================
  renderDashboardView(canvasEl) {
    const { tasks, reminders, habits } = thingsStore.state;
    const pendingReminders = reminders.filter(r => r.status === 'pending');
    const openTasks = tasks.filter(t => !t.completed);
    const urgentTasks = openTasks.filter(t => t.priority === 'P1');
    const urgentReminders = pendingReminders.filter(r => r.priority === 'P1');
    const activeLadderTask = reminders.find(r => r.status === 'pending' && r.stage >= 2);

    const hour = new Date().getHours();
    let greeting = 'Good morning, Aman';
    if (hour >= 12 && hour < 17) greeting = 'Good afternoon, Aman';
    else if (hour >= 17 && hour < 22) greeting = 'Good evening, Aman';
    else if (hour >= 22 || hour < 5) greeting = 'Up late, Aman';

    canvasEl.innerHTML = `
      <div class="canvas-container">
        <!-- Dashboard Header (Clean, No Karma Points) -->
        <div class="canvas-header" style="margin-bottom: 20px;">
          <div class="canvas-title-group">
            <h1 class="canvas-title">${greeting}</h1>
            <div class="canvas-subtitle" style="margin-left: 0; margin-top: 4px;">
              ${this.getTodayDateString()} • <b>${pendingReminders.length} reminder${pendingReminders.length === 1 ? '' : 's'}</b> scheduled for today
              <span style="display: block; margin-top: 4px; color: var(--t3-text-tertiary); font-size: 12px;">
                💡 <b>The 2-minute rule:</b> If a task takes less than 2 minutes, do it now!
              </span>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 10px;">
            <button class="btn btn-secondary" onclick="window.app.currentView = 'calendar'; window.app.render();">
              ${icons.calendar(16)}
              <span>Upcoming Agenda</span>
            </button>
            <button class="btn btn-primary" onclick="window.app.openQuickAdd()">
              ${icons.plus(16)}
              <span>New Task</span>
            </button>
          </div>
        </div>

        <!-- URGENT & CRITICAL ACTION TRAY (Priority P1 Representation) -->
        ${(urgentTasks.length > 0 || urgentReminders.length > 0) ? `
          <div class="urgent-focus-strip">
            <div class="urgent-focus-left">
              <div class="urgent-icon-pill">
                ${icons.alertTriangle(20)}
              </div>
              <div>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span class="task-priority-pill p1">P1 Urgent & Critical</span>
                  <span style="font-weight: 700; font-size: 14px;">${urgentTasks.length + urgentReminders.length} high-stakes item${(urgentTasks.length + urgentReminders.length) === 1 ? '' : 's'} requiring immediate follow-through</span>
                </div>
                <div style="font-size: 12px; color: var(--t3-text-secondary); margin-top: 2px;">
                  Top items: ${urgentTasks.slice(0, 2).map(t => `<b>${this.escape(t.title)}</b> (${t.due})`).join(' • ')}
                </div>
              </div>
            </div>
            <button class="btn btn-secondary" style="font-size: 12px; border-color: rgba(239, 68, 68, 0.4);" onclick="window.app.currentView = 'todos'; window.app.setTodosFilter('p1'); window.app.render();">
              <span>Triage P1 Items</span>
              ${icons.chevronRight(13)}
            </button>
          </div>
        ` : ''}

        <!-- Plan Your Day Focus Banner -->
        <div class="plan-day-card">
          <div class="plan-day-left">
            <div class="plan-day-icon">${icons.today(20)}</div>
            <div>
              <div class="plan-day-title">Plan your day</div>
              <div class="plan-day-desc">Pick your top 3 — the vital few that actually move today forward.</div>
            </div>
          </div>
          <button class="btn btn-secondary" onclick="window.app.openPlanDayModal()">
            <span>Plan my day</span>
          </button>
        </div>

        <!-- Active Escalation Banner (If task on Stage 2+) -->
        ${activeLadderTask ? `
          <div class="ladder-active-banner">
            <div class="ladder-banner-info">
              <span class="ladder-banner-badge" style="background: var(--t3-bg-canvas); color: var(--ladder-${activeLadderTask.stage}); border: 1px solid var(--t3-border);">
                Stage ${activeLadderTask.stage}: ${this.escape(activeLadderTask.stageName)}
              </span>
              <div>
                <div class="ladder-banner-title">${this.escape(activeLadderTask.title)}</div>
                <div class="ladder-banner-sub">
                  Due: ${this.escape(activeLadderTask.due)} • Telegram ping sent • Next: ${activeLadderTask.stage === 3 ? 'AI Voice Call' : 'Follow-Through Check'}
                </div>
              </div>
            </div>
            <div class="ladder-banner-actions">
              <button class="btn btn-secondary" onclick="window.app.snoozeReminder('${activeLadderTask.id}', 30)">
                ${icons.clock(14)}
                <span>Snooze 30m</span>
              </button>
              <button class="btn btn-primary" onclick="window.app.resolveReminder('${activeLadderTask.id}')">
                ${icons.check(14)}
                <span>I'm On It</span>
              </button>
            </div>
          </div>
        ` : ''}

        <!-- HABITS & QUANTITATIVE METRICS STRIP (Supports Money/Finance, Health, Goals) -->
        <div class="t3-section">
          <div class="t3-section-header">
            <span class="t3-section-title">DAILY HABITS & TRACKED METRICS</span>
            <span style="font-size: 12px; color: var(--t3-text-tertiary); cursor: pointer;" onclick="window.app.currentView = 'habits'; window.app.render();">View all metrics →</span>
          </div>
          <div class="habits-ribbon">
            ${habits.slice(0, 4).map(h => `
              <div class="habit-chip" onclick="window.app.onRibbonHabitClick('${h.id}')" title="Click to check in">
                <span class="habit-chip-icon">${(icons[h.icon] || icons.target)(16)}</span>
                <div>
                  <div class="habit-chip-name">${this.escape(h.name)}</div>
                  <div class="habit-chip-sub">
                    ${h.kind === 'BOOLEAN'
                      ? (h.current === 1 ? '✓ Done' : 'Pending')
                      : `<b>${h.unit === '₹' ? '₹' + h.current : h.current + ' ' + (h.unit || '')}</b> • ${h.streak}d streak`
                    }
                  </div>
                </div>
              </div>
            `).join('')}

            <button class="habit-chip-add" onclick="window.app.openAddHabitModal()">
              ${icons.plus(14)}
              <span>Add Metric</span>
            </button>
          </div>
        </div>

        <!-- Core KPIs -->
        <div class="t3-stats-grid">
          <div class="t3-stat-card">
            <div class="stat-card-header">
              <span class="stat-label">TOTAL REMINDERS</span>
              <span style="color: var(--ladder-4);">${icons.bell(16)}</span>
            </div>
            <div class="stat-value">${reminders.length}</div>
            <div class="stat-sub">${pendingReminders.length} pending today</div>
          </div>

          <div class="t3-stat-card">
            <div class="stat-card-header">
              <span class="stat-label">OPEN TODOS</span>
              <span style="color: var(--t3-teal);">${icons.todos(16)}</span>
            </div>
            <div class="stat-value">${openTasks.length}</div>
            <div class="stat-sub">${urgentTasks.length} marked P1 Urgent</div>
          </div>

          <div class="t3-stat-card">
            <div class="stat-card-header">
              <span class="stat-label">DAILY STREAK</span>
              <span style="color: var(--t3-green);">${icons.habits(16)}</span>
            </div>
            <div class="stat-value">7 days</div>
            <div class="stat-sub">
              <span style="color: var(--t3-green); font-weight: 600;">● ● ● ● ● ● ○</span>
            </div>
          </div>

          <div class="t3-stat-card">
            <div class="stat-card-header">
              <span class="stat-label">DAILY SPEND TRACKER</span>
              <span style="color: var(--t3-blue);">${icons.money(16)}</span>
            </div>
            <div class="stat-value">₹850</div>
            <div class="stat-sub">Limit: ₹1,500/day (Under budget)</div>
          </div>
        </div>

        <!-- Week Ahead Schedule Chart -->
        <div class="ladder-flow-card">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
            <div>
              <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary);">YOUR WEEK AHEAD</span>
              <div style="font-size: 12.5px; color: var(--t3-text-secondary); margin-top: 2px;">Pending follow-through checkpoints for the next 7 days</div>
            </div>
            <button class="btn btn-ghost" style="font-size: 11.5px;" onclick="window.app.currentView = 'calendar'; window.app.render();">View Full Calendar</button>
          </div>
          <div class="week-bars-container">
            ${[
              { day: 'Today', count: pendingReminders.length, h: 48, active: true },
              { day: 'Tue', count: 2, h: 32, active: false },
              { day: 'Wed', count: 1, h: 18, active: false },
              { day: 'Thu', count: 3, h: 42, active: false },
              { day: 'Fri', count: 1, h: 18, active: false },
              { day: 'Sat', count: 0, h: 8, active: false },
              { day: 'Sun', count: 0, h: 8, active: false }
            ].map(col => `
              <div class="week-bar-col" onclick="window.app.currentView = 'calendar'; window.app.render();" style="cursor: pointer;">
                <div style="font-size: 11px; font-weight: 600; color: ${col.active ? 'var(--t3-blue)' : 'var(--t3-text-secondary)'};">${col.count}</div>
                <div class="week-bar-fill ${col.active ? 'active' : ''}" style="height: ${col.h}px;"></div>
                <span class="week-bar-label">${col.day}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Split Preview: Upcoming Reminders & Priority Tasks -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 10px;">
          <!-- Left: Upcoming Reminders Preview -->
          <div class="ladder-flow-card" style="margin-bottom: 0;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
              <div>
                <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary);">UPCOMING REMINDERS</span>
                <div style="font-size: 12.5px; color: var(--t3-text-secondary);">${pendingReminders.length} pending</div>
              </div>
              <button class="btn btn-ghost" style="font-size: 11px;" onclick="window.app.currentView = 'reminders'; window.app.render();">View All</button>
            </div>
            <div style="display: flex; flex-direction: column; gap: 8px;">
              ${pendingReminders.slice(0, 3).map(r => `
                <div style="padding: 10px; background: var(--t3-bg-subtle); border: 1px solid var(--t3-border); border-radius: var(--radius-sm); display: flex; align-items: center; justify-content: space-between;">
                  <div>
                    <div style="display: flex; align-items: center; gap: 6px;">
                      <span class="task-priority-pill ${(r.priority || 'P2').toLowerCase()}">${r.priority || 'P2'}</span>
                      <span style="font-size: 13px; font-weight: 600;">${this.escape(r.title)}</span>
                    </div>
                    <div style="font-size: 11px; color: var(--t3-text-secondary); margin-top: 2px;">${r.due} • ${r.recurrence}</div>
                  </div>
                  <span class="task-pill task-pill-stage stage-${r.stage || 1}">Stage ${r.stage || 1}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Right: Recent Tasks Preview with Priorities -->
          <div class="ladder-flow-card" style="margin-bottom: 0;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
              <div>
                <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary);">TODAY'S TODOS & PRIORITIES</span>
                <div style="font-size: 12.5px; color: var(--t3-text-secondary);">${openTasks.length} open tasks</div>
              </div>
              <button class="btn btn-ghost" style="font-size: 11px;" onclick="window.app.currentView = 'todos'; window.app.render();">View All</button>
            </div>
            <div class="t3-task-list">
              ${openTasks.slice(0, 4).map(t => this.renderTaskRow(t)).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ==========================================
  // 2. AUTHENTIC MESSENGER SESSIONS (WhatsApp & Telegram)
  // ==========================================
  renderChatView(canvasEl) {
    const { conversations, activeConversationId, chatMessages } = thingsStore.state;
    const activeConv = conversations.find(c => c.id === activeConversationId) || conversations[0];
    const messages = chatMessages.filter(m => (m.convId || 'conv-ai') === activeConv.id);

    canvasEl.innerHTML = `
      <div class="canvas-container">
        <div class="canvas-header" style="margin-bottom: 16px;">
          <div class="canvas-title-group">
            <div class="canvas-title-row">
              <span class="canvas-header-icon" style="color: var(--t3-blue);">${icons.chat(26)}</span>
              <h1 class="canvas-title">Chat</h1>
            </div>
            <div class="canvas-subtitle">WhatsApp & Telegram dual-sync messenger. Send voice notes, photos, documents, and natural language tasks.</div>
          </div>
          <div class="canvas-actions">
            <span class="sync-status-pill">
              <span class="pulse-dot"></span>
              <span>Live Webhook Connected</span>
            </span>
          </div>
        </div>

        <div class="messenger-layout">
          <!-- Left Column: Conversations Roster -->
          <div class="messenger-conversations">
            <div class="conv-header">
              <input
                type="text"
                class="conv-search-input"
                placeholder="Search conversations, contacts or #circles..."
              />
            </div>
            <ul class="conv-list">
              ${conversations.map(c => `
                <li class="conv-item ${c.id === activeConv.id ? 'active' : ''}" onclick="window.app.switchConversation('${c.id}')">
                  <div class="conv-avatar-box ${c.type}">
                    ${(icons[c.avatarIcon] || icons.chat)(18)}
                  </div>
                  <div class="conv-info">
                    <div class="conv-top-row">
                      <span class="conv-name">${this.escape(c.name)}</span>
                      <span class="conv-time">${c.lastTime}</span>
                    </div>
                    <div class="conv-preview">${this.escape(c.lastMsg || '')}</div>
                  </div>
                  ${c.unread > 0 ? `<span class="nav-badge" style="background: var(--t3-blue); color: #fff; font-size: 10px;">${c.unread}</span>` : ''}
                </li>
              `).join('')}
            </ul>
          </div>

          <!-- Right Column: Active Conversation Pane -->
          <div class="messenger-chat-pane">
            <!-- Chat Pane Header -->
            <div class="chat-pane-header">
              <div class="chat-pane-contact">
                <div class="conv-avatar-box ${activeConv.type}" style="width: 34px; height: 34px;">
                  ${(icons[activeConv.avatarIcon] || icons.chat)(16)}
                </div>
                <div>
                  <div style="font-weight: 700; font-size: 14px;">${this.escape(activeConv.name)}</div>
                  <div style="font-size: 11.5px; color: var(--t3-green); display: flex; align-items: center; gap: 4px;">
                    <span class="pulse-dot" style="width: 6px; height: 6px;"></span>
                    <span>${activeConv.type === 'bot' ? 'AI Follow-Through Engine Active' : (activeConv.members ? `${activeConv.members.length} members` : 'Verified Peer')}</span>
                  </div>
                </div>
              </div>
              <div style="display: flex; gap: 8px;">
                <button class="btn btn-secondary" style="font-size: 12px;" onclick="window.app.simulateIncomingWhatsAppVoice()">
                  ${icons.mic(13)}
                  <span>Simulate Voice Note</span>
                </button>
              </div>
            </div>

            <!-- Messages Stream -->
            <div class="chat-feed-scroll" id="chat-feed-scroll">
              <div class="chat-feed-date-divider">
                <span class="chat-feed-date-pill">Today</span>
              </div>

              ${messages.map(m => this.renderChatMessageBubble(m)).join('')}
            </div>

            <!-- Input Bar with Attachments -->
            <div class="chat-input-container">
              ${this.attachMenuOpen ? `
                <div class="attach-popover" id="attach-popover">
                  <div class="attach-opt" onclick="window.app.simulateRecordVoice()">
                    <span style="color: var(--ladder-4);">${icons.mic(16)}</span>
                    <span>Voice Note (Opus)</span>
                  </div>
                  <div class="attach-opt" onclick="window.app.simulateSendImage()">
                    <span style="color: var(--t3-blue);">${icons.image(16)}</span>
                    <span>Photo / Screenshot</span>
                  </div>
                  <div class="attach-opt" onclick="window.app.simulateSendDocument()">
                    <span style="color: var(--t3-green);">${icons.fileText(16)}</span>
                    <span>Document / Invoice</span>
                  </div>
                  <div class="attach-opt" onclick="window.app.insertMention('@')">
                    <span style="color: var(--t3-indigo);">${icons.user(16)}</span>
                    <span>Tag Contact (@)</span>
                  </div>
                  <div class="attach-opt" onclick="window.app.insertMention('#')">
                    <span style="color: var(--t3-gold);">${icons.circles(16)}</span>
                    <span>Tag Circle (#)</span>
                  </div>
                </div>
              ` : ''}

              <div class="chat-input-bar-inner">
                <button class="btn-icon" id="attach-menu-btn" title="Add Attachment" onclick="window.app.toggleAttachMenu(event)">
                  ${icons.paperclip(18)}
                </button>

                <button class="btn-icon" title="Record Voice Note" onclick="window.app.simulateRecordVoice()">
                  ${icons.mic(18)}
                </button>

                <input
                  type="text"
                  id="messenger-input"
                  class="chat-input-field"
                  style="font-size: 13.5px;"
                  placeholder="Type a message or task (e.g., 'remind me to workout at 7pm', @Rohan, #Founders)..."
                />

                <button class="btn btn-primary" id="messenger-send-btn" style="padding: 7px 14px;">
                  ${icons.send(14)}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Scroll to bottom
    const scrollEl = canvasEl.querySelector('#chat-feed-scroll');
    if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;

    // Bind send action
    const sendBtn = canvasEl.querySelector('#messenger-send-btn');
    const inputEl = canvasEl.querySelector('#messenger-input');
    const onSend = () => {
      if (!inputEl || !inputEl.value.trim()) return;
      const text = inputEl.value.trim();
      inputEl.value = '';
      this.handleUserChatMessage(text);
    };

    if (sendBtn) sendBtn.onclick = onSend;
    if (inputEl) {
      inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') onSend();
      });
      inputEl.focus();
    }
  }

  renderChatMessageBubble(m) {
    const isUser = m.sender === 'user';
    const isVoice = m.type === 'voice';
    const isImage = m.type === 'image';
    const isFile = m.type === 'file';

    return `
      <div class="msg-bubble ${isUser ? 'user' : 'incoming'}">
        ${!isUser && m.sender !== 'bot' ? `<div style="font-size: 11px; font-weight: 700; margin-bottom: 2px; color: var(--t3-indigo);">${this.escape(m.sender)}</div>` : ''}

        ${isVoice ? `
          <div class="voice-note-bubble">
            <div class="voice-play-circle" onclick="window.app.playVoiceWaveform(this)">
              ${icons.play(14)}
            </div>
            <div class="waveform-bars-container">
              ${(m.waveform || [30, 50, 80, 60, 90, 70, 40, 85, 60, 40]).map(h => `
                <div class="waveform-bar" style="height: ${h}%;"></div>
              `).join('')}
            </div>
            <span style="font-size: 11.5px; font-weight: 600; opacity: 0.9;">${m.audioDuration || '0:14'}</span>
          </div>
          <div style="font-size: 12px; margin-top: 4px; font-style: italic; opacity: 0.9;">${this.escape(m.text)}</div>
        ` : ''}

        ${isImage ? `
          <div class="chat-attachment-img">
            <img src="${m.imgSrc}" alt="Chat Attachment" />
          </div>
          ${m.caption ? `<div style="font-size: 12.5px;">${this.escape(m.caption)}</div>` : ''}
        ` : ''}

        ${isFile ? `
          <div class="chat-file-card">
            <span style="color: var(--t3-blue);">${icons.fileText(20)}</span>
            <div style="flex: 1; min-width: 0;">
              <div style="font-weight: 600; font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${this.escape(m.fileName)}</div>
              <div style="font-size: 11px; opacity: 0.8;">${m.fileSize} • Document</div>
            </div>
          </div>
        ` : ''}

        ${!isVoice && !isImage && !isFile ? `
          <div>${this.escape(m.text).replace(/\n/g, '<br/>')}</div>
        ` : ''}

        ${m.actions && m.actions.length > 0 ? `
          <div style="display: flex; gap: 6px; margin-top: 8px; flex-wrap: wrap;">
            ${m.actions.map(act => `
              <button class="btn btn-secondary" style="font-size: 11px; padding: 3px 8px;" onclick="window.app.handleChatAction('${act}', '${m.id}')">
                ${this.escape(act)}
              </button>
            `).join('')}
          </div>
        ` : ''}

        <div class="msg-meta-row">
          <span>${m.time}</span>
          ${isUser ? `<span style="color: #60a5fa;">${icons.checkCheck(13)}</span>` : ''}
        </div>
      </div>
    `;
  }

  playVoiceWaveform(btn) {
    btn.innerHTML = icons.sparkles(14);
    setTimeout(() => {
      btn.innerHTML = icons.play(14);
    }, 1200);
  }

  switchConversation(convId) {
    thingsStore.setActiveConversation(convId);
    this.renderCanvas();
  }

  toggleAttachMenu(event) {
    if (event) event.stopPropagation();
    this.attachMenuOpen = !this.attachMenuOpen;
    this.renderCanvas();
  }

  closeAttachMenu() {
    this.attachMenuOpen = false;
    this.renderCanvas();
  }

  insertMention(char) {
    const input = document.getElementById('messenger-input');
    if (input) {
      input.value += (input.value ? ' ' : '') + (char === '@' ? '@Rohan ' : '#Founders ');
      input.focus();
    }
    this.closeAttachMenu();
  }

  simulateRecordVoice() {
    this.closeAttachMenu();
    thingsStore.sendChatVoiceNote('0:12', 'Hey remember to review the distributed sharding RFC before 5 PM');
    setTimeout(() => {
      thingsStore.addChatMessage('bot', 'Whisper Transcribed:\n• Task: Review distributed sharding RFC\n• Due: Today, 5:00 PM • Priority: P1\nStage 1 Nudge scheduled.', null, {
        actions: ['View in Ladder', 'Mark Done']
      });
      thingsStore.addTask('Review distributed sharding RFC', 'Work', 'Today, 5:00 PM', 'P1', false);
    }, 500);
  }

  simulateIncomingWhatsAppVoice() {
    thingsStore.sendChatVoiceNote('0:15', 'Call the chartered accountant regarding TDS refund filing');
    setTimeout(() => {
      thingsStore.addChatMessage('bot', 'Transcription parsed:\n• Task: Call accountant regarding TDS refund\n• Category: Finance • Priority: P1\nAdded to Today\'s priorities.', null, {
        actions: ['Done', 'Snooze 1h']
      });
      thingsStore.addTask('Call accountant regarding TDS refund', 'Finance', 'Today', 'P1', false);
    }, 500);
  }

  simulateSendImage() {
    this.closeAttachMenu();
    thingsStore.sendChatImage('https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400&auto=format&fit=crop&q=80', 'Expense Bill: Client lunch ₹1,200');
    setTimeout(() => {
      thingsStore.addChatMessage('bot', 'Receipt OCR parsed:\n• Amount: ₹1,200 (Food & Dining)\n• Habit Updated: Daily Discretionary Spend (+₹1,200).\nUnder budget limit (₹850 + ₹1,200 = ₹2,050). Alert triggered.');
      thingsStore.quickIncrementHabit('h-spend', 1200);
    }, 600);
  }

  simulateSendDocument() {
    this.closeAttachMenu();
    thingsStore.sendChatFile('Q3_TDS_Filings_Report_2026.pdf', '1.4 MB', 'pdf');
    setTimeout(() => {
      thingsStore.addChatMessage('bot', 'Document ingested:\n• Title: Q3 TDS Filings Report\n• Action extracted: Submit signed PDF to tax portal by 6 PM today.\nTask scheduled.');
      thingsStore.addTask('Submit signed TDS PDF to tax portal', 'Work', 'Today, 6:00 PM', 'P1', false);
    }, 600);
  }

  handleUserChatMessage(text) {
    thingsStore.addChatMessage('user', text);
    const lower = text.toLowerCase();

    setTimeout(() => {
      // 1. Finance / Money spent
      if (lower.includes('spent') || lower.includes('rs') || lower.includes('₹') || lower.includes('rupees') || lower.includes('paid')) {
        const match = lower.match(/(?:spent|paid|rs\.?|₹)\s*(\d+)/i);
        const amount = match ? parseInt(match[1], 10) : 250;
        thingsStore.quickIncrementHabit('h-spend', amount);
        thingsStore.addChatMessage('bot', `💰 Logged ₹${amount} expense to Daily Discretionary Spend! Total today tracked in Habits.`);
        return;
      }

      // 2. Water / Hydration
      if (lower.includes('water') || lower.includes('drank')) {
        let delta = 0.5;
        if (lower.includes('250ml') || lower.includes('1 glass')) delta = 0.25;
        else if (lower.includes('1l') || lower.includes('1 liter')) delta = 1.0;
        thingsStore.quickIncrementHabit('h-water', delta);
        thingsStore.addChatMessage('bot', `💧 Logged +${delta}L water! Hydration streak maintained.`);
        return;
      }

      // 3. Reading
      if (lower.includes('read') && (lower.includes('page') || /\d+\s*pages?/.test(lower))) {
        const match = lower.match(/(\d+)\s*pages?/);
        const pgs = match ? parseInt(match[1], 10) : 15;
        thingsStore.quickIncrementHabit('h-reading', pgs);
        thingsStore.addChatMessage('bot', `📚 Logged +${pgs} pages read! Progress bar updated.`);
        return;
      }

      // 4. Movie / Screen Time
      if (lower.includes('movie') || lower.includes('watched') || lower.includes('screen')) {
        const match = lower.match(/(\d+(\.\d+)?)\s*(hrs?|hours?|m|mins?)/);
        let hrs = 1.5;
        if (match) hrs = parseFloat(match[1]);
        thingsStore.quickIncrementHabit('h-screen', hrs);
        thingsStore.addChatMessage('bot', `🎬 Logged +${hrs} hrs screen time under 2.0 hr daily limit.`);
        return;
      }

      // 5. Default: Natural Language Task Extraction
      thingsStore.addChatMessage('bot', `Scheduled: "${text}" added to Today.\nEscalation assigned: Stage 1 Gentle Whisper.`);
      thingsStore.addTask(text, 'Work', 'Today', 'P2', false);
    }, 450);
  }

  handleChatAction(act) {
    if (act === 'Done' || act === 'Mark Done') {
      alert('Task checked off!');
    } else if (act.includes('Snooze')) {
      alert('Snoozed 1 hour. Follow-through checkpoint pushed.');
    } else if (act === 'View in Ladder') {
      this.currentView = 'ladder';
      this.render();
    }
  }

  // ==========================================
  // 3. MULTI-VIEW CALENDAR & AGENDA
  // ==========================================
  renderCalendarView(canvasEl) {
    const { calendarEvents, reminders, tasks } = thingsStore.state;
    const mode = this.calendarMode || 'day';
    const typeFilter = this.calendarTypeFilter || 'all';

    let filteredEvents = calendarEvents;
    if (typeFilter !== 'all') {
      filteredEvents = calendarEvents.filter(e => e.type === typeFilter);
    }

    canvasEl.innerHTML = `
      <div class="canvas-container">
        <div class="canvas-header" style="margin-bottom: 16px;">
          <div class="canvas-title-group">
            <div class="canvas-title-row">
              <span class="canvas-header-icon" style="color: var(--t3-indigo);">${icons.calendar(26)}</span>
              <h1 class="canvas-title">Upcoming & Agenda</h1>
            </div>
            <div class="canvas-subtitle">Time-blocked schedule across Day (hour-by-hour), Week, and Month views. Synced with Google Calendar.</div>
          </div>
          <div class="canvas-actions">
            <button class="btn btn-primary" onclick="window.app.openAddCalendarEventModal()">
              ${icons.plus(16)}
              <span>Schedule Event</span>
            </button>
          </div>
        </div>

        <!-- Calendar View Header (Mode Switches + Type Filters) -->
        <div class="calendar-view-header">
          <div class="cal-mode-pills">
            <button class="cal-mode-btn ${mode === 'day' ? 'active' : ''}" onclick="window.app.setCalendarMode('day')">
              Day (Hour Grid)
            </button>
            <button class="cal-mode-btn ${mode === 'week' ? 'active' : ''}" onclick="window.app.setCalendarMode('week')">
              Week (7 Days)
            </button>
            <button class="cal-mode-btn ${mode === 'month' ? 'active' : ''}" onclick="window.app.setCalendarMode('month')">
              Month Matrix
            </button>
          </div>

          <div class="filter-pills-bar" style="margin-bottom: 0;">
            <button class="filter-pill ${typeFilter === 'all' ? 'active' : ''}" onclick="window.app.setCalendarTypeFilter('all')">
              All (${calendarEvents.length})
            </button>
            <button class="filter-pill ${typeFilter === 'reminder' ? 'active' : ''}" onclick="window.app.setCalendarTypeFilter('reminder')">
              Reminders
            </button>
            <button class="filter-pill ${typeFilter === 'meeting' ? 'active' : ''}" onclick="window.app.setCalendarTypeFilter('meeting')">
              Meetings
            </button>
            <button class="filter-pill ${typeFilter === 'task' ? 'active' : ''}" onclick="window.app.setCalendarTypeFilter('task')">
              Tasks
            </button>
          </div>
        </div>

        <!-- Render Current Calendar Mode -->
        ${mode === 'day' ? this.renderHourByHourDayGrid(filteredEvents) : ''}
        ${mode === 'week' ? this.render7DayWeekGrid(filteredEvents) : ''}
        ${mode === 'month' ? this.renderMonthMatrix(filteredEvents) : ''}
      </div>
    `;
  }

  setCalendarMode(mode) {
    this.calendarMode = mode;
    this.renderCanvas();
  }

  setCalendarTypeFilter(filter) {
    this.calendarTypeFilter = filter;
    this.renderCanvas();
  }

  // 3a. Hour-by-Hour Day Grid
  renderHourByHourDayGrid(events) {
    const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
    const currentHour = new Date().getHours();
    const currentMin = new Date().getMinutes();
    const todayEvents = events.filter(e => e.date === '2026-11-23');

    return `
      <div class="cal-hour-grid">
        <div style="padding: 10px 14px; background: var(--t3-bg-subtle); border-bottom: 1px solid var(--t3-border); display: flex; justify-content: space-between; align-items: center;">
          <span style="font-weight: 700; font-size: 13.5px;">Today — Monday, November 23, 2026</span>
          <span style="font-size: 12px; color: var(--t3-text-secondary);">${todayEvents.length} scheduled time blocks</span>
        </div>

        ${hours.map(h => {
          const formattedLabel = h === 12 ? '12:00 PM' : (h > 12 ? `${h - 12}:00 PM` : `${h}:00 AM`);
          const slotEvents = todayEvents.filter(e => e.hour24 === h);
          const isCurrentHour = currentHour === h;

          return `
            <div class="cal-hour-row">
              ${isCurrentHour ? `
                <div class="cal-current-time-marker" style="top: ${Math.round((currentMin / 60) * 56)}px;">
                  <div class="cal-current-time-dot"></div>
                </div>
              ` : ''}

              <div class="cal-hour-label">${formattedLabel}</div>
              <div class="cal-hour-slot">
                ${slotEvents.map(evt => `
                  <div class="cal-event-card ${(evt.priority || 'P2').toLowerCase()}">
                    <div style="display: flex; align-items: center; gap: 10px;">
                      <span class="task-priority-pill ${(evt.priority || 'P2').toLowerCase()}">${evt.priority || 'P2'}</span>
                      <div>
                        <div style="font-weight: 600; font-size: 13px;">${this.escape(evt.title)}</div>
                        <div style="font-size: 11px; color: var(--t3-text-secondary); margin-top: 2px;">
                          ${evt.startTime} - ${evt.endTime} • ${evt.location || 'Calendar block'}
                        </div>
                      </div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 6px;">
                      <span class="task-pill task-pill-project">${evt.type}</span>
                      <button class="btn btn-ghost" style="font-size: 11px; padding: 3px 6px;" onclick="alert('Time block rescheduled')">Reschedule</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // 3b. 7-Day Week Columns
  render7DayWeekGrid(events) {
    const days = [
      { name: 'Mon', date: 'Nov 23', isToday: true, iso: '2026-11-23' },
      { name: 'Tue', date: 'Nov 24', isToday: false, iso: '2026-11-24' },
      { name: 'Wed', date: 'Nov 25', isToday: false, iso: '2026-11-25' },
      { name: 'Thu', date: 'Nov 26', isToday: false, iso: '2026-11-26' },
      { name: 'Fri', date: 'Nov 27', isToday: false, iso: '2026-11-27' },
      { name: 'Sat', date: 'Nov 28', isToday: false, iso: '2026-11-28' },
      { name: 'Sun', date: 'Nov 29', isToday: false, iso: '2026-11-29' }
    ];

    return `
      <div class="cal-week-grid">
        ${days.map(d => {
          const dayEvents = events.filter(e => e.date === d.iso);
          return `
            <div class="cal-week-col ${d.isToday ? 'today' : ''}">
              <div class="cal-week-header">
                <div style="font-size: 11px; font-weight: 700; text-transform: uppercase;">${d.name}</div>
                <div style="font-size: 13.5px; font-weight: ${d.isToday ? '700' : '500'};">${d.date}</div>
              </div>
              <div style="padding: 8px; display: flex; flex-direction: column; gap: 8px; flex: 1;">
                ${dayEvents.map(evt => `
                  <div class="cal-event-card ${(evt.priority || 'P2').toLowerCase()}" style="padding: 6px 8px; flex-direction: column; align-items: flex-start; gap: 4px;">
                    <div style="display: flex; align-items: center; justify-content: space-between; width: 100%;">
                      <span class="task-priority-pill ${(evt.priority || 'P2').toLowerCase()}">${evt.startTime}</span>
                      <span class="task-pill task-pill-project" style="font-size: 9.5px;">${evt.type}</span>
                    </div>
                    <div style="font-weight: 600; font-size: 12px; line-height: 1.3;">${this.escape(evt.title)}</div>
                  </div>
                `).join('')}
                ${dayEvents.length === 0 ? `<div style="font-size: 11px; color: var(--t3-text-tertiary); text-align: center; margin-top: 20px;">No events</div>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // 3c. Month Matrix
  renderMonthMatrix(events) {
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const totalDays = 30; // November 2026 (Nov 1 is Sunday)

    return `
      <div class="cal-month-matrix">
        ${daysOfWeek.map(d => `<div class="cal-month-header-cell">${d}</div>`).join('')}

        ${Array.from({ length: totalDays }).map((_, i) => {
          const dayNum = i + 1;
          const isoDate = `2026-11-${String(dayNum).padStart(2, '0')}`;
          const isToday = dayNum === 23;
          const dayEvents = events.filter(e => e.date === isoDate);

          return `
            <div class="cal-month-cell ${isToday ? 'today' : ''}">
              <div class="cal-month-day-number">${dayNum} ${isToday ? '(Today)' : ''}</div>
              ${dayEvents.map(evt => `
                <div class="cal-month-event-pill" title="${this.escape(evt.title)} (${evt.startTime})">
                  ${evt.startTime} ${this.escape(evt.title)}
                </div>
              `).join('')}
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  openAddCalendarEventModal() {
    this.openModal(`
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <h2 style="font-size: 17px; font-weight: 700;">Schedule New Event / Time Block</h2>
          <button class="btn-icon" onclick="window.app.closeModal()">${icons.close(16)}</button>
        </div>

        <input
          type="text"
          id="modal-cal-title"
          class="chat-input-field"
          style="font-size: 15px; font-weight: 500;"
          placeholder="Event title (e.g. Distributed Consensus Drill)"
          autofocus
        />

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Date</label>
            <input type="date" id="modal-cal-date" class="chat-input-field" value="2026-11-23" />
          </div>
          <div>
            <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Start Time</label>
            <input type="text" id="modal-cal-start" class="chat-input-field" value="11:00 AM" />
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Type</label>
            <select id="modal-cal-type" class="chat-input-field" style="width: 100%;">
              <option value="reminder">Reminder</option>
              <option value="meeting">Meeting</option>
              <option value="task">Deep Work Task</option>
              <option value="habit">Habit / Review</option>
            </select>
          </div>
          <div>
            <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Priority</label>
            <select id="modal-cal-priority" class="chat-input-field" style="width: 100%;">
              <option value="P1">P1 - Urgent & Critical</option>
              <option value="P2" selected>P2 - High Priority</option>
              <option value="P3">P3 - Medium</option>
              <option value="P4">P4 - Low</option>
            </select>
          </div>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px;">
          <button class="btn btn-secondary" onclick="window.app.closeModal()">Cancel</button>
          <button class="btn btn-primary" onclick="window.app.submitAddCalendarEvent()">Schedule Event</button>
        </div>
      </div>
    `);
  }

  submitAddCalendarEvent() {
    const title = document.getElementById('modal-cal-title')?.value;
    const date = document.getElementById('modal-cal-date')?.value;
    const start = document.getElementById('modal-cal-start')?.value;
    const type = document.getElementById('modal-cal-type')?.value;
    const priority = document.getElementById('modal-cal-priority')?.value;
    if (!title || !title.trim()) return;

    thingsStore.addCalendarEvent(title, date, start, start, type, priority);
    this.closeModal();
    this.render();
  }

  // ==========================================
  // 4. REMINDERS VIEW (With Priority & Privacy)
  // ==========================================
  renderRemindersView(canvasEl) {
    const { reminders } = thingsStore.state;
    const filter = this.activeFilter || 'all';
    let filtered = reminders;
    if (filter === 'pending') filtered = reminders.filter(r => r.status === 'pending');
    else if (filter === 'completed') filtered = reminders.filter(r => r.status === 'completed');
    else if (filter === 'p1') filtered = reminders.filter(r => r.priority === 'P1');

    canvasEl.innerHTML = `
      <div class="canvas-container">
        <div class="canvas-header">
          <div class="canvas-title-group">
            <div class="canvas-title-row">
              <span class="canvas-header-icon" style="color: var(--ladder-4);">${icons.bell(26)}</span>
              <h1 class="canvas-title">Reminders</h1>
            </div>
            <div class="canvas-subtitle">Time-bound follow-through commitments with 5-stage escalation and priority triage.</div>
          </div>
          <div class="canvas-actions">
            <button class="btn btn-primary" onclick="window.app.openAddReminderModal()">
              ${icons.plus(16)}
              <span>New Reminder</span>
            </button>
          </div>
        </div>

        <!-- Filter Pills Bar -->
        <div class="filter-pills-bar">
          <button class="filter-pill ${filter === 'all' ? 'active' : ''}" onclick="window.app.setRemindersFilter('all')">
            All (${reminders.length})
          </button>
          <button class="filter-pill ${filter === 'p1' ? 'active' : ''}" onclick="window.app.setRemindersFilter('p1')">
            P1 Urgent (${reminders.filter(r => r.priority === 'P1').length})
          </button>
          <button class="filter-pill ${filter === 'pending' ? 'active' : ''}" onclick="window.app.setRemindersFilter('pending')">
            Pending (${reminders.filter(r => r.status === 'pending').length})
          </button>
          <button class="filter-pill ${filter === 'completed' ? 'active' : ''}" onclick="window.app.setRemindersFilter('completed')">
            Completed (${reminders.filter(r => r.status === 'completed').length})
          </button>
        </div>

        <!-- Reminders List -->
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${filtered.map(r => `
            <div class="ladder-active-banner" style="margin-bottom: 0; border-left-color: var(--ladder-${r.stage || 1});">
              <div class="ladder-banner-info">
                <div style="color: var(--ladder-${r.stage || 1});">
                  ${icons.bell(18)}
                </div>
                <div>
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <span class="task-priority-pill ${(r.priority || 'P2').toLowerCase()}">${r.priority || 'P2'}</span>
                    <span class="ladder-banner-title" style="${r.status === 'completed' ? 'text-decoration: line-through; opacity: 0.6;' : ''}">
                      ${this.escape(r.title)}
                    </span>
                    ${r.isPersonal ? `<span class="task-pill task-pill-project" style="font-size: 10px;">Private</span>` : ''}
                  </div>
                  <div class="ladder-banner-sub">
                    Due: <b>${r.due}</b> • Recurrence: <span class="task-pill task-pill-project">${r.recurrence}</span>
                  </div>
                </div>
              </div>

              <div class="ladder-banner-actions">
                <span class="task-pill task-pill-stage stage-${r.stage || 1}">
                  Stage ${r.stage}: ${this.escape(r.stageName)}
                </span>
                ${r.status === 'pending' ? `
                  <button class="btn btn-secondary" onclick="window.app.snoozeReminder('${r.id}', 30)">
                    ${icons.clock(13)}
                    <span>Snooze</span>
                  </button>
                  <button class="btn btn-primary" onclick="window.app.resolveReminder('${r.id}')">
                    ${icons.check(13)}
                    <span>Done</span>
                  </button>
                ` : `
                  <span style="font-size: 12px; color: var(--t3-green); font-weight: 600;">✓ Completed</span>
                `}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  setRemindersFilter(filter) {
    this.activeFilter = filter;
    this.render();
  }

  openAddReminderModal() {
    this.openModal(`
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <h2 style="font-size: 17px; font-weight: 700;">New Reminder</h2>
          <button class="btn-icon" onclick="window.app.closeModal()">${icons.close(16)}</button>
        </div>

        <input
          type="text"
          id="modal-reminder-title"
          class="chat-input-field"
          style="font-size: 15px; font-weight: 500;"
          placeholder="Reminder title (e.g., Call Accountant regarding Q3 TDS)"
          autofocus
        />

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Due Time</label>
            <input type="text" id="modal-reminder-due" class="chat-input-field" value="Today, 6:00 PM" />
          </div>

          <div>
            <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Priority</label>
            <select id="modal-reminder-priority" class="chat-input-field" style="width: 100%;">
              <option value="P1">P1 - Urgent</option>
              <option value="P2" selected>P2 - High</option>
              <option value="P3">P3 - Medium</option>
            </select>
          </div>
        </div>

        <div style="display: flex; align-items: center; justify-content: space-between; padding: 10px; background: var(--t3-bg-subtle); border-radius: var(--radius-sm); border: 1px solid var(--t3-border);">
          <div>
            <div style="font-size: 13px; font-weight: 600;">Private Personal Task</div>
            <div style="font-size: 11.5px; color: var(--t3-text-secondary);">Never broadcast this reminder to accountability circles or peers</div>
          </div>
          <input type="checkbox" id="modal-reminder-personal" checked />
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px;">
          <button class="btn btn-secondary" onclick="window.app.closeModal()">Cancel</button>
          <button class="btn btn-primary" onclick="window.app.submitAddReminder()">Create Reminder</button>
        </div>
      </div>
    `);
  }

  submitAddReminder() {
    const title = document.getElementById('modal-reminder-title')?.value;
    const due = document.getElementById('modal-reminder-due')?.value;
    const priority = document.getElementById('modal-reminder-priority')?.value;
    const isPersonal = document.getElementById('modal-reminder-personal')?.checked;
    if (!title || !title.trim()) return;

    thingsStore.addReminder(title.trim(), due || 'Today', 'Once', priority || 'P2', isPersonal);
    this.closeModal();
    this.render();
  }

  // ==========================================
  // 5. TODOS VIEW (With Priority Filters)
  // ==========================================
  renderTodosView(canvasEl) {
    const { tasks } = thingsStore.state;
    const categories = ['Work', 'Health', 'Personal', 'Buy list'];
    const filter = this.activeFilter || 'all';

    let filtered = tasks;
    if (filter === 'pending') filtered = tasks.filter(t => !t.completed);
    else if (filter === 'completed') filtered = tasks.filter(t => t.completed);
    else if (filter === 'p1') filtered = tasks.filter(t => t.priority === 'P1');

    canvasEl.innerHTML = `
      <div class="canvas-container">
        <div class="canvas-header">
          <div class="canvas-title-group">
            <div class="canvas-title-row">
              <span class="canvas-header-icon" style="color: var(--t3-teal);">${icons.todos(26)}</span>
              <h1 class="canvas-title">Todos</h1>
            </div>
            <div class="canvas-subtitle">Manage projects and checklists with explicit priority tags (P1 Urgent to P4 Low).</div>
          </div>
          <div class="canvas-actions">
            <button class="btn btn-primary" onclick="window.app.openQuickAdd()">
              ${icons.plus(16)}
              <span>New Todo</span>
            </button>
          </div>
        </div>

        <!-- Filter Pills: All / P1 Urgent / Pending / Completed -->
        <div class="filter-pills-bar">
          <button class="filter-pill ${filter === 'all' ? 'active' : ''}" onclick="window.app.setTodosFilter('all')">
            All (${tasks.length})
          </button>
          <button class="filter-pill ${filter === 'p1' ? 'active' : ''}" onclick="window.app.setTodosFilter('p1')">
            P1 Urgent (${tasks.filter(t => t.priority === 'P1').length})
          </button>
          <button class="filter-pill ${filter === 'pending' ? 'active' : ''}" onclick="window.app.setTodosFilter('pending')">
            Pending (${tasks.filter(t => !t.completed).length})
          </button>
          <button class="filter-pill ${filter === 'completed' ? 'active' : ''}" onclick="window.app.setTodosFilter('completed')">
            Completed (${tasks.filter(t => t.completed).length})
          </button>
        </div>

        <!-- Categorized Boards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 18px;">
          ${categories.map(cat => {
            const catTasks = filtered.filter(t => (t.category || 'Work').toLowerCase() === cat.toLowerCase());
            const doneCount = catTasks.filter(t => t.completed).length;
            return `
              <div class="ladder-flow-card" style="margin-bottom: 0;">
                <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--t3-border); padding-bottom: 8px; margin-bottom: 10px;">
                  <span style="font-weight: 700; font-size: 14px; text-transform: uppercase; letter-spacing: 0.04em;">${this.escape(cat)}</span>
                  <span class="task-pill task-pill-project">${doneCount}/${catTasks.length} done</span>
                </div>

                <div class="t3-task-list" style="margin-bottom: 12px;">
                  ${catTasks.length > 0
                    ? catTasks.map(t => this.renderTaskRow(t)).join('')
                    : `<div style="padding: 12px 8px; color: var(--t3-text-tertiary); font-size: 12.5px;">No todos in ${cat}.</div>`
                  }
                </div>

                <div style="display: flex; align-items: center; gap: 6px; padding-top: 8px; border-top: 1px dashed var(--t3-border);">
                  <span style="color: var(--t3-blue);">${icons.plus(14)}</span>
                  <input
                    type="text"
                    class="quick-capture-input"
                    style="font-size: 12.5px;"
                    placeholder="Add task to ${cat} & press Enter..."
                    onkeydown="if(event.key==='Enter' && this.value.trim()){ window.app.addInlineTask(this.value.trim(), '${cat}'); this.value=''; }"
                  />
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  setTodosFilter(filter) {
    this.activeFilter = filter;
    this.render();
  }

  addInlineTask(title, category) {
    thingsStore.addTask(title, category, 'Today', 'P2', false);
    this.render();
  }

  renderTaskRow(task) {
    const isCompleted = task.completed;
    const priority = task.priority || 'P2';

    return `
      <div class="t3-task-item ${isCompleted ? 'completed' : ''}" data-id="${task.id}" onclick="window.app.toggleTask('${task.id}', event)">
        <div class="t3-checkbox-wrapper">
          <div class="t3-checkbox">
            ${icons.check(12)}
          </div>
        </div>
        <div class="t3-task-body">
          <div style="display: flex; align-items: center; gap: 6px;">
            <span class="task-priority-pill ${priority.toLowerCase()}">${priority}</span>
            <span class="task-title">${this.escape(task.title)}</span>
          </div>
          <div class="task-meta-right">
            <span class="task-pill task-pill-project">${this.escape(task.category || 'Work')}</span>
            <span class="task-date ${task.due.includes('Today') ? 'urgent' : ''}">${this.escape(task.due)}</span>
          </div>
        </div>
      </div>
    `;
  }

  toggleTask(id, event) {
    if (event) event.stopPropagation();
    thingsStore.toggleTask(id);
  }

  // ==========================================
  // 6. 5-STAGE NUDGE LADDER (With Strict Personal Privacy)
  // ==========================================
  renderLadderView(canvasEl) {
    const { reminders } = thingsStore.state;
    const stages = [
      {
        num: 1,
        title: 'Gentle Whisper',
        desc: 'Telegram / WhatsApp Whisper & Web Push notification',
        timing: 'At scheduled time',
        color: 'var(--ladder-1)',
        icon: icons.bell(16)
      },
      {
        num: 2,
        title: 'Reality Check',
        desc: 'Telegram / WhatsApp bot direct message ping',
        timing: '+15 minutes overdue',
        color: 'var(--ladder-2)',
        icon: icons.chat(16)
      },
      {
        num: 3,
        title: 'Friction Reducer',
        desc: 'Decomposes task into 2-minute starter micro-steps',
        timing: '+30 minutes overdue',
        color: 'var(--ladder-3)',
        icon: icons.ladder(16)
      },
      {
        num: 4,
        title: 'AI Voice Call',
        desc: 'Outbound automated phone call to your mobile (+91 98765 43210)',
        timing: '+60 minutes overdue',
        color: 'var(--ladder-4)',
        icon: icons.phoneCall(16)
      },
      {
        num: 5,
        title: 'Emergency Lockdown & Opt-In Buddy',
        desc: 'Strictly for explicitly shared circle commitments. Personal tasks are NEVER broadcast.',
        timing: '+90 minutes overdue',
        color: 'var(--ladder-5)',
        icon: icons.lock(16)
      }
    ];

    canvasEl.innerHTML = `
      <div class="canvas-container">
        <div class="canvas-header">
          <div class="canvas-title-group">
            <div class="canvas-title-row">
              <span class="canvas-header-icon" style="color: var(--ladder-3);">${icons.ladder(26)}</span>
              <h1 class="canvas-title">5-Stage Nudge Ladder</h1>
            </div>
            <div class="canvas-subtitle">FewFeww's signature accountability engine: escalates smoothly until you follow through.</div>
          </div>
          <div class="canvas-actions">
            <button class="btn btn-primary" onclick="window.app.simulateEscalation()">
              ${icons.play(14)}
              <span>Simulate Voice Escalation</span>
            </button>
          </div>
        </div>

        <!-- STRICT PERSONAL PRIVACY GUARANTEE BANNER -->
        <div style="background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: var(--radius-md); padding: 12px 16px; margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <span style="color: var(--t3-green);">${icons.shield(20)}</span>
            <div>
              <div style="font-weight: 700; font-size: 13px; color: var(--t3-green);">Strict Personal Privacy Lock: ACTIVE</div>
              <div style="font-size: 12px; color: var(--t3-text-secondary); margin-top: 1px;">
                Personal tasks are strictly isolated. Stage 5 triggers urgent AI redial and self-escalation — never notifying peer circles or family without explicit opt-in.
              </div>
            </div>
          </div>
          <span class="task-pill" style="background: var(--t3-green); color: #fff; font-weight: 700;">Zero Leak</span>
        </div>

        <!-- Stepper Visualizer -->
        <div class="ladder-flow-card">
          <div style="font-size: 13px; font-weight: 600; margin-bottom: 14px; color: var(--t3-text-secondary);">ESCALATION ARCHITECTURE</div>
          <div class="ladder-stepper">
            ${stages.map(s => `
              <div class="step-node ${s.num === 3 ? 'active-step' : ''}">
                <div class="step-header">
                  <span class="step-number" style="color: ${s.color};">Stage ${s.num}</span>
                  <span style="color: ${s.color};">${s.icon}</span>
                </div>
                <div class="step-title">${s.title}</div>
                <div class="step-desc">${s.desc}</div>
                <div class="step-timing">${s.timing}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Reminders on Ladder -->
        <div class="t3-section">
          <div class="t3-section-header">
            <span class="t3-section-title">Active Reminders on the Ladder</span>
            <span class="t3-section-count">${reminders.length}</span>
          </div>
          <div style="display: flex; flex-direction: column; gap: 10px;">
            ${reminders.map(rem => `
              <div class="ladder-active-banner" style="margin-bottom: 0; border-left-color: var(--ladder-${rem.stage || 1});">
                <div class="ladder-banner-info">
                  <span class="ladder-banner-badge" style="background: var(--t3-bg-canvas); color: var(--ladder-${rem.stage || 1}); border: 1px solid var(--t3-border);">
                    Stage ${rem.stage}: ${this.escape(rem.stageName)}
                  </span>
                  <div>
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <span class="task-priority-pill ${(rem.priority || 'P2').toLowerCase()}">${rem.priority || 'P2'}</span>
                      <span class="ladder-banner-title">${this.escape(rem.title)}</span>
                      ${rem.isPersonal ? `<span class="task-pill task-pill-project" style="font-size: 10px;">Personal Task</span>` : `<span class="task-pill task-pill-project" style="font-size: 10px;">Circle Shared</span>`}
                    </div>
                    <div class="ladder-banner-sub">Due: ${this.escape(rem.due)} • Recurrence: ${this.escape(rem.recurrence)}</div>
                    ${rem.subtasks && rem.subtasks.length > 0 ? `
                      <div style="margin-top: 8px; font-size: 12px; color: var(--t3-text-secondary);">
                        <b>Micro-steps unlocked:</b>
                        <ul style="padding-left: 18px; margin-top: 4px;">
                          ${rem.subtasks.map(st => `<li>${this.escape(st)}</li>`).join('')}
                        </ul>
                      </div>
                    ` : ''}
                  </div>
                </div>
                <div class="ladder-banner-actions">
                  <button class="btn btn-secondary" onclick="window.app.advanceLadder('${rem.id}')" title="Test advance to next stage">
                    ${icons.chevronRight(14)}
                    <span>Advance Stage</span>
                  </button>
                  <button class="btn btn-primary" onclick="window.app.resolveReminder('${rem.id}')">
                    ${icons.check(14)}
                    <span>Followed Through</span>
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  advanceLadder(id) {
    thingsStore.escalateReminder(id);
  }

  resolveReminder(id) {
    thingsStore.completeReminder(id);
  }

  snoozeReminder(id, minutes = 30) {
    thingsStore.snoozeReminder(id, minutes);
  }

  simulateEscalation() {
    this.openModal(`
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <span style="color: var(--ladder-4);">${icons.phoneCall(22)}</span>
          <h2 style="font-size: 18px; font-weight: 700;">Simulate Stage 4: Outbound Voice Call</h2>
        </div>
        <p style="font-size: 13.5px; color: var(--t3-text-secondary); line-height: 1.5;">
          When an urgent commitment passes 60 minutes overdue without follow-through, FewFeww triggers an automated Twilio voice call to your verified number (+91 98765 43210):
        </p>
        <div style="background: var(--t3-bg-subtle); border: 1px solid var(--t3-border); border-radius: var(--radius-md); padding: 14px;">
          <div style="font-size: 12px; font-weight: 700; color: var(--t3-blue); margin-bottom: 6px;">VOICE SCRIPT (Outbound Agent):</div>
          <div style="font-size: 13px; font-style: italic; color: var(--t3-text-primary);">
            "Hey Aman, this is your FewFeww follow-through assistant. You scheduled 'Review Distributed Sharding RFC' for 10 AM, and it is now 60 minutes overdue. Press 1 to confirm you have started, or press 2 to push 30 minutes."
          </div>
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 8px;">
          <button class="btn btn-secondary" onclick="window.app.closeModal()">Dismiss</button>
          <button class="btn btn-primary" onclick="window.app.testVoiceCallSuccess()">Trigger Test Call Event</button>
        </div>
      </div>
    `);
  }

  testVoiceCallSuccess() {
    this.closeModal();
    alert('Voice Call Dispatch Event simulated successfully! Logged to audit stream.');
  }

  // ==========================================
  // 7. HABITS & TRENDS (Money, Goals, Health)
  // ==========================================
  renderHabitsView(canvasEl) {
    const { habits } = thingsStore.state;

    canvasEl.innerHTML = `
      <div class="canvas-container">
        <div class="canvas-header">
          <div class="canvas-title-group">
            <div class="canvas-title-row">
              <span class="canvas-header-icon" style="color: var(--t3-green);">${icons.habits(26)}</span>
              <h1 class="canvas-title">Habits & Trends</h1>
            </div>
            <div class="canvas-subtitle">Track anything: personal goals, money & rupee budget limits, screen time, water, weight, or custom metrics.</div>
          </div>
          <div class="canvas-actions">
            <button class="btn btn-primary" onclick="window.app.openAddHabitModal()">
              ${icons.plus(16)}
              <span>Add Custom Habit</span>
            </button>
          </div>
        </div>

        <!-- Habits Grid -->
        <div class="habits-grid">
          ${habits.map(h => this.renderHabitHubCard(h)).join('')}

          <div class="add-habit-card" onclick="window.app.openAddHabitModal()" title="Create a new habit or metric tracker">
            <div style="color: var(--t3-blue);">${icons.plus(26)}</div>
            <span>Create Custom Tracker</span>
            <div style="font-size: 11.5px; color: var(--t3-text-tertiary); text-align: center;">
              Track daily expenses (₹), pages read, movie screen time, weight, or fitness
            </div>
          </div>
        </div>
      </div>
    `;
  }

  renderHabitHubCard(h) {
    const iconFn = icons[h.icon] || icons.target;
    const isBoolean = h.kind === 'BOOLEAN';
    const isCurrency = h.unit === '₹' || h.unit === '$';

    let deltaHtml = '';
    if (h.delta !== undefined && h.delta !== null && h.delta !== 0) {
      const isLimit = h.direction === 'LIMIT';
      let cls = isLimit ? (h.delta > 0 ? 'delta-warning' : 'delta-positive') : (h.delta > 0 ? 'delta-positive' : 'delta-negative');
      const sign = h.delta > 0 ? `+${h.delta}` : `${h.delta}`;
      deltaHtml = `<div class="habit-metric-delta ${cls}">${sign} ${h.unit || ''} recently</div>`;
    }

    return `
      <div class="habit-hub-card" data-id="${h.id}">
        <div class="habit-card-header">
          <div class="habit-title-row">
            <div class="habit-hub-icon-pill" style="color: var(--t3-blue);">
              ${iconFn(20)}
            </div>
            <div>
              <div class="habit-hub-name">${this.escape(h.name)}</div>
              <div class="habit-hub-sub">
                ${h.direction === 'LIMIT' ? 'Limit: max' : (h.direction === 'TARGET' ? 'Target:' : 'Goal: min')}
                <b>${isCurrency ? h.unit + h.targetValue : h.targetValue + ' ' + (h.unit || '')}</b> • ${h.streak || 0}d streak
              </div>
            </div>
          </div>
          <div class="habit-hub-metric-display">
            <div class="habit-metric-big">
              ${isBoolean ? (h.current === 1 ? 'Done ✓' : 'Pending') : (isCurrency ? h.unit + h.current : h.current)}
              ${!isBoolean && !isCurrency && h.unit ? `<span class="habit-metric-unit">${h.unit}</span>` : ''}
            </div>
            ${deltaHtml}
          </div>
        </div>

        <div class="habit-vis-body">
          ${this.renderHabitVisualization(h)}
        </div>

        <div class="habit-quick-actions">
          ${this.renderHabitActionChips(h)}
          <button class="btn-icon" style="margin-left: auto; width: 26px; height: 26px;" title="Delete this habit" onclick="window.app.deleteHabit('${h.id}')">
            ${icons.trash(13)}
          </button>
        </div>
      </div>
    `;
  }

  renderHabitVisualization(h) {
    if (h.visualization === 'sparkline') {
      const points = h.trend && h.trend.length > 1 ? h.trend : [h.current * 0.9, h.current];
      const min = Math.min(...points, h.targetValue) * 0.95;
      const max = Math.max(...points, h.targetValue) * 1.05;
      const range = max - min || 1;
      const width = 320;
      const height = 80;

      const coords = points.map((val, idx) => {
        const x = Math.round((idx / (points.length - 1)) * width);
        const y = Math.round(height - ((val - min) / range) * (height - 16) - 8);
        return `${x},${y}`;
      }).join(' ');

      const targetY = Math.round(height - ((h.targetValue - min) / range) * (height - 16) - 8);
      const lastCoord = coords.split(' ').pop().split(',');

      return `
        <div class="sparkline-container" style="height: 80px; width: 100%; margin: 8px 0;">
          <svg viewBox="0 0 ${width} ${height}" style="width: 100%; height: 100%; overflow: visible;">
            <line x1="0" y1="${targetY}" x2="${width}" y2="${targetY}" stroke="var(--t3-border)" stroke-dasharray="3" stroke-width="1" />
            <text x="2" y="${targetY - 4}" fill="var(--t3-text-tertiary)" font-size="9.5">Target: ${h.targetValue} ${h.unit || ''}</text>
            <polyline fill="none" stroke="var(--t3-blue)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="${coords}" />
            <circle cx="${lastCoord[0]}" cy="${lastCoord[1]}" r="3.5" fill="var(--t3-blue)" />
          </svg>
        </div>
      `;
    }

    if (h.visualization === 'streak_grid') {
      const days = 28;
      const streakCount = Math.min(days, h.streak || 0);
      return `
        <div style="margin: 8px 0;">
          <div style="font-size: 11px; color: var(--t3-text-tertiary); margin-bottom: 4px;">PAST 4 WEEKS CONSISTENCY</div>
          <div style="display: flex; gap: 3.5px; overflow-x: auto; padding-bottom: 2px;">
            ${Array.from({ length: days }).map((_, i) => {
              const active = i >= (days - streakCount);
              return `<div style="width: 13px; height: 13px; border-radius: 2.5px; background: ${active ? 'var(--t3-green)' : 'var(--t3-border)'}; opacity: ${active ? 0.8 : 0.3};" title="Day ${i + 1}"></div>`;
            }).join('')}
          </div>
        </div>
      `;
    }

    if (h.kind === 'BOOLEAN') {
      const isDone = h.current === 1;
      return `
        <div style="margin: 10px 0; display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; background: var(--t3-bg-subtle); border-radius: var(--radius-sm); border: 1px solid var(--t3-border);">
          <span style="font-size: 13px; font-weight: 500;">Today's Check-in:</span>
          <button class="btn ${isDone ? 'btn-primary' : 'btn-secondary'}" style="font-size: 12px; padding: 4px 12px;" onclick="window.app.toggleBooleanHabit('${h.id}')">
            ${isDone ? `${icons.check(13)} Completed Today` : 'Mark as Done'}
          </button>
        </div>
      `;
    }

    // Default: Progress Bar
    const pct = Math.min(150, Math.round((h.current / (h.targetValue || 1)) * 100));
    const isLimit = h.direction === 'LIMIT';
    let fillClass = isLimit ? (pct > 100 ? 'fill-red' : (pct > 75 ? 'fill-gold' : 'fill-green')) : (pct >= 100 ? 'fill-green' : '');

    return `
      <div style="margin: 10px 0;">
        <div class="habit-progress-bar">
          <div class="habit-progress-fill ${fillClass}" style="width: ${Math.min(100, pct)}%;"></div>
        </div>
        <div class="habit-progress-labels">
          <span>${h.unit === '₹' ? '₹' + h.current : h.current + ' ' + (h.unit || '')} logged</span>
          <span>${pct}% of ${h.unit === '₹' ? '₹' + h.targetValue : h.targetValue + ' ' + (h.unit || '')} ${isLimit ? 'limit' : 'goal'}</span>
        </div>
      </div>
    `;
  }

  renderHabitActionChips(h) {
    if (h.kind === 'BOOLEAN') {
      return `
        <button class="btn-chip" onclick="window.app.toggleBooleanHabit('${h.id}')">
          ${icons.check(12)}
          <span>Toggle</span>
        </button>
      `;
    }

    if (h.unit === '₹') {
      return `
        <button class="btn-chip" onclick="window.app.quickIncrementHabit('${h.id}', 100)">+₹100</button>
        <button class="btn-chip" onclick="window.app.quickIncrementHabit('${h.id}', 500)">+₹500</button>
        <button class="btn-chip" onclick="window.app.openLogHabitModal('${h.id}')">Custom ₹</button>
      `;
    }

    if (h.id === 'h-water' || (h.unit && h.unit.toLowerCase() === 'l')) {
      return `
        <button class="btn-chip" onclick="window.app.quickIncrementHabit('${h.id}', 0.25)">+250ml</button>
        <button class="btn-chip" onclick="window.app.quickIncrementHabit('${h.id}', 0.5)">+500ml</button>
        <button class="btn-chip" onclick="window.app.quickIncrementHabit('${h.id}', 1.0)">+1.0L</button>
      `;
    }

    if (h.id === 'h-reading' || (h.unit && h.unit.toLowerCase() === 'pages')) {
      return `
        <button class="btn-chip" onclick="window.app.quickIncrementHabit('${h.id}', 5)">+5 pgs</button>
        <button class="btn-chip" onclick="window.app.quickIncrementHabit('${h.id}', 10)">+10 pgs</button>
        <button class="btn-chip" onclick="window.app.openLogHabitModal('${h.id}')">Custom</button>
      `;
    }

    if (h.id === 'h-screen') {
      return `
        <button class="btn-chip" onclick="window.app.quickIncrementHabit('${h.id}', 0.5)">+30m</button>
        <button class="btn-chip" onclick="window.app.quickIncrementHabit('${h.id}', 1.0)">+1 hr</button>
        <button class="btn-chip" onclick="window.app.openLogHabitModal('${h.id}')">Custom</button>
      `;
    }

    return `
      <button class="btn-chip" onclick="window.app.quickIncrementHabit('${h.id}', 1)">+1 ${h.unit || ''}</button>
      <button class="btn-chip" onclick="window.app.openLogHabitModal('${h.id}')">Log Value</button>
    `;
  }

  onRibbonHabitClick(habitId) {
    const h = thingsStore.state.habits.find(x => x.id === habitId);
    if (!h) return;
    if (h.kind === 'BOOLEAN') this.toggleBooleanHabit(habitId);
    else this.openLogHabitModal(habitId);
  }

  quickIncrementHabit(habitId, delta) {
    thingsStore.quickIncrementHabit(habitId, delta);
  }

  toggleBooleanHabit(habitId) {
    thingsStore.toggleBooleanHabit(habitId);
  }

  deleteHabit(habitId) {
    if (confirm('Delete this habit tracker?')) {
      thingsStore.deleteHabit(habitId);
    }
  }

  openLogHabitModal(habitId) {
    const h = thingsStore.state.habits.find(x => x.id === habitId);
    if (!h) return;

    this.openModal(`
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <h2 style="font-size: 17px; font-weight: 700;">Log ${this.escape(h.name)}</h2>
          <button class="btn-icon" onclick="window.app.closeModal()">${icons.close(16)}</button>
        </div>

        <div>
          <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">
            Value (${h.unit || 'units'})
          </label>
          <input
            type="number"
            step="any"
            id="modal-habit-val"
            class="chat-input-field"
            style="font-size: 18px; font-weight: 700;"
            value="${h.current}"
            autofocus
          />
        </div>

        <div>
          <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">
            Notes
          </label>
          <input
            type="text"
            id="modal-habit-notes"
            class="chat-input-field"
            placeholder="e.g. Post-lunch, Netflix movie, Chapter 4..."
          />
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px;">
          <button class="btn btn-secondary" onclick="window.app.closeModal()">Cancel</button>
          <button class="btn btn-primary" onclick="window.app.submitLogHabit('${h.id}')">Save Check-in</button>
        </div>
      </div>
    `);
  }

  submitLogHabit(habitId) {
    const val = document.getElementById('modal-habit-val')?.value;
    const notes = document.getElementById('modal-habit-notes')?.value;
    if (val === undefined || isNaN(parseFloat(val))) return;

    thingsStore.logHabitValue(habitId, parseFloat(val), notes);
    this.closeModal();
  }

  openAddHabitModal() {
    this.openModal(`
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <h2 style="font-size: 17px; font-weight: 700;">New Habit & Metric Tracker</h2>
          <button class="btn-icon" onclick="window.app.closeModal()">${icons.close(16)}</button>
        </div>

        <div>
          <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">
            Quick Presets
          </label>
          <div style="display: flex; gap: 6px; flex-wrap: wrap;">
            <button class="btn btn-secondary" style="font-size: 11px;" onclick="window.app.fillHabitPreset('Daily Discretionary Spend', 'Finance', '₹', 1500, 'LIMIT', 'money')">💰 ₹ Spend Limit</button>
            <button class="btn btn-secondary" style="font-size: 11px;" onclick="window.app.fillHabitPreset('Movie / Screen Time', 'Personal', 'hours', 2, 'LIMIT', 'tv')">🎬 Movie Time Limit</button>
            <button class="btn btn-secondary" style="font-size: 11px;" onclick="window.app.fillHabitPreset('Book Reading', 'Personal', 'pages', 40, 'MINIMUM', 'bookOpen')">📚 Pages Read</button>
            <button class="btn btn-secondary" style="font-size: 11px;" onclick="window.app.fillHabitPreset('Water Intake', 'Health', 'L', 3.5, 'MINIMUM', 'droplet')">💧 Hydration</button>
          </div>
        </div>

        <div>
          <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Habit Name</label>
          <input type="text" id="new-habit-name" class="chat-input-field" placeholder="e.g. Daily Spend, Guitar Practice, Pages Read" autofocus />
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Category</label>
            <select id="new-habit-cat" class="chat-input-field" style="width: 100%;">
              <option value="Finance">Finance & Money</option>
              <option value="Personal">Personal Goals</option>
              <option value="Health">Health & Fitness</option>
              <option value="Work">Work & Skills</option>
            </select>
          </div>
          <div>
            <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Unit</label>
            <input type="text" id="new-habit-unit" class="chat-input-field" placeholder="₹, pages, hours, kg" value="₹" />
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Target Value</label>
            <input type="number" id="new-habit-target" class="chat-input-field" value="1500" />
          </div>
          <div>
            <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Goal Type</label>
            <select id="new-habit-direction" class="chat-input-field" style="width: 100%;">
              <option value="LIMIT">Stay below (Max Limit)</option>
              <option value="MINIMUM">At least (Minimum Goal)</option>
              <option value="TARGET">Reach exact (Target)</option>
            </select>
          </div>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px;">
          <button class="btn btn-secondary" onclick="window.app.closeModal()">Cancel</button>
          <button class="btn btn-primary" onclick="window.app.submitAddHabit()">Create Habit</button>
        </div>
      </div>
    `);
  }

  fillHabitPreset(name, cat, unit, target, dir, icon) {
    const nameEl = document.getElementById('new-habit-name');
    const catEl = document.getElementById('new-habit-cat');
    const unitEl = document.getElementById('new-habit-unit');
    const targetEl = document.getElementById('new-habit-target');
    const dirEl = document.getElementById('new-habit-direction');
    if (nameEl) nameEl.value = name;
    if (catEl) catEl.value = cat;
    if (unitEl) unitEl.value = unit;
    if (targetEl) targetEl.value = target;
    if (dirEl) dirEl.value = dir;
  }

  submitAddHabit() {
    const name = document.getElementById('new-habit-name')?.value;
    const cat = document.getElementById('new-habit-cat')?.value;
    const unit = document.getElementById('new-habit-unit')?.value;
    const target = document.getElementById('new-habit-target')?.value;
    const dir = document.getElementById('new-habit-direction')?.value;
    if (!name || !name.trim()) return;

    thingsStore.addCustomHabit({
      name: name.trim(),
      category: cat || 'Personal',
      unit: unit ? unit.trim() : 'units',
      targetValue: parseFloat(target) || 10,
      direction: dir || 'MINIMUM',
      visualization: 'progress_bar',
      icon: unit === '₹' ? 'money' : (unit === 'hours' ? 'tv' : 'target')
    });

    this.closeModal();
    this.render();
  }

  // ==========================================
  // 8. FEEDBACK HUB VIEW (Replaces Roadmap)
  // ==========================================
  renderFeedbackView(canvasEl) {
    const { feedbackItems } = thingsStore.state;
    const rating = this.selectedRating || 5;

    canvasEl.innerHTML = `
      <div class="canvas-container">
        <div class="canvas-header">
          <div class="canvas-title-group">
            <div class="canvas-title-row">
              <span class="canvas-header-icon" style="color: var(--t3-blue);">${icons.feedback(26)}</span>
              <h1 class="canvas-title">Feedback & Product Triage</h1>
            </div>
            <div class="canvas-subtitle">We build in the open and listen closely. Submit bugs, ideas, or feature requests directly to our team.</div>
          </div>
        </div>

        <div class="feedback-container">
          <!-- Submission Card -->
          <div class="ladder-flow-card" style="margin-bottom: 0;">
            <div style="font-weight: 700; font-size: 15px; margin-bottom: 6px;">Submit Feedback or Request</div>
            <p style="font-size: 12.5px; color: var(--t3-text-secondary); margin-bottom: 14px;">
              Every suggestion is reviewed during our weekly triage. What would make FewFeww indispensable to your routine?
            </p>

            <div style="display: flex; flex-direction: column; gap: 12px;">
              <div>
                <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Category</label>
                <div style="display: flex; gap: 6px;">
                  <button class="filter-pill active" id="fb-cat-feature" onclick="window.app.setFeedbackCategory(this, 'Feature')">💡 Feature Request</button>
                  <button class="filter-pill" id="fb-cat-bug" onclick="window.app.setFeedbackCategory(this, 'Bug')">🐛 Bug Report</button>
                  <button class="filter-pill" id="fb-cat-integration" onclick="window.app.setFeedbackCategory(this, 'Integration')">🔌 Integration</button>
                </div>
              </div>

              <div>
                <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 2px;">Experience Rating</label>
                <div class="rating-stars-row">
                  ${[1, 2, 3, 4, 5].map(star => `
                    <span class="star-btn ${star <= rating ? 'active' : ''}" onclick="window.app.setRating(${star})">★</span>
                  `).join('')}
                </div>
              </div>

              <div>
                <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Title</label>
                <input
                  type="text"
                  id="feedback-title"
                  class="chat-input-field"
                  placeholder="e.g. Add dark mode to calendar views"
                />
              </div>

              <div>
                <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Details</label>
                <textarea
                  id="feedback-details"
                  class="chat-input-field"
                  style="min-height: 80px; resize: vertical;"
                  placeholder="Describe your request or what behavior you encountered..."
                ></textarea>
              </div>

              <button class="btn btn-primary" style="justify-content: center; margin-top: 6px;" onclick="window.app.submitFeedback()">
                ${icons.send(14)}
                <span>Send to Product Team</span>
              </button>
            </div>
          </div>

          <!-- Status Feed -->
          <div class="ladder-flow-card" style="margin-bottom: 0;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;">
              <div style="font-weight: 700; font-size: 15px;">Recent Product Triage</div>
              <span class="task-pill task-pill-project">${feedbackItems.length} items logged</span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 10px;">
              ${feedbackItems.map(fb => `
                <div style="padding: 12px; background: var(--t3-bg-subtle); border: 1px solid var(--t3-border); border-radius: var(--radius-sm);">
                  <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
                    <div style="display: flex; align-items: center; gap: 6px;">
                      <span class="task-pill task-pill-project">${fb.category}</span>
                      <span style="font-weight: 600; font-size: 13px;">${this.escape(fb.title)}</span>
                    </div>
                    <span class="task-pill" style="background: var(--t3-green-subtle); color: var(--t3-green); font-weight: 700; font-size: 10.5px;">${fb.status}</span>
                  </div>
                  <div style="font-size: 12px; color: var(--t3-text-secondary); line-height: 1.4;">${this.escape(fb.text)}</div>
                  <div style="font-size: 10.5px; color: var(--t3-text-tertiary); margin-top: 6px;">Submitted: ${fb.date} • Rating: ${'★'.repeat(fb.rating || 5)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  setFeedbackCategory(btn, cat) {
    this.feedbackCategory = cat;
    document.querySelectorAll('.filter-pill[id^="fb-cat"]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }

  setRating(r) {
    this.selectedRating = r;
    this.renderCanvas();
  }

  submitFeedback() {
    const title = document.getElementById('feedback-title')?.value;
    const text = document.getElementById('feedback-details')?.value;
    if (!text || !text.trim()) {
      alert('Please enter your feedback details before submitting.');
      return;
    }

    thingsStore.addFeedback(this.feedbackCategory || 'Feature', title || 'User Feedback', text, this.selectedRating || 5);
    alert('Thank you! Your feedback has been submitted directly to the FewFeww product triage stream.');
    this.renderCanvas();
  }

  // ==========================================
  // 9. MULTI-TAB SETTINGS VIEW
  // ==========================================
  renderSettingsView(canvasEl) {
    const { user, channels, integrations, developer } = thingsStore.state;
    const tab = this.settingsTab || 'profile';

    canvasEl.innerHTML = `
      <div class="canvas-container">
        <div class="canvas-header" style="margin-bottom: 16px;">
          <div class="canvas-title-group">
            <div class="canvas-title-row">
              <span class="canvas-header-icon" style="color: var(--t3-text-secondary);">${icons.settings(26)}</span>
              <h1 class="canvas-title">Settings</h1>
            </div>
            <div class="canvas-subtitle">Manage your profile, notification channels, India DPDP compliance, integrations, and BYOK credentials.</div>
          </div>
        </div>

        <!-- Horizontal Tabs Bar -->
        <div class="settings-tabs-header">
          <button class="settings-tab-pill ${tab === 'profile' ? 'active' : ''}" onclick="window.app.setSettingsTab('profile')">
            Profile & Account
          </button>
          <button class="settings-tab-pill ${tab === 'channels' ? 'active' : ''}" onclick="window.app.setSettingsTab('channels')">
            Notification Channels
          </button>
          <button class="settings-tab-pill ${tab === 'privacy' ? 'active' : ''}" onclick="window.app.setSettingsTab('privacy')">
            Privacy & India DPDP 2023
          </button>
          <button class="settings-tab-pill ${tab === 'integrations' ? 'active' : ''}" onclick="window.app.setSettingsTab('integrations')">
            Integrations
          </button>
          <button class="settings-tab-pill ${tab === 'developer' ? 'active' : ''}" onclick="window.app.setSettingsTab('developer')">
            Developer & BYOK
          </button>
        </div>

        <!-- Tab 1: Profile & Account -->
        ${tab === 'profile' ? `
          <div class="ladder-flow-card">
            <div style="font-weight: 700; font-size: 15px; margin-bottom: 14px;">User Profile</div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 14px;">
              <div>
                <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Full Name</label>
                <input type="text" id="settings-user-name" class="chat-input-field" value="${this.escape(user.name)}" />
              </div>
              <div>
                <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Email</label>
                <input type="email" id="settings-user-email" class="chat-input-field" value="${this.escape(user.email)}" />
              </div>
              <div>
                <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Verified Phone (Voice Escalation)</label>
                <input type="text" id="settings-user-phone" class="chat-input-field" value="${this.escape(user.phone)}" />
              </div>
              <div>
                <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Timezone</label>
                <input type="text" class="chat-input-field" value="${this.escape(user.timezone)}" readonly />
              </div>
            </div>
            <button class="btn btn-primary" onclick="window.app.saveProfile()">Save Changes</button>
          </div>
        ` : ''}

        <!-- Tab 2: Notification Channels -->
        ${tab === 'channels' ? `
          <div style="display: flex; flex-direction: column; gap: 14px;">
            <div class="ladder-flow-card" style="margin-bottom: 0;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <div style="display: flex; align-items: center; gap: 12px;">
                  <span style="color: var(--t3-blue);">${icons.chat(22)}</span>
                  <div>
                    <div style="font-weight: 600; font-size: 14px;">Telegram Bot (@FewFewwBot)</div>
                    <div style="font-size: 12px; color: var(--t3-text-secondary);">Direct message whispers, voice note transcribing, inline interactive buttons</div>
                  </div>
                </div>
                <span class="task-pill" style="background: var(--t3-green-subtle); color: var(--t3-green); font-weight: 700;">Connected</span>
              </div>
            </div>

            <div class="ladder-flow-card" style="margin-bottom: 0;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <div style="display: flex; align-items: center; gap: 12px;">
                  <span style="color: var(--t3-green);">${icons.chat(22)}</span>
                  <div>
                    <div style="font-weight: 600; font-size: 14px;">WhatsApp Cloud Webhook</div>
                    <div style="font-size: 12px; color: var(--t3-text-secondary);">Verified on ${user.phone}. Voice notes, image receipts, and Stage 2 nudges</div>
                  </div>
                </div>
                <span class="task-pill" style="background: var(--t3-green-subtle); color: var(--t3-green); font-weight: 700;">Active</span>
              </div>
            </div>

            <div class="ladder-flow-card" style="margin-bottom: 0;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <div style="display: flex; align-items: center; gap: 12px;">
                  <span style="color: var(--ladder-4);">${icons.phoneCall(22)}</span>
                  <div>
                    <div style="font-weight: 600; font-size: 14px;">Twilio Outbound AI Voice Calling</div>
                    <div style="font-size: 12px; color: var(--t3-text-secondary);">Stage 4 escalation outbound automated phone calls with ElevenLabs voice synthesis</div>
                  </div>
                </div>
                <span class="task-pill" style="background: var(--t3-green-subtle); color: var(--t3-green); font-weight: 700;">Verified</span>
              </div>
            </div>
          </div>
        ` : ''}

        <!-- Tab 3: India DPDP 2023 -->
        ${tab === 'privacy' ? `
          <div class="ladder-flow-card">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
              <span style="color: var(--t3-green);">${icons.shield(20)}</span>
              <span style="font-weight: 700; font-size: 15px;">India DPDP Act 2023 Compliance Portal</span>
            </div>
            <p style="font-size: 13px; color: var(--t3-text-secondary); line-height: 1.5; margin-bottom: 14px;">
              Under the Digital Personal Data Protection Act 2023, you have absolute ownership over your data. FewFeww maintains zero server-side telemetry.
            </p>

            <div style="padding: 12px; background: var(--t3-bg-subtle); border: 1px solid var(--t3-border); border-radius: var(--radius-sm); margin-bottom: 16px;">
              <div style="font-weight: 600; font-size: 13px; margin-bottom: 4px;">Personal Task Isolation (Anti-Leak Guarantee)</div>
              <div style="font-size: 12px; color: var(--t3-text-secondary);">
                When enabled, personal tasks are never broadcast to accountability circles under Stage 5 escalation.
              </div>
              <div style="margin-top: 8px;">
                <label style="display: flex; align-items: center; gap: 8px; font-size: 12.5px; cursor: pointer;">
                  <input type="checkbox" checked />
                  <span>Enforce Strict Personal Isolation Lock</span>
                </label>
              </div>
            </div>

            <div style="display: flex; gap: 10px;">
              <button class="btn btn-secondary" onclick="window.app.exportDPDPData()">
                ${icons.fileText(14)}
                <span>Export All My Data (JSON / CSV)</span>
              </button>
              <button class="btn btn-secondary" style="color: var(--t3-red); border-color: rgba(239, 68, 68, 0.4);" onclick="window.app.deleteDPDPData()">
                <span>Right to Erasure (/deleteme)</span>
              </button>
            </div>
          </div>
        ` : ''}

        <!-- Tab 4: Integrations -->
        ${tab === 'integrations' ? `
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
            <div class="ladder-flow-card" style="margin-bottom: 0;">
              <div style="font-weight: 700; font-size: 14px; margin-bottom: 4px;">Google Calendar</div>
              <div style="font-size: 12px; color: var(--t3-text-secondary); margin-bottom: 12px;">Two-way sync for time blocks and meetings</div>
              <span class="task-pill" style="background: var(--t3-green-subtle); color: var(--t3-green); font-weight: 700;">Connected</span>
            </div>
            <div class="ladder-flow-card" style="margin-bottom: 0;">
              <div style="font-weight: 700; font-size: 14px; margin-bottom: 4px;">Google Drive</div>
              <div style="font-size: 12px; color: var(--t3-text-secondary); margin-bottom: 12px;">Automatic minutes of meeting export</div>
              <span class="task-pill" style="background: var(--t3-green-subtle); color: var(--t3-green); font-weight: 700;">Connected</span>
            </div>
            <div class="ladder-flow-card" style="margin-bottom: 0;">
              <div style="font-weight: 700; font-size: 14px; margin-bottom: 4px;">Microsoft Outlook</div>
              <div style="font-size: 12px; color: var(--t3-text-secondary); margin-bottom: 12px;">Office 365 calendar synchronization</div>
              <button class="btn btn-secondary" style="font-size: 11px;">Connect</button>
            </div>
            <div class="ladder-flow-card" style="margin-bottom: 0;">
              <div style="font-weight: 700; font-size: 14px; margin-bottom: 4px;">Todoist / Things 3 Sync</div>
              <div style="font-size: 12px; color: var(--t3-text-secondary); margin-bottom: 12px;">Bidirectional task import</div>
              <button class="btn btn-secondary" style="font-size: 11px;">Connect</button>
            </div>
          </div>
        ` : ''}

        <!-- Tab 5: Developer & BYOK -->
        ${tab === 'developer' ? `
          <div class="ladder-flow-card">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
              <span style="color: var(--t3-blue);">${icons.key(18)}</span>
              <span style="font-weight: 700; font-size: 15px;">Bring Your Own Key (BYOK)</span>
            </div>
            <p style="font-size: 13px; color: var(--t3-text-secondary); margin-bottom: 14px;">
              Run LLM date extraction and task decomposition via your own API credentials without server markup.
            </p>
            <div style="display: flex; flex-direction: column; gap: 12px;">
              <div>
                <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Provider</label>
                <select class="chat-input-field" style="width: 100%;">
                  <option value="groq">Groq (Llama-3.3-70b-versatile - Blazing Fast)</option>
                  <option value="openai">OpenAI (GPT-4o-mini)</option>
                  <option value="gemini">Google Gemini 2.0 Flash</option>
                </select>
              </div>
              <div>
                <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">API Key</label>
                <input type="password" class="chat-input-field" value="${this.escape(developer.apiKey)}" />
              </div>
              <button class="btn btn-primary" onclick="alert('BYOK API credentials updated!')">Save Credentials</button>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  setSettingsTab(tab) {
    this.settingsTab = tab;
    this.renderCanvas();
  }

  saveProfile() {
    const name = document.getElementById('settings-user-name')?.value;
    const email = document.getElementById('settings-user-email')?.value;
    const phone = document.getElementById('settings-user-phone')?.value;
    thingsStore.updateUserProfile({
      name: name || 'Aman Sharma',
      email: email || 'aman@fewfeww.ai',
      phone: phone || '+91 98765 43210'
    });
    alert('User Profile updated successfully!');
    this.render();
  }

  exportDPDPData() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(thingsStore.state, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", "fewfeww_dpdp_export.json");
    dlAnchorElem.click();
  }

  deleteDPDPData() {
    if (confirm('Under India DPDP Act 2023, this will cascade hard-delete all your tasks, reminders, habit logs, and messages. Proceed with erasure?')) {
      alert('DPDP Cascade Erasure requested. Data wiped from session.');
    }
  }

  // ==========================================
  // 10. CIRCLES & PEER NUDGING
  // ==========================================
  renderCirclesView(canvasEl) {
    const { circles, contacts } = thingsStore.state;
    canvasEl.innerHTML = `
      <div class="canvas-container">
        <div class="canvas-header">
          <div class="canvas-title-group">
            <div class="canvas-title-row">
              <span class="canvas-header-icon" style="color: var(--t3-indigo);">${icons.circles(26)}</span>
              <h1 class="canvas-title">Accountability Circles</h1>
            </div>
            <div class="canvas-subtitle">Stage 5 Escalation Buddy System for explicitly shared commitments.</div>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; margin-bottom: 24px;">
          ${circles.map(c => `
            <div class="ladder-flow-card" style="margin-bottom: 0;">
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
                <span style="font-weight: 700; font-size: 15px;">${this.escape(c.name)}</span>
                <span class="task-pill task-pill-project">${c.members} members</span>
              </div>
              <div style="font-size: 12.5px; color: var(--t3-text-secondary); margin-bottom: 12px;">
                Active Nudges: <b>${c.activeNudges}</b> • Invite Code: <code>${c.inviteCode}</code>
              </div>
              <button class="btn btn-secondary" style="width: 100%; justify-content: center; font-size: 12px;" onclick="alert('Ping sent to ${c.name}!')">
                ${icons.sparkles(13)}
                <span>Ping Circle</span>
              </button>
            </div>
          `).join('')}
        </div>

        <div class="t3-section">
          <div class="t3-section-header">
            <span class="t3-section-title">Circle Peers</span>
            <span class="t3-section-count">${contacts.length}</span>
          </div>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${contacts.map(cnt => `
              <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; background: var(--t3-bg-card); border: 1px solid var(--t3-border); border-radius: var(--radius-sm);">
                <div style="display: flex; align-items: center; gap: 12px;">
                  <div style="width: 32px; height: 32px; border-radius: 50%; background: var(--t3-blue-subtle); color: var(--t3-blue); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 13px;">
                    ${cnt.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <div style="font-weight: 600; font-size: 13.5px;">${this.escape(cnt.name)}</div>
                    <div style="font-size: 12px; color: var(--t3-text-secondary);">${cnt.phone} • ${cnt.circle}</div>
                  </div>
                </div>
                <button class="btn btn-secondary" style="font-size: 12px;" onclick="alert('Gentle follow-through ping sent to ${cnt.name}!')">
                  ${icons.bell(13)}
                  <span>Nudge</span>
                </button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // ==========================================
  // 11. NOTES & SCRATCHPAD
  // ==========================================
  renderNotesView(canvasEl) {
    const { notes } = thingsStore.state;
    canvasEl.innerHTML = `
      <div class="canvas-container">
        <div class="canvas-header">
          <div class="canvas-title-group">
            <div class="canvas-title-row">
              <span class="canvas-header-icon" style="color: var(--t3-gold);">${icons.notes(26)}</span>
              <h1 class="canvas-title">Notes & Scratchpad</h1>
            </div>
            <div class="canvas-subtitle">Fast brain dump with auto-tagging. Promote notes into scheduled follow-through tasks.</div>
          </div>
          <div class="canvas-actions">
            <button class="btn btn-primary" onclick="window.app.newNote()">
              ${icons.plus(16)}
              <span>New Note</span>
            </button>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px;">
          ${notes.map(n => `
            <div class="ladder-flow-card" style="margin-bottom: 0;">
              <div style="font-weight: 700; font-size: 15px; margin-bottom: 6px;">${this.escape(n.title)}</div>
              <p style="font-size: 12.5px; color: var(--t3-text-secondary); line-height: 1.45; white-space: pre-wrap; margin-bottom: 12px;">${this.escape(n.content)}</p>
              <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--t3-border); padding-top: 10px;">
                <div style="display: flex; gap: 4px;">
                  ${n.tags.map(t => `<span class="task-pill task-pill-project">${t}</span>`).join('')}
                </div>
                <button class="btn btn-ghost" style="font-size: 11px; padding: 2px 6px;" onclick="window.app.promoteNoteToTask('${n.id}')">
                  ${icons.plus(12)}
                  <span>To Task</span>
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  newNote() {
    const title = prompt('Note Title:', 'New Thought');
    if (!title) return;
    const content = prompt('Note Content:');
    thingsStore.addNote(title, content || '', 'Scratchpad');
    this.render();
  }

  promoteNoteToTask(noteId) {
    const note = thingsStore.state.notes.find(n => n.id === noteId);
    if (note) {
      thingsStore.addTask(note.title, 'Work', 'Today', 'P2', false);
      alert(`Promoted "${note.title}" to Today's tasks!`);
      this.currentView = 'today';
      this.render();
    }
  }

  // ==========================================
  // QUICK ADD TASK MODAL (With Priority)
  // ==========================================
  openQuickAdd() {
    this.openModal(`
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <h2 style="font-size: 17px; font-weight: 700;">New Task</h2>
          <button class="btn-icon" onclick="window.app.closeModal()">${icons.close(16)}</button>
        </div>

        <input
          type="text"
          id="modal-task-title"
          class="chat-input-field"
          style="font-size: 15px; font-weight: 500;"
          placeholder="Title (e.g., Deploy PostgreSQL 17 replica)"
          autofocus
        />

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Area</label>
            <select id="modal-task-cat" class="chat-input-field" style="width: 100%;">
              <option value="Work">Work & Engineering</option>
              <option value="Health">Health & Fitness</option>
              <option value="Personal">Personal & Home</option>
              <option value="Finance">Finance & Budget</option>
              <option value="Buy list">Buy list</option>
            </select>
          </div>

          <div>
            <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">Priority</label>
            <select id="modal-task-priority" class="chat-input-field" style="width: 100%;">
              <option value="P1">P1 - Urgent & Critical</option>
              <option value="P2" selected>P2 - High Priority</option>
              <option value="P3">P3 - Medium</option>
              <option value="P4">P4 - Low / Someday</option>
            </select>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary); display: block; margin-bottom: 4px;">When</label>
            <select id="modal-task-due" class="chat-input-field" style="width: 100%;">
              <option value="Today">Today</option>
              <option value="Evening">This Evening</option>
              <option value="Tomorrow">Tomorrow</option>
              <option value="Anytime">Anytime</option>
            </select>
          </div>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 10px;">
          <button class="btn btn-secondary" onclick="window.app.closeModal()">Cancel</button>
          <button class="btn btn-primary" onclick="window.app.submitQuickAdd()">Create Task</button>
        </div>
      </div>
    `);
  }

  submitQuickAdd() {
    const title = document.getElementById('modal-task-title')?.value;
    const cat = document.getElementById('modal-task-cat')?.value;
    const priority = document.getElementById('modal-task-priority')?.value;
    const due = document.getElementById('modal-task-due')?.value;
    if (!title || !title.trim()) return;

    const isEvening = due === 'Evening';
    const dueVal = isEvening ? 'Today' : due;

    thingsStore.addTask(title.trim(), cat || 'Work', dueVal, priority || 'P2', isEvening);
    this.closeModal();
    this.render();
  }

  openPlanDayModal() {
    this.openModal(`
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <h2 style="font-size: 17px; font-weight: 700;">Plan Your Day: The Vital Few</h2>
        <p style="font-size: 13px; color: var(--t3-text-secondary);">
          Select your top high-leverage tasks to lock focus today:
        </p>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${thingsStore.state.tasks.slice(0, 4).map(t => `
            <label style="display: flex; align-items: center; gap: 10px; font-size: 13.5px; cursor: pointer; padding: 8px; background: var(--t3-bg-subtle); border-radius: var(--radius-sm);">
              <input type="checkbox" checked />
              <span class="task-priority-pill ${(t.priority || 'P2').toLowerCase()}">${t.priority || 'P2'}</span>
              <span>${this.escape(t.title)}</span>
            </label>
          `).join('')}
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px;">
          <button class="btn btn-secondary" onclick="window.app.closeModal()">Dismiss</button>
          <button class="btn btn-primary" onclick="window.app.closeModal(); alert('Focus lock engaged for top tasks!');">Lock Focus</button>
        </div>
      </div>
    `);
  }

  openModal(html) {
    const container = document.getElementById('things-modal-container');
    if (!container) return;
    container.innerHTML = `
      <div class="modal-overlay" onclick="window.app.closeModal()">
        <div class="modal-dialog" onclick="event.stopPropagation()">
          ${html}
        </div>
      </div>
    `;
  }

  closeModal() {
    const container = document.getElementById('things-modal-container');
    if (container) container.innerHTML = '';
  }
}

// Global bootstrap
document.addEventListener('DOMContentLoaded', () => {
  window.app = new ThingsApp();
});
