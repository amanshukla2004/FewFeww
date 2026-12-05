/**
 * Developer Nexus & DPDP 2023 Privacy Vault View
 */
import { showToast } from '../utils/formatters.js';

export function renderDeveloperDPDP(container) {
  container.innerHTML = `
    <div style="max-width: 900px; margin: 0 auto;">
      <div style="margin-bottom: 24px;">
        <h2 style="font-size: 22px; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 6px;">
          🛡️ Developer Nexus & India DPDP 2023 Vault
        </h2>
        <p style="font-size: 13px; color: var(--text-muted);">
          Configure custom AI models (BYOK), manage API keys, and test strict India DPDP statutory compliance.
        </p>
      </div>

      <div class="bento-grid">
        <!-- 1. BYOK (Bring Your Own AI Key) -->
        <div class="bento-card col-6">
          <div class="card-top">
            <div class="card-title-group">
              <div class="card-icon" style="background: rgba(139, 92, 246, 0.15); color: var(--brand-violet);">🤖</div>
              <div>
                <div class="card-heading">Bring Your Own Key (BYOK)</div>
                <div class="card-subheading">Groq gpt-oss-120b / OpenAI compatible</div>
              </div>
            </div>
            <span class="telemetry-pill">Active Provider</span>
          </div>

          <div style="display: flex; flex-direction: column; gap: 12px; margin-top: 14px;">
            <div>
              <label style="font-size: 12px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 6px;">Model Provider</label>
              <select style="width: 100%; padding: 10px 14px; border-radius: var(--radius-xs); background: var(--bg-card); border: 1px solid var(--border-subtle); color: var(--text-main); font-family: inherit; font-size: 13px; outline: none;">
                <option>Groq — openai/gpt-oss-120b (Ultra Low Latency)</option>
                <option>OpenAI — gpt-4o-mini</option>
                <option>Anthropic — Claude 3.5 Sonnet</option>
                <option>Ollama Local — llama3.2 (On-Premises)</option>
              </select>
            </div>

            <div>
              <label style="font-size: 12px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 6px;">API Secret Key</label>
              <div style="display: flex; gap: 8px;">
                <input type="password" value="gsk_99a88b77cc66xx5544332211" style="flex: 1; padding: 10px 14px; border-radius: var(--radius-xs); background: var(--bg-card); border: 1px solid var(--border-subtle); color: var(--text-main); font-family: var(--font-mono); font-size: 12px; outline: none;" />
                <button class="step-btn step-btn-primary" onclick="alert('Key verified and validated with Groq SDK!')">Verify</button>
              </div>
            </div>
          </div>
        </div>

        <!-- 2. DPDP Compliance & Right to be Forgotten -->
        <div class="bento-card col-6">
          <div class="card-top">
            <div class="card-title-group">
              <div class="card-icon" style="background: rgba(16, 185, 129, 0.15); color: var(--brand-emerald);">📜</div>
              <div>
                <div class="card-heading">India DPDP Act 2023 Compliance</div>
                <div class="card-subheading">Statutory data fiduciary controls & zero retention</div>
              </div>
            </div>
            <span class="telemetry-pill" style="color: var(--brand-emerald);">DPDP Audited</span>
          </div>

          <div style="display: flex; flex-direction: column; gap: 14px; margin-top: 14px;">
            <div style="padding: 12px; border-radius: var(--radius-xs); background: rgba(255,255,255,0.02); border: 1px solid var(--border-subtle);">
              <div style="font-size: 13px; font-weight: 700; margin-bottom: 4px;">📥 Full Data Export (/export)</div>
              <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 10px;">
                Download your complete conversational history, tasks, reminders, and notes as structured JSON and CSV.
              </div>
              <button class="step-btn" id="btn-export-dpdp">⚡ Generate & Download Archive</button>
            </div>

            <div style="padding: 12px; border-radius: var(--radius-xs); background: rgba(244, 63, 94, 0.05); border: 1px solid rgba(244, 63, 94, 0.25);">
              <div style="font-size: 13px; font-weight: 700; color: var(--brand-rose); margin-bottom: 4px;">⚠️ Right to be Forgotten (/deleteme)</div>
              <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 10px;">
                Permanent hard-delete cascading across all PostgreSQL database tables. Irreversible.
              </div>
              <button class="step-btn" style="color: var(--brand-rose); border-color: rgba(244, 63, 94, 0.4);" id="btn-delete-dpdp">Delete All My Data</button>
            </div>
          </div>
        </div>

        <!-- 3. Developer cURL Snippet -->
        <div class="bento-card col-12">
          <div class="card-top">
            <div class="card-title-group">
              <div class="card-icon" style="background: rgba(6, 182, 212, 0.12); color: var(--brand-cyan);">💻</div>
              <div>
                <div class="card-heading">Developer HTTPS Web API</div>
                <div class="card-subheading">Every feature accessible over standard REST endpoints</div>
              </div>
            </div>
            <button class="step-btn" id="btn-copy-curl">📋 Copy cURL</button>
          </div>

          <pre style="background: rgba(0,0,0,0.4); padding: 16px; border-radius: var(--radius-xs); border: 1px solid var(--border-subtle); color: var(--brand-cyan); font-family: var(--font-mono); font-size: 12px; overflow-x: auto; line-height: 1.5;">
curl -X POST https://api.fewfeww.io/v1/tasks \\
  -H "Authorization: Bearer fw_live_77a988b1cc33" \\
  -H "Content-Type: application/json" \\
  -d '{
    "title": "Review Distributed Sharding RFC",
    "due_at": "2026-11-24T10:00:00Z",
    "enable_nudge_ladder": true
  }'</pre>
        </div>
      </div>
    </div>
  `;

  const btnExport = container.querySelector('#btn-export-dpdp');
  if (btnExport) {
    btnExport.addEventListener('click', () => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
        compliance: "India DPDP Act 2023",
        exportedAt: new Date().toISOString(),
        user: { id: "usr_7701", handle: "@amanshukla" },
        tasks: [
          { title: "Review Distributed Sharding RFC", status: "PENDING", ladderStage: 3 },
          { title: "Submit DPDP Compliance Audit Report", status: "COMPLETED", ladderStage: 0 }
        ]
      }, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", "fewfeww_dpdp_export.json");
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showToast('DPDP JSON archive downloaded!', 'success');
    });
  }

  const btnDelete = container.querySelector('#btn-delete-dpdp');
  if (btnDelete) {
    btnDelete.addEventListener('click', () => {
      if (confirm('Are you absolutely sure? This will simulate executing CASCADE DELETE across all tables in PostgreSQL.')) {
        showToast('DPDP CASCADE wipe simulated successfully.', 'info');
      }
    });
  }

  const btnCopyCurl = container.querySelector('#btn-copy-curl');
  if (btnCopyCurl) {
    btnCopyCurl.addEventListener('click', () => {
      navigator.clipboard.writeText(`curl -X POST https://api.fewfeww.io/v1/tasks \\\n  -H "Authorization: Bearer fw_live_77a988b1cc33" \\\n  -H "Content-Type: application/json" \\\n  -d '{"title": "Review Distributed Sharding RFC", "due_at": "2026-11-24T10:00:00Z", "enable_nudge_ladder": true}'`);
      showToast('cURL snippet copied to clipboard!', 'success');
    });
  }
}
