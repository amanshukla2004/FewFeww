/**
 * Circles & Social Accountability Squad View
 */
import { store } from '../store.js';
import { escapeHtml, showToast } from '../utils/formatters.js';

export function renderCirclesView(container) {
  const { circles } = store.getState();

  container.innerHTML = `
    <div style="max-width: 900px; margin: 0 auto;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
        <div>
          <h2 style="font-size: 22px; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 6px;">
            👥 Accountability Circles & Squads
          </h2>
          <p style="font-size: 13px; color: var(--text-muted);">
            Stage 4 social follow-through on WhatsApp and Telegram. Mutual pings when tasks slip past Day 3.
          </p>
        </div>
        <button class="step-btn step-btn-primary" id="btn-create-circle">+ Create Circle</button>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px;">
        ${circles.map(c => `
          <div class="bento-card" style="padding: 20px;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
              <span style="font-size: 24px;">${c.icon}</span>
              <span class="telemetry-pill" style="font-size: 10px;">${c.members} Members</span>
            </div>
            <div style="font-size: 16px; font-weight: 700; margin-bottom: 6px;">${escapeHtml(c.name)}</div>
            <div style="font-size: 12px; color: var(--brand-amber); margin-bottom: 14px;">⚡ ${c.activeNudges} Active follow-up pings</div>

            <div style="border-top: 1px solid var(--border-subtle); padding-top: 12px; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 11px; font-family: var(--font-mono); color: var(--text-dim);">code: ${escapeHtml(c.inviteCode)}</span>
              <button class="step-btn" data-action="copy-invite" data-code="${c.inviteCode}">🔗 Copy Link</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  container.querySelectorAll('[data-action="copy-invite"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-code');
      navigator.clipboard.writeText(`https://t.me/FewFewwDevBot?start=join_${code}`);
      showToast('Invite link copied to clipboard!', 'success');
    });
  });

  const btnCreate = container.querySelector('#btn-create-circle');
  if (btnCreate) {
    btnCreate.addEventListener('click', () => {
      const name = prompt('Enter circle name (e.g. Founders, Book Club):');
      if (name) {
        store.state.circles.push({
          id: 'c-' + Date.now(),
          name: name.trim(),
          members: 1,
          activeNudges: 0,
          icon: '🤝',
          inviteCode: 'c_' + name.toLowerCase().replace(/[^a-z0-9]/g, '_')
        });
        store.saveState();
        showToast('Circle created! Invite code generated.', 'success');
      }
    });
  }
}
