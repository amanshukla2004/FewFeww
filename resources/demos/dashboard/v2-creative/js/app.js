/**
 * FewFeww v2 Creative Dashboard Application Orchestrator
 */
import { store } from './store.js';
import { CommandPalette } from './command-palette.js';
import { renderCommandCenter } from './views/command-center.js';
import { renderNudgeLadderView } from './views/nudge-ladder-view.js';
import { renderHabitsMatrix } from './views/habits-matrix.js';
import { renderFocusSanctuary } from './views/focus-sanctuary.js';
import { renderCirclesView } from './views/circles-view.js';
import { renderChatCompanion } from './views/chat-companion.js';
import { renderDeveloperDPDP } from './views/developer-dpdp.js';

class V2App {
  constructor() {
    this.currentView = 'center';
    this.commandPalette = new CommandPalette((view) => this.navigate(view));
    this.init();
  }

  init() {
    // Check saved theme
    if (typeof window !== 'undefined' && window.localStorage) {
      const savedTheme = window.localStorage.getItem('FEWFEWW_THEME') || 'dark';
      document.documentElement.setAttribute('data-theme', savedTheme);
    }

    this.renderShell();
    this.renderCurrentView();

    // Listen for custom navigation events
    window.addEventListener('v2-navigate', (e) => {
      if (e.detail) this.navigate(e.detail);
    });

    // Re-render view on store updates
    store.subscribe(() => {
      this.renderCurrentView();
      this.updateHeaderTelemetry();
    });
  }

  navigate(viewName) {
    this.currentView = viewName;
    document.querySelectorAll('.v2-nav-item').forEach(item => {
      item.classList.toggle('active', item.getAttribute('data-view') === viewName);
    });
    this.renderCurrentView();
  }

  renderShell() {
    const sidebarContainer = document.getElementById('v2-sidebar-mount');
    const headerContainer = document.getElementById('v2-header-mount');

    if (sidebarContainer) {
      sidebarContainer.innerHTML = `
        <div class="v2-brand">
          <div class="brand-orb">⚡</div>
          <div class="brand-text">
            <h1>FewFeww</h1>
            <p>Kinetic V2 Flow</p>
          </div>
        </div>

        <ul class="v2-nav-list">
          <li class="v2-nav-item active" data-view="center">
            <button><div class="nav-icon-label"><span>⚡</span> <span>Command Center</span></div> <span class="nav-badge-pill">Bento</span></button>
          </li>
          <li class="v2-nav-item" data-view="ladder">
            <button><div class="nav-icon-label"><span>🪜</span> <span>5-Stage Ladder</span></div> <span class="nav-badge-pill">Kinetic</span></button>
          </li>
          <li class="v2-nav-item" data-view="habits">
            <button><div class="nav-icon-label"><span>📈</span> <span>Habits & Trends</span></div></button>
          </li>
          <li class="v2-nav-item" data-view="focus">
            <button><div class="nav-icon-label"><span>🎧</span> <span>Focus Sanctuary</span></div> <span class="nav-badge-pill">Audio</span></button>
          </li>
          <li class="v2-nav-item" data-view="circles">
            <button><div class="nav-icon-label"><span>👥</span> <span>Accountability Squad</span></div></button>
          </li>
          <li class="v2-nav-item" data-view="chat">
            <button><div class="nav-icon-label"><span>💬</span> <span>Telegram & WhatsApp</span></div></button>
          </li>
          <li class="v2-nav-item" data-view="dev">
            <button><div class="nav-icon-label"><span>🛡️</span> <span>Developer & DPDP</span></div></button>
          </li>
        </ul>

        <div style="border-top: 1px solid var(--border-subtle); padding-top: 16px; margin-top: auto; display: flex; align-items: center; justify-content: space-between;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 32px; height: 32px; border-radius: 50%; background: var(--grad-brand); display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; color: #fff;">AS</div>
            <div>
              <div style="font-size: 13px; font-weight: 700;">Aman Shukla</div>
              <div style="font-size: 11px; color: var(--text-dim);">Founder Plan</div>
            </div>
          </div>
          <button id="btn-theme-toggle" style="background: transparent; border: 1px solid var(--border-subtle); border-radius: 6px; padding: 6px; cursor: pointer; color: var(--text-muted); font-size: 14px;" title="Toggle Dark/Light Mode">
            🌓
          </button>
        </div>
      `;

      sidebarContainer.querySelectorAll('.v2-nav-item').forEach(item => {
        item.addEventListener('click', () => {
          const view = item.getAttribute('data-view');
          this.navigate(view);
        });
      });

      const themeBtn = sidebarContainer.querySelector('#btn-theme-toggle');
      if (themeBtn) {
        themeBtn.addEventListener('click', () => store.toggleTheme());
      }
    }

    if (headerContainer) {
      headerContainer.innerHTML = `
        <button class="header-search-btn" id="btn-open-palette">
          <span>🔍</span>
          <span>Search or jump to command...</span>
          <span class="kbd-shortcut">⌘K</span>
        </button>

        <div class="header-telemetry" id="header-telemetry-mount">
          <!-- Populated by updateHeaderTelemetry -->
        </div>
      `;

      const searchBtn = headerContainer.querySelector('#btn-open-palette');
      if (searchBtn) {
        searchBtn.addEventListener('click', () => this.commandPalette.open());
      }

      this.updateHeaderTelemetry();
    }
  }

  updateHeaderTelemetry() {
    const telemetryContainer = document.getElementById('header-telemetry-mount');
    if (!telemetryContainer) return;

    const { user } = store.getState();
    telemetryContainer.innerHTML = `
      <span class="telemetry-pill">
        <span class="pulse-dot"></span> Velocity: ${user.momentumScore}%
      </span>
      <span class="telemetry-pill">
        🏆 Karma: ${user.karmaScore} pts
      </span>
      <a href="/" style="text-decoration: none; font-size: 12px; color: var(--brand-cyan); font-weight: 600; padding: 6px 12px; border-radius: var(--radius-full); border: 1px solid rgba(6, 182, 212, 0.3);">
        ← Back to Classic Demo
      </a>
    `;
  }

  renderCurrentView() {
    const canvas = document.getElementById('v2-canvas-mount');
    if (!canvas) return;

    switch (this.currentView) {
      case 'center':
        renderCommandCenter(canvas);
        break;
      case 'ladder':
        renderNudgeLadderView(canvas);
        break;
      case 'habits':
        renderHabitsMatrix(canvas);
        break;
      case 'focus':
        renderFocusSanctuary(canvas);
        break;
      case 'circles':
        renderCirclesView(canvas);
        break;
      case 'chat':
        renderChatCompanion(canvas);
        break;
      case 'dev':
        renderDeveloperDPDP(canvas);
        break;
      default:
        renderCommandCenter(canvas);
        break;
    }
  }
}

// Bootstrap
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    new V2App();
  });
}
