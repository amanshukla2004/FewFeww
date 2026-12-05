/**
 * FewFeww Dashboard - Notes Workspace View
 * 
 * REACT MIGRATION NOTE:
 * Maps to `<NotesView />` with full-text search integrated into `/api/notes/search`.
 */

import { store } from '../store.js';
import { escapeHtml, debounce } from '../utils/helpers.js';

function renderNotesGridHtml(notes) {
  if (notes.length === 0) {
    return `
      <div style="grid-column: 1 / -1; padding: 60px; text-align: center; color: var(--text-muted); background: var(--bg-surface); border: 1px dashed var(--border-strong); border-radius: var(--radius-lg);">
        <div style="font-size: 32px; margin-bottom: 10px;">📄</div>
        <div style="font-size: 15px; font-weight: 600; color: var(--text-primary);">No notes found</div>
        <p style="font-size: 13px; margin: 6px 0 16px;">Try adjusting your search query or create a fresh note.</p>
        <button class="btn btn-primary btn-sm" data-modal="add-note">+ Create your first note</button>
      </div>
    `;
  }

  return notes.map(note => `
    <div class="card" style="display: flex; flex-direction: column; justify-content: space-between; cursor: pointer; transition: transform var(--transition-fast);">
      <div>
        <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 8px;">
          <h3 style="font-size: 15px; font-weight: 600; color: var(--text-primary); line-height: 1.35;">${escapeHtml(note.title)}</h3>
        </div>
        
        <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.5; margin-bottom: 14px; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden;">
          ${escapeHtml(note.content)}
        </p>
      </div>

      <div style="display: flex; align-items: center; justify-content: space-between; border-top: 1px solid var(--border-subtle); padding-top: 10px; font-size: 11.5px; color: var(--text-muted);">
        <div style="display: flex; gap: 4px; flex-wrap: wrap;">
          ${note.tags.map(t => `<span class="badge badge-default" style="font-size: 10px;">${escapeHtml(t)}</span>`).join('')}
        </div>
        <span>${escapeHtml(note.updatedAt)}</span>
      </div>
    </div>
  `).join('');
}

export function renderNotesView(containerEl) {
  const state = store.getState();
  const searchQuery = (containerEl.dataset.searchQuery || '').toLowerCase();

  const filterNotes = (query) => {
    if (!query) return state.notes;
    return state.notes.filter(n => 
      n.title.toLowerCase().includes(query) ||
      n.content.toLowerCase().includes(query) ||
      n.tags.some(t => t.toLowerCase().includes(query))
    );
  };

  const filtered = filterNotes(searchQuery);

  containerEl.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
      <div>
        <h2 style="font-size: 20px; font-weight: 700; color: var(--text-primary);">Notes & Knowledge Workspace</h2>
        <p style="font-size: 13px; color: var(--text-muted); margin-top: 3px;">
          Fast thoughts, voice transcription memos, and markdown scratchpad with full-text search.
        </p>
      </div>

      <button class="btn btn-primary btn-sm" data-modal="add-note">+ New Note</button>
    </div>

    <!-- Search & Filter Bar -->
    <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 24px;">
      <div style="position: relative; flex: 1;">
        <input type="text" id="notes-search-input" value="${escapeHtml(searchQuery)}" placeholder="Search notes by title, content, or #tag..." style="width: 100%; padding: 9px 12px 9px 36px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-primary); font-size: 13px; outline: none;">
        <span style="position: absolute; left: 12px; top: 9px; color: var(--text-muted); font-size: 14px;">🔍</span>
      </div>

      <div style="display: flex; gap: 6px;">
        <span class="badge badge-default" style="cursor: pointer;" data-tag="#all">All</span>
        <span class="badge badge-blue" style="cursor: pointer;" data-tag="#architecture">#architecture</span>
        <span class="badge badge-green" style="cursor: pointer;" data-tag="#fewfeww">#fewfeww</span>
        <span class="badge badge-amber" style="cursor: pointer;" data-tag="#ai">#ai</span>
      </div>
    </div>

    <!-- Notes Grid Container -->
    <div id="notes-grid-container" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 18px;">
      ${renderNotesGridHtml(filtered)}
    </div>
  `;

  const gridContainer = containerEl.querySelector('#notes-grid-container');
  const searchInput = containerEl.querySelector('#notes-search-input');

  const updateGrid = (query) => {
    containerEl.dataset.searchQuery = query;
    const currentFiltered = filterNotes(query.toLowerCase());
    if (gridContainer) {
      gridContainer.innerHTML = renderNotesGridHtml(currentFiltered);
      // Re-attach modal listener for empty state button
      gridContainer.querySelectorAll('[data-modal]').forEach(el => {
        el.addEventListener('click', () => {
          const modalType = el.getAttribute('data-modal');
          window.dispatchEvent(new CustomEvent('open-modal', { detail: { modalType } }));
        });
      });
    }
  };

  // Search input: updates grid in-place without destroying input or losing user focus
  if (searchInput) {
    searchInput.addEventListener('input', debounce((e) => {
      updateGrid(e.target.value);
    }, 150));
  }

  // Tag click filter
  containerEl.querySelectorAll('[data-tag]').forEach(tagEl => {
    tagEl.addEventListener('click', () => {
      const tag = tagEl.getAttribute('data-tag');
      const val = tag === '#all' ? '' : tag;
      if (searchInput) searchInput.value = val;
      updateGrid(val);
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
