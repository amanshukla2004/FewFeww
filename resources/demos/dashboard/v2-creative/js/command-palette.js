/**
 * Command Palette (Cmd + K / Ctrl + K)
 */
import { store } from './store.js';
import { ambientAudio } from './audio-ambient.js';
import { showToast } from './utils/formatters.js';

export class CommandPalette {
  constructor(onNavigate) {
    this.onNavigate = onNavigate;
    this.isOpen = false;
    this.selectedIndex = 0;
    this.items = this.getCommandItems();
    this.filteredItems = [...this.items];
    this.init();
  }

  getCommandItems() {
    return [
      { id: 'view-center', group: 'Navigation', title: 'Open Command Center', icon: '⚡', action: () => this.onNavigate('center') },
      { id: 'view-ladder', group: 'Navigation', title: 'Open 5-Stage Nudge Ladder', icon: '🪜', action: () => this.onNavigate('ladder') },
      { id: 'view-habits', group: 'Navigation', title: 'Open Habits & Weight Matrix', icon: '📈', action: () => this.onNavigate('habits') },
      { id: 'view-focus', group: 'Navigation', title: 'Open Focus Sanctuary', icon: '🎧', action: () => this.onNavigate('focus') },
      { id: 'view-circles', group: 'Navigation', title: 'Open Accountability Circles', icon: '👥', action: () => this.onNavigate('circles') },
      { id: 'view-chat', group: 'Navigation', title: 'Open Telegram & WhatsApp Simulator', icon: '💬', action: () => this.onNavigate('chat') },
      { id: 'view-dev', group: 'Navigation', title: 'Open Developer & DPDP Vault', icon: '🛡️', action: () => this.onNavigate('dev') },

      {
        id: 'act-ambient',
        group: 'Actions',
        title: 'Toggle Binaural Focus Soundscape',
        icon: '🎵',
        action: () => {
          const playing = ambientAudio.toggle();
          showToast(playing ? 'Binaural Theta Focus Soundscape Started' : 'Audio Stopped', 'info');
        }
      },
      {
        id: 'act-theme',
        group: 'Actions',
        title: 'Toggle Dark / Light Mode',
        icon: '🌓',
        action: () => {
          store.toggleTheme();
          showToast('Theme updated', 'info');
        }
      },
      {
        id: 'act-weight',
        group: 'Actions',
        title: 'Quick Log Weight (e.g. 82.2 kg)',
        icon: '⚖️',
        action: () => {
          const val = prompt('Enter today\'s weight in kg:');
          if (val) {
            store.logWeight(val);
            showToast(`Weight recorded: ${val} kg`, 'success');
          }
        }
      },
      {
        id: 'act-new-task',
        group: 'Actions',
        title: 'Capture New Vital Priority Task',
        icon: '✨',
        action: () => {
          const title = prompt('Enter priority task:');
          if (title) {
            store.addVitalTask(title, 'Priority');
            showToast('Priority task captured!', 'success');
          }
        }
      }
    ];
  }

  init() {
    // Keyboard listener for Cmd+K / Ctrl+K
    window.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        this.toggle();
      } else if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    });

    this.render();
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  open() {
    this.isOpen = true;
    const backdrop = document.getElementById('palette-backdrop');
    if (backdrop) {
      backdrop.classList.add('open');
      const input = document.getElementById('palette-search-input');
      if (input) {
        input.value = '';
        input.focus();
        this.filter('');
      }
    }
  }

  close() {
    this.isOpen = false;
    const backdrop = document.getElementById('palette-backdrop');
    if (backdrop) backdrop.classList.remove('open');
  }

  filter(query) {
    const q = query.toLowerCase().trim();
    if (!q) {
      this.filteredItems = [...this.items];
    } else {
      this.filteredItems = this.items.filter(item =>
        item.title.toLowerCase().includes(q) || item.group.toLowerCase().includes(q)
      );
    }
    this.selectedIndex = 0;
    this.renderResults();
  }

  renderResults() {
    const container = document.getElementById('palette-results-list');
    if (!container) return;

    if (this.filteredItems.length === 0) {
      container.innerHTML = '<div style="padding: 24px; text-align: center; color: var(--text-dim); font-size: 13px;">No matching commands found.</div>';
      return;
    }

    let html = '';
    let currentGroup = '';

    this.filteredItems.forEach((item, idx) => {
      if (item.group !== currentGroup) {
        currentGroup = item.group;
        html += `<div class="palette-group-label">${currentGroup}</div>`;
      }
      const isSelected = idx === this.selectedIndex;
      html += `
        <div class="palette-item ${isSelected ? 'selected' : ''}" data-idx="${idx}">
          <div class="palette-item-left">
            <span>${item.icon}</span>
            <span>${item.title}</span>
          </div>
          <span class="palette-item-badge">↵ Jump</span>
        </div>
      `;
    });

    container.innerHTML = html;

    container.querySelectorAll('.palette-item').forEach(el => {
      el.addEventListener('click', () => {
        const idx = parseInt(el.getAttribute('data-idx'), 10);
        this.execute(idx);
      });
    });
  }

  execute(idx) {
    const item = this.filteredItems[idx];
    if (item && item.action) {
      this.close();
      item.action();
    }
  }

  render() {
    let backdrop = document.getElementById('palette-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'palette-backdrop';
      backdrop.className = 'palette-backdrop';
      backdrop.innerHTML = `
        <div class="palette-dialog" role="dialog" aria-modal="true" aria-label="Command Palette">
          <div class="palette-search-bar">
            <span class="palette-icon">⌘</span>
            <input type="text" id="palette-search-input" class="palette-input" placeholder="Type a command or jump to view..." autocomplete="off" spellcheck="false" />
            <span class="kbd-shortcut">ESC to exit</span>
          </div>
          <div id="palette-results-list" class="palette-results"></div>
          <div class="palette-footer">
            <span>Use ↑ ↓ to navigate</span>
            <span>FewFeww Command Center</span>
          </div>
        </div>
      `;
      document.body.appendChild(backdrop);

      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) this.close();
      });

      const input = document.getElementById('palette-search-input');
      input.addEventListener('input', (e) => this.filter(e.target.value));

      input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          this.selectedIndex = (this.selectedIndex + 1) % this.filteredItems.length;
          this.renderResults();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          this.selectedIndex = (this.selectedIndex - 1 + this.filteredItems.length) % this.filteredItems.length;
          this.renderResults();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          this.execute(this.selectedIndex);
        }
      });
    }
    this.renderResults();
  }
}
