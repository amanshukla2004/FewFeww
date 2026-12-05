/**
 * FewFeww Dashboard - Public Roadmap View
 * 
 * REACT MIGRATION NOTE:
 * Maps to `<RoadmapView />`.
 */

export function renderRoadmapView(containerEl) {
  containerEl.innerHTML = `
    <div style="max-width: 820px; margin: 0 auto;">
      <div style="text-align: center; margin-bottom: 32px;">
        <span class="badge badge-blue" style="margin-bottom: 8px;">PUBLIC ROADMAP</span>
        <h2 style="font-size: 26px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.02em;">What we're building next</h2>
        <p style="font-size: 14px; color: var(--text-muted); margin-top: 6px;">
          We build in the open and listen closely. Here is where FewFeww is headed.
        </p>
      </div>

      <div style="display: flex; flex-direction: column; gap: 24px;">
        <!-- Group 1: In Development -->
        <div>
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
            <span style="width: 10px; height: 10px; border-radius: 50%; background: var(--success);"></span>
            <span style="font-size: 13px; font-weight: 700; color: var(--text-primary); text-transform: uppercase; letter-spacing: 0.05em;">Targeting December 2026</span>
            <span class="badge badge-green" style="font-size: 10px;">IN DEVELOPMENT</span>
          </div>

          <div style="display: flex; flex-direction: column; gap: 10px;">
            <div class="card" style="padding: 14px 18px;">
              <div style="font-weight: 600; font-size: 14px; color: var(--text-primary);">📱 React & Native iOS/Android Mobile Apps</div>
              <div style="font-size: 12.5px; color: var(--text-muted); margin-top: 4px;">
                FewFeww in your pocket with native push notifications, offline local SQLite cache, and widget support.
              </div>
            </div>

            <div class="card" style="padding: 14px 18px;">
              <div style="font-weight: 600; font-size: 14px; color: var(--text-primary);">🎙️ Real-time Streaming Voice Transcriptions</div>
              <div style="font-size: 12.5px; color: var(--text-muted); margin-top: 4px;">
                Speak freely in English or Hinglish; automatic entity parsing and 5-stage ladder assignment.
              </div>
            </div>
          </div>
        </div>

        <!-- Group 2: Planned -->
        <div>
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
            <span style="width: 10px; height: 10px; border-radius: 50%; background: var(--brand-accent);"></span>
            <span style="font-size: 13px; font-weight: 700; color: var(--text-primary); text-transform: uppercase; letter-spacing: 0.05em;">Next Quarter</span>
            <span class="badge badge-blue" style="font-size: 10px;">PLANNED</span>
          </div>

          <div style="display: flex; flex-direction: column; gap: 10px;">
            <div class="card" style="padding: 14px 18px;">
              <div style="font-weight: 600; font-size: 14px; color: var(--text-primary);">👥 WhatsApp Group Direct Bot Integration</div>
              <div style="font-size: 12.5px; color: var(--text-muted); margin-top: 4px;">
                Add @FewFewwBot into family and team group chats for automated consensus and nudge dispatch.
              </div>
            </div>

            <div class="card" style="padding: 14px 18px;">
              <div style="font-weight: 600; font-size: 14px; color: var(--text-primary);">📑 Notion & Google Docs 2-Way Sync</div>
              <div style="font-size: 12.5px; color: var(--text-muted); margin-top: 4px;">
                Sync your FewFeww notes workspace directly with Notion databases and Google Drive docs.
              </div>
            </div>
          </div>
        </div>

        <!-- Group 3: Exploring -->
        <div>
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
            <span style="width: 10px; height: 10px; border-radius: 50%; background: var(--warning);"></span>
            <span style="font-size: 13px; font-weight: 700; color: var(--text-primary); text-transform: uppercase; letter-spacing: 0.05em;">Coming After</span>
            <span class="badge badge-amber" style="font-size: 10px;">EXPLORING</span>
          </div>

          <div style="display: flex; flex-direction: column; gap: 10px;">
            <div class="card" style="padding: 14px 18px;">
              <div style="font-weight: 600; font-size: 14px; color: var(--text-primary);">✉️ Personal Inbound Email Forwarding</div>
              <div style="font-size: 12.5px; color: var(--text-muted); margin-top: 4px;">
                Forward travel tickets, invoices, or tasks to tasks@fewfeww.com to parse into reminders automatically.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
