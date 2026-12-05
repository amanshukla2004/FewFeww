/**
 * FewFeww Dashboard - Circles & Social Accountability View
 * 
 * REACT MIGRATION NOTE:
 * Maps to `<CirclesView />` integrating with `/api/circles` and `circle.service.ts`.
 */

import { store } from '../store.js';
import { escapeHtml, showToast, copyToClipboard } from '../utils/helpers.js';

export function renderCirclesView(containerEl) {
  const state = store.getState();
  const activeTab = containerEl.dataset.circleTab || 'circles'; // 'circles' | 'people'
  const contactFilter = containerEl.dataset.contactFilter || 'all'; // 'all' | 'pending' | 'connected'

  const contacts = state.contacts || [];
  let filteredContacts = contacts;
  if (contactFilter === 'pending') {
    filteredContacts = filteredContacts.filter(c => c.status.toLowerCase() === 'pending');
  } else if (contactFilter === 'connected') {
    filteredContacts = filteredContacts.filter(c => c.status.toLowerCase() === 'connected');
  }

  const pendingCount = contacts.filter(c => c.status.toLowerCase() === 'pending').length;
  const connectedCount = contacts.filter(c => c.status.toLowerCase() === 'connected').length;

  containerEl.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
      <div>
        <h2 style="font-size: 20px; font-weight: 700; color: var(--text-primary);">Circles & Social Accountability</h2>
        <p style="font-size: 13px; color: var(--text-muted); margin-top: 3px;">
          Group people into circles on WhatsApp & Telegram — assign tasks, share reminders, and unlock Stage 4 accountability.
        </p>
      </div>

      <div style="display: flex; gap: 10px;">
        <button class="btn btn-secondary btn-sm" data-modal="invite-circle">+ Invite Someone</button>
        <button class="btn btn-primary btn-sm" data-modal="create-circle">+ Create Circle</button>
      </div>
    </div>

    <!-- 3-Step Social Accountability Banner (matches Reference Screenshot 9) -->
    <div style="background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); padding: 18px 20px; margin-bottom: 24px; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;">
      <div style="display: flex; align-items: flex-start; gap: 12px;">
        <div style="width: 28px; height: 28px; border-radius: 50%; background: var(--brand-accent-subtle); color: var(--brand-accent); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 12px; flex-shrink: 0;">1</div>
        <div>
          <div style="font-size: 13px; font-weight: 600; color: var(--text-primary);">Invite via WhatsApp/Telegram</div>
          <div style="font-size: 11.5px; color: var(--text-muted); margin-top: 2px;">Share an invite link or phone number. FewFeww sends the invite ping.</div>
        </div>
      </div>

      <div style="display: flex; align-items: flex-start; gap: 12px;">
        <div style="width: 28px; height: 28px; border-radius: 50%; background: var(--brand-accent-subtle); color: var(--brand-accent); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 12px; flex-shrink: 0;">2</div>
        <div>
          <div style="font-size: 13px; font-weight: 600; color: var(--text-primary);">They Accept In Chat</div>
          <div style="font-size: 11.5px; color: var(--text-muted); margin-top: 2px;">No app download needed. They just reply 'Hi' to join your circle.</div>
        </div>
      </div>

      <div style="display: flex; align-items: flex-start; gap: 12px;">
        <div style="width: 28px; height: 28px; border-radius: 50%; background: var(--brand-accent-subtle); color: var(--brand-accent); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 12px; flex-shrink: 0;">3</div>
        <div>
          <div style="font-size: 13px; font-weight: 600; color: var(--text-primary);">Unlock Stage 4 Accountability</div>
          <div style="font-size: 11.5px; color: var(--text-muted); margin-top: 2px;">If a vital goal slips, your trusted buddy is pinged to pull you forward.</div>
        </div>
      </div>
    </div>

    <!-- Circles vs People Navigation Tabs (matches Reference Screenshot 9) -->
    <div style="display: flex; gap: 8px; margin-bottom: 20px; border-bottom: 1px solid var(--border-subtle); padding-bottom: 12px;">
      <button class="tasks-filter-pill ${activeTab === 'circles' ? 'active' : ''}" data-nav-tab="circles">
        👥 Circles (${state.circles.length})
      </button>
      <button class="tasks-filter-pill ${activeTab === 'people' ? 'active' : ''}" data-nav-tab="people">
        👤 People & Contacts (${contacts.length})
      </button>
    </div>

    ${activeTab === 'circles' ? `
      <!-- Circles Cards Grid -->
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 18px;">
        ${state.circles.map(c => `
          <div class="card" style="display: flex; flex-direction: column; justify-content: space-between;">
            <div>
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span style="font-size: 18px;">
                    ${c.icon === 'family' ? '🏡' : c.icon === 'work' ? '💼' : '🏋️'}
                  </span>
                  <span style="font-size: 15px; font-weight: 700; color: var(--text-primary);">${escapeHtml(c.name)}</span>
                </div>
                <span class="badge ${c.channel === 'WhatsApp' ? 'badge-green' : 'badge-blue'}">${escapeHtml(c.channel)}</span>
              </div>

              <p style="font-size: 12.5px; color: var(--text-secondary); line-height: 1.45; margin-bottom: 14px;">
                ${escapeHtml(c.description)}
              </p>
            </div>

            <div>
              <div style="background: var(--bg-surface-subtle); padding: 8px 12px; border-radius: var(--radius-sm); font-size: 11.5px; margin-bottom: 12px; display: flex; align-items: center; justify-content: space-between;">
                <span style="color: var(--text-muted);">Invite Code: <b>${escapeHtml(c.inviteCode)}</b></span>
                <button class="btn btn-ghost btn-sm copy-invite-btn" data-invite="https://t.me/FewFewwDevBot?start=join_${c.inviteCode}" style="padding: 2px 6px; font-size: 11px;">
                  📋 Copy Link
                </button>
              </div>

              <div style="display: flex; align-items: center; justify-content: space-between; border-top: 1px solid var(--border-subtle); padding-top: 12px;">
                <span style="font-size: 12px; color: var(--text-muted);">👥 ${c.memberCount} Active Members</span>
                <button class="btn btn-secondary btn-sm" data-modal="invite-circle">+ Add Member</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    ` : `
      <!-- People & Contacts List View (Screenshot 9) -->
      <div>
        <!-- Contact Status Filters -->
        <div style="display: flex; gap: 6px; margin-bottom: 16px;">
          <button class="tasks-filter-pill ${contactFilter === 'all' ? 'active' : ''}" data-contact-filter="all">
            All (${contacts.length})
          </button>
          <button class="tasks-filter-pill ${contactFilter === 'pending' ? 'active' : ''}" data-contact-filter="pending">
            Pending (${pendingCount})
          </button>
          <button class="tasks-filter-pill ${contactFilter === 'connected' ? 'active' : ''}" data-contact-filter="connected">
            Connected (${connectedCount})
          </button>
        </div>

        ${filteredContacts.length === 0 ? `
          <div style="padding: 48px; text-align: center; color: var(--text-muted); background: var(--bg-surface); border: 1px dashed var(--border-strong); border-radius: var(--radius-lg);">
            <div style="font-size: 32px; margin-bottom: 8px;">👤</div>
            <div style="font-weight: 600; font-size: 15px; color: var(--text-primary);">Invite your first person</div>
            <p style="font-size: 13px; margin: 4px 0 16px;">Add a WhatsApp or Telegram number and FewFeww sends them an invite.</p>
            <button class="btn btn-primary btn-sm" data-modal="invite-circle">+ Invite Someone</button>
          </div>
        ` : `
          <div style="display: flex; flex-direction: column; gap: 10px;">
            ${filteredContacts.map(c => `
              <div class="card" style="display: flex; align-items: center; justify-content: space-between; padding: 14px 18px;">
                <div style="display: flex; align-items: center; gap: 14px;">
                  <div class="user-avatar" style="width: 40px; height: 40px; font-size: 13px; font-weight: 700;">${escapeHtml(c.avatar)}</div>
                  <div>
                    <div style="font-weight: 600; font-size: 14px; color: var(--text-primary);">${escapeHtml(c.name)}</div>
                    <div style="font-size: 12px; color: var(--text-muted);">${escapeHtml(c.phone)} • Circle: <b>${escapeHtml(c.circleName)}</b> (${escapeHtml(c.channel)})</div>
                  </div>
                </div>

                <div style="display: flex; align-items: center; gap: 12px;">
                  <span class="badge ${c.status === 'Connected' ? 'badge-green' : 'badge-amber'}">${escapeHtml(c.status)}</span>
                  <button class="btn btn-secondary btn-sm" data-modal="invite-circle">Message</button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `}
  `;

  // Main tab toggle (Circles vs People)
  containerEl.querySelectorAll('[data-nav-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      containerEl.dataset.circleTab = btn.getAttribute('data-nav-tab');
      renderCirclesView(containerEl);
    });
  });

  // Contact status filter toggle
  containerEl.querySelectorAll('[data-contact-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      containerEl.dataset.contactFilter = btn.getAttribute('data-contact-filter');
      renderCirclesView(containerEl);
    });
  });

  // Safe Copy invite link
  containerEl.querySelectorAll('.copy-invite-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const link = btn.getAttribute('data-invite');
      const success = await copyToClipboard(link);
      if (success) {
        showToast('Circle invite deep link copied to clipboard! 📋', 'success');
      } else {
        showToast('Invite link: ' + link, 'info');
      }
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
