/**
 * FewFeww Dashboard - Categorized To-Do Boards & Lists View
 * 
 * REACT MIGRATION NOTE:
 * Maps to `<TasksView />` and `<KanbanColumn />`.
 */

import { store } from '../store.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderTasksView(containerEl) {
  const state = store.getState();
  const scopeTab = containerEl.dataset.taskScope || 'my'; // 'my' | 'to_me' | 'by_me'
  const activeStatusFilter = containerEl.dataset.statusFilter || 'all';
  const activeCategoryFilter = containerEl.dataset.categoryFilter || 'all';

  // Distinct categories
  const categories = ['buy list', 'General', 'Personal'];

  // 1. Filter by Scope
  let filtered = state.tasks;
  if (scopeTab === 'my') {
    filtered = filtered.filter(t => !t.assignedBy || t.assignedBy === 'me');
  } else if (scopeTab === 'to_me') {
    filtered = filtered.filter(t => t.assignedBy && t.assignedBy !== 'me');
  } else if (scopeTab === 'by_me') {
    filtered = filtered.filter(t => t.assignedTo && t.assignedTo !== 'me');
  }

  // 2. Filter tasks by status
  if (activeStatusFilter === 'pending') {
    filtered = filtered.filter(t => !t.completed);
  } else if (activeStatusFilter === 'completed') {
    filtered = filtered.filter(t => t.completed);
  }

  // 3. Filter by Category
  if (activeCategoryFilter !== 'all') {
    filtered = filtered.filter(t => t.category.toLowerCase() === activeCategoryFilter.toLowerCase());
  }

  const myCount = state.tasks.filter(t => !t.assignedBy || t.assignedBy === 'me').length;
  const toMeCount = state.tasks.filter(t => t.assignedBy && t.assignedBy !== 'me').length;
  const byMeCount = state.tasks.filter(t => t.assignedTo && t.assignedTo !== 'me').length;

  containerEl.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
      <div>
        <h2 style="font-size: 20px; font-weight: 700; color: var(--text-primary);">Categorized Tasks & Lists</h2>
        <p style="font-size: 13px; color: var(--text-muted); margin-top: 3px;">
          Organized boards with quick keyboard capture, category tagging, and automatic list parsing.
        </p>
      </div>

      <button class="btn btn-primary btn-sm" data-modal="add-task">+ New Task</button>
    </div>

    <!-- Scope Tabs (matches Reference Screenshot 7: My Todos / To Me / By Me) -->
    <div style="display: flex; gap: 6px; margin-bottom: 16px;">
      <button class="tasks-filter-pill ${scopeTab === 'my' ? 'active' : ''}" data-task-scope="my">
        My Todos (${myCount})
      </button>
      <button class="tasks-filter-pill ${scopeTab === 'to_me' ? 'active' : ''}" data-task-scope="to_me">
        To Me (${toMeCount})
      </button>
      <button class="tasks-filter-pill ${scopeTab === 'by_me' ? 'active' : ''}" data-task-scope="by_me">
        By Me (${byMeCount})
      </button>
    </div>

    <!-- Inline Fast Capture Bar -->
    <div class="quick-task-bar">
      <span style="font-size: 16px; color: var(--text-muted);">+</span>
      <input type="text" class="quick-task-input" id="board-quick-input" placeholder="Add a todo and press Enter — e.g. 'Buy groceries', 'Review pull request'..." autofocus>
      <select class="category-select-pill" id="board-quick-category">
        <option value="General">Category: General</option>
        <option value="buy list">Category: Buy List</option>
        <option value="Personal">Category: Personal</option>
      </select>
      <button class="btn btn-primary btn-sm" id="board-quick-add-btn">Add</button>
    </div>

    <!-- Toolbar Filters -->
    <div class="tasks-toolbar">
      <!-- Status Pills -->
      <div class="tasks-filter-tabs">
        <button class="tasks-filter-pill ${activeStatusFilter === 'all' ? 'active' : ''}" data-status="all">
          All (${state.tasks.length})
        </button>
        <button class="tasks-filter-pill ${activeStatusFilter === 'pending' ? 'active' : ''}" data-status="pending">
          Pending (${state.tasks.filter(t => !t.completed).length})
        </button>
        <button class="tasks-filter-pill ${activeStatusFilter === 'completed' ? 'active' : ''}" data-status="completed">
          Completed (${state.tasks.filter(t => t.completed).length})
        </button>
      </div>

      <!-- Category Filter Chips -->
      <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
        <span style="font-size: 11px; font-weight: 600; color: var(--text-muted); text-transform: uppercase;">Lists:</span>
        <button class="tasks-filter-pill ${activeCategoryFilter === 'all' ? 'active' : ''}" data-category="all">
          All
        </button>
        ${categories.map(cat => `
          <button class="tasks-filter-pill ${activeCategoryFilter === cat.toLowerCase() ? 'active' : ''}" data-category="${cat.toLowerCase()}">
            ${cat} (${state.tasks.filter(t => t.category.toLowerCase() === cat.toLowerCase()).length})
          </button>
        `).join('')}
      </div>
    </div>

    <!-- Categorized Boards Columns -->
    <div class="kanban-grid">
      ${(activeCategoryFilter === 'all' ? categories : [activeCategoryFilter]).map(cat => {
        const catTasks = filtered.filter(t => t.category.toLowerCase() === cat.toLowerCase());
        const doneCount = catTasks.filter(t => t.completed).length;

        return `
          <div class="kanban-column-card">
            <div class="kanban-column-header">
              <span class="kanban-col-title">${escapeHtml(cat)}</span>
              <span class="kanban-col-count">${doneCount}/${catTasks.length} done</span>
            </div>

            <div class="kanban-tasks-list">
              ${catTasks.length === 0 ? `
                <div style="padding: 24px; text-align: center; color: var(--text-muted); font-size: 12.5px;">
                  No tasks in this list.
                </div>
              ` : catTasks.map(task => `
                <div class="task-row ${task.completed ? 'completed' : ''}">
                  <input type="checkbox" class="task-checkbox" data-task-id="${task.id}" ${task.completed ? 'checked' : ''}>
                  <div style="display: flex; flex-direction: column; flex: 1;">
                    <span class="task-title-text">${escapeHtml(task.title)}</span>
                    ${task.assignedBy && task.assignedBy !== 'me' ? `<span style="font-size: 10px; color: var(--text-muted);">From ${escapeHtml(task.assignedBy)}</span>` : ''}
                    ${task.assignedTo && task.assignedTo !== 'me' ? `<span style="font-size: 10px; color: var(--brand-accent);">Assigned to ${escapeHtml(task.assignedTo)}</span>` : ''}
                  </div>
                </div>
              `).join('')}
            </div>

            <!-- Column Add Task Action (matches Screenshot 7) -->
            <button class="btn btn-ghost btn-sm col-add-task-btn" data-col-cat="${cat}" style="width: 100%; margin-top: 10px; border: 1px dashed var(--border-subtle); font-size: 12px; justify-content: flex-start; color: var(--text-muted);">
              + Add task
            </button>
          </div>
        `;
      }).join('')}
    </div>
  `;

  // Quick add input handler
  const quickInput = containerEl.querySelector('#board-quick-input');
  const catSelect = containerEl.querySelector('#board-quick-category');
  const addBtn = containerEl.querySelector('#board-quick-add-btn');

  const executeAdd = () => {
    if (!quickInput) return;
    const val = quickInput.value.trim();
    const cat = catSelect ? catSelect.value : 'General';
    if (val) {
      store.addTask(val, cat);
      quickInput.value = '';
    }
  };

  if (addBtn && quickInput) {
    addBtn.addEventListener('click', executeAdd);
    quickInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') executeAdd();
    });
  }

  // Task checkbox toggles
  containerEl.querySelectorAll('.task-checkbox').forEach(cb => {
    cb.addEventListener('change', () => {
      const taskId = cb.getAttribute('data-task-id');
      store.toggleTask(taskId);
    });
  });

  // Scope tabs click (My Todos vs To Me vs By Me)
  containerEl.querySelectorAll('[data-task-scope]').forEach(btn => {
    btn.addEventListener('click', () => {
      containerEl.dataset.taskScope = btn.getAttribute('data-task-scope');
      renderTasksView(containerEl);
    });
  });

  // Column + Add task click
  containerEl.querySelectorAll('.col-add-task-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-col-cat');
      if (catSelect) catSelect.value = cat;
      if (quickInput) {
        quickInput.focus();
        quickInput.placeholder = `Add todo to "${cat}"...`;
      }
    });
  });

  // Status filter click
  containerEl.querySelectorAll('[data-status]').forEach(btn => {
    btn.addEventListener('click', () => {
      containerEl.dataset.statusFilter = btn.getAttribute('data-status');
      renderTasksView(containerEl);
    });
  });

  // Category filter click
  containerEl.querySelectorAll('[data-category]').forEach(btn => {
    btn.addEventListener('click', () => {
      containerEl.dataset.categoryFilter = btn.getAttribute('data-category');
      renderTasksView(containerEl);
    });
  });

  // Modal triggers
  containerEl.querySelectorAll('[data-modal]').forEach(el => {
    el.addEventListener('click', () => {
      const modalType = el.getAttribute('data-modal');
      window.dispatchEvent(new CustomEvent('open-modal', { detail: { modalType } }));
    });
  });
}
