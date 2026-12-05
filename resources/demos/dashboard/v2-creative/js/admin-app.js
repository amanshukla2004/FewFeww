/**
 * FewFeww Admin Console Controller
 * Engineered to Things 3 and Apple Human Interface Standards:
 * - 2-Tier RBAC: Superadmin vs Support Staff
 * - Global AI Voice Escalation Emergency Kill Switch (Twilio Halt)
 * - Zero-Knowledge Personal Task Masking
 * - India DPDP Act 2023 24-Hour Erasure Verification Queue
 * - Real-time Stage 1-5 Escalation Dispatch Telemetry
 * - Tamper-evident Administrative Audit Trail
 */

import { icons } from './icons.js';

// Initial Mock Ops Data
const ADMIN_INITIAL_STATE = {
  currentRole: 'superadmin', // 'superadmin' | 'support_staff'
  voiceKillSwitchHalted: false,
  activeTab: 'overview', // 'overview', 'users', 'telemetry', 'dpdp', 'channels', 'rbac', 'audit'

  // Users Directory
  users: [
    {
      id: 'usr-1',
      name: 'Aman Sharma',
      email: 'aman@fewfeww.ai',
      phone: '+91 98765 43210',
      channels: { telegram: true, whatsapp: true, voice: true },
      tier: 'Pro Workspace',
      status: 'active',
      activeLadders: 2,
      highestStage: 3,
      maskedTaskSample: '•••••••••••••••••••••••••••••••• (Encrypted under DPDP 2023)',
      joined: 'Nov 12, 2026'
    },
    {
      id: 'usr-2',
      name: 'Rohan Sharma',
      email: 'rohan.s@vectorcloud.io',
      phone: '+91 98765 11223',
      channels: { telegram: true, whatsapp: true, voice: false },
      tier: 'Basic',
      status: 'active',
      activeLadders: 1,
      highestStage: 1,
      maskedTaskSample: '•••••••••••••••••••••••• (Encrypted under DPDP 2023)',
      joined: 'Nov 18, 2026'
    },
    {
      id: 'usr-3',
      name: 'Priya Patel',
      email: 'priya.p@fintechdelhi.in',
      phone: '+91 98112 33445',
      channels: { telegram: true, whatsapp: true, voice: true },
      tier: 'Pro Workspace',
      status: 'active',
      activeLadders: 0,
      highestStage: 0,
      maskedTaskSample: '•••••••••••••••• (Encrypted under DPDP 2023)',
      joined: 'Nov 20, 2026'
    },
    {
      id: 'usr-4',
      name: 'Vikram Mehta',
      email: 'vikram.mehta@algo.dev',
      phone: '+91 97223 44556',
      channels: { telegram: false, whatsapp: true, voice: false },
      tier: 'Basic',
      status: 'frozen',
      activeLadders: 0,
      highestStage: 0,
      maskedTaskSample: '•••••••••••••••••••••••• (Encrypted under DPDP 2023)',
      joined: 'Nov 21, 2026'
    }
  ],

  // DPDP 2023 24-Hour Erasure Queue
  dpdpQueue: [
    {
      id: 'dpdp-req-101',
      userId: 'usr-4',
      userName: 'Vikram Mehta',
      userEmail: 'vikram.mehta@algo.dev',
      type: 'Right to Erasure (/deleteme)',
      requestedAt: 'Today, 09:30 AM',
      graceRemaining: '15 hours 48 mins',
      status: 'Pending Verification',
      scope: 'Hard delete users, reminders, habit_logs, chat_messages'
    },
    {
      id: 'dpdp-req-102',
      userId: 'usr-2',
      userName: 'Rohan Sharma',
      userEmail: 'rohan.s@vectorcloud.io',
      type: 'Data Portability (/export JSON)',
      requestedAt: 'Yesterday, 04:15 PM',
      graceRemaining: 'Ready for Dispatch',
      status: 'Approved & Sent',
      scope: 'Streaming export of all tasks & habit metrics'
    }
  ],

  // Telemetry Dispatch Stream
  telemetryStream: [
    { id: 'tel-1', time: '17:34:10', stage: 1, user: 'Aman Sharma', channel: 'Telegram Whisper', status: 'Delivered', latency: '42ms' },
    { id: 'tel-2', time: '17:32:04', stage: 2, user: 'Aman Sharma', channel: 'WhatsApp Ping', status: 'Delivered', latency: '86ms' },
    { id: 'tel-3', time: '17:28:19', stage: 3, user: 'Aman Sharma', channel: 'Friction Reducer Micro-steps', status: 'Delivered', latency: '65ms' },
    { id: 'tel-4', time: '16:45:00', stage: 4, user: 'Priya Patel', channel: 'Twilio Automated Voice Call', status: 'Completed (1m 14s)', latency: '120ms' },
    { id: 'tel-5', time: '16:12:33', stage: 5, user: 'Rohan Sharma', channel: 'Peer Circle Escalation', status: 'Skipped (Personal Privacy Lock Active)', latency: '12ms' }
  ],

  // Audit Log
  auditLogs: [
    { id: 'aud-1', admin: 'Root Admin', action: 'SYSTEM_BOOTSTRAP', target: 'System Controls', details: 'Initialized 2-Tier RBAC & Zero-Knowledge policy', time: 'Today, 14:00' },
    { id: 'aud-2', admin: 'Support Lead', action: 'USER_FREEZE', target: 'usr-4 (Vikram Mehta)', details: 'Account frozen pending DPDP verification', time: 'Today, 15:30' }
  ]
};

class AdminApp {
  constructor() {
    this.state = ADMIN_INITIAL_STATE;
    this.init();
  }

  init() {
    this.render();
  }

  escape(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  render() {
    this.renderTopBar();
    this.renderSidebar();
    this.renderCanvas();
  }

  // ==========================================
  // TOP BAR (With Global Voice Kill Switch & Role Switcher)
  // ==========================================
  renderTopBar() {
    const topBarEl = document.getElementById('admin-top-bar');
    if (!topBarEl) return;

    const isHalted = this.state.voiceKillSwitchHalted;
    const isSuperadmin = this.state.currentRole === 'superadmin';

    topBarEl.innerHTML = `
      <div class="admin-brand">
        <span class="brand-dot" style="background: var(--t3-red); box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.2);"></span>
        <span class="brand-name">FewFeww Ops Console</span>
        <span class="admin-badge">Admin & Compliance</span>
      </div>

      <div class="admin-header-actions">
        <!-- GLOBAL VOICE ESCALATION EMERGENCY KILL SWITCH -->
        <button
          class="killswitch-button ${isHalted ? 'halted' : 'armed'}"
          id="btn-voice-killswitch"
          onclick="window.adminApp.toggleVoiceKillSwitch()"
          title="${isSuperadmin ? 'Toggle global Twilio automated voice call kill switch' : 'Requires Superadmin role'}"
        >
          <span style="display: flex; align-items: center;">${icons.phoneCall(16)}</span>
          <span>${isHalted ? 'EMERGENCY: ALL VOICE CALLS HALTED' : 'Twilio Voice Engine: Armed'}</span>
        </button>

        <!-- ROLE SWITCHER (Superadmin vs Support Staff) -->
        <div class="role-switcher-box">
          <span style="color: var(--t3-text-tertiary);">${icons.shield(14)}</span>
          <select id="select-admin-role" onchange="window.adminApp.switchRole(this.value)">
            <option value="superadmin" ${this.state.currentRole === 'superadmin' ? 'selected' : ''}>Role: Superadmin (Full Access)</option>
            <option value="support_staff" ${this.state.currentRole === 'support_staff' ? 'selected' : ''}>Role: Support Staff (Limited)</option>
          </select>
        </div>

        <!-- LINK BACK TO USER WORKSPACE -->
        <a href="index.html" class="btn btn-secondary" style="font-size: 12px; text-decoration: none;">
          ${icons.chevronRight(13)}
          <span>User Workspace</span>
        </a>
      </div>
    `;
  }

  // ==========================================
  // SIDEBAR NAVIGATION
  // ==========================================
  renderSidebar() {
    const sidebarEl = document.getElementById('admin-sidebar');
    if (!sidebarEl) return;

    const tab = this.state.activeTab;
    const pendingDPDPCount = this.state.dpdpQueue.filter(q => q.status.includes('Pending')).length;

    sidebarEl.innerHTML = `
      <div class="sidebar-section-title">Admin Operations</div>
      <ul class="sidebar-nav">
        <li class="nav-item ${tab === 'overview' ? 'active' : ''}" onclick="window.adminApp.setTab('overview')">
          <div class="nav-item-left">
            <span class="nav-icon" style="color: var(--t3-gold);">${icons.today(18)}</span>
            <span>Ops Cockpit</span>
          </div>
        </li>

        <li class="nav-item ${tab === 'users' ? 'active' : ''}" onclick="window.adminApp.setTab('users')">
          <div class="nav-item-left">
            <span class="nav-icon" style="color: var(--t3-blue);">${icons.user(18)}</span>
            <span>User Directory</span>
          </div>
          <span class="nav-badge">${this.state.users.length}</span>
        </li>

        <li class="nav-item ${tab === 'telemetry' ? 'active' : ''}" onclick="window.adminApp.setTab('telemetry')">
          <div class="nav-item-left">
            <span class="nav-icon" style="color: var(--ladder-4);">${icons.ladder(18)}</span>
            <span>Ladder Telemetry</span>
          </div>
          <span class="nav-badge" style="background: rgba(16, 185, 129, 0.12); color: var(--t3-green);">Live</span>
        </li>

        <li class="nav-item ${tab === 'dpdp' ? 'active' : ''}" onclick="window.adminApp.setTab('dpdp')">
          <div class="nav-item-left">
            <span class="nav-icon" style="color: var(--t3-green);">${icons.shield(18)}</span>
            <span>DPDP 2023 Desk</span>
          </div>
          ${pendingDPDPCount > 0 ? `<span class="nav-badge" style="background: rgba(245, 158, 11, 0.14); color: #d97706;">${pendingDPDPCount} pending</span>` : ''}
        </li>

        <li class="nav-item ${tab === 'channels' ? 'active' : ''}" onclick="window.adminApp.setTab('channels')">
          <div class="nav-item-left">
            <span class="nav-icon" style="color: var(--t3-indigo);">${icons.chat(18)}</span>
            <span>Channels & Webhooks</span>
          </div>
        </li>
      </ul>

      <div class="sidebar-section-title">Governance & Security</div>
      <ul class="sidebar-nav">
        <li class="nav-item ${tab === 'rbac' ? 'active' : ''}" onclick="window.adminApp.setTab('rbac')">
          <div class="nav-item-left">
            <span class="nav-icon" style="color: var(--t3-purple);">${icons.key(18)}</span>
            <span>Permission Matrix</span>
          </div>
        </li>

        <li class="nav-item ${tab === 'audit' ? 'active' : ''}" onclick="window.adminApp.setTab('audit')">
          <div class="nav-item-left">
            <span class="nav-icon" style="color: var(--t3-text-secondary);">${icons.fileText(18)}</span>
            <span>Audit Trail</span>
          </div>
        </li>
      </ul>

      <!-- Bottom Admin Profile Widget -->
      <div class="sidebar-user-card" style="margin-top: auto;">
        <div class="sidebar-user-pill">
          <div class="sidebar-user-left">
            <div class="sidebar-user-avatar" style="background: var(--t3-red);">
              OP
              <span class="sidebar-user-online-dot"></span>
            </div>
            <div>
              <div class="sidebar-user-name">FewFeww Ops Console</div>
              <div class="sidebar-user-tier" style="color: ${this.state.currentRole === 'superadmin' ? 'var(--t3-red)' : 'var(--t3-blue)'};">
                ${this.state.currentRole.toUpperCase()}
              </div>
            </div>
          </div>
          <button class="btn-icon" onclick="window.adminApp.toggleTheme()" title="Toggle Theme">
            ${document.documentElement.getAttribute('data-theme') === 'dark' ? icons.sun(16) : icons.moon(16)}
          </button>
        </div>
      </div>
    `;
  }

  // ==========================================
  // CANVAS ROUTER
  // ==========================================
  renderCanvas() {
    const canvasEl = document.getElementById('admin-canvas');
    if (!canvasEl) return;

    switch (this.state.activeTab) {
      case 'overview':
        this.renderOverviewTab(canvasEl);
        break;
      case 'users':
        this.renderUsersTab(canvasEl);
        break;
      case 'telemetry':
        this.renderTelemetryTab(canvasEl);
        break;
      case 'dpdp':
        this.renderDPDPTab(canvasEl);
        break;
      case 'channels':
        this.renderChannelsTab(canvasEl);
        break;
      case 'rbac':
        this.renderRBACTab(canvasEl);
        break;
      case 'audit':
        this.renderAuditTab(canvasEl);
        break;
      default:
        this.renderOverviewTab(canvasEl);
        break;
    }
  }

  setTab(tab) {
    this.state.activeTab = tab;
    this.render();
  }

  switchRole(role) {
    this.state.currentRole = role;
    this.logAudit('ROLE_SWITCH', `Switched active administrative view to ${role.toUpperCase()}`);
    this.render();
  }

  toggleVoiceKillSwitch() {
    if (this.state.currentRole !== 'superadmin') {
      alert('PERMISSION DENIED: Only a Superadmin can activate or deactivate the Global AI Voice Escalation Kill Switch.');
      return;
    }

    this.state.voiceKillSwitchHalted = !this.state.voiceKillSwitchHalted;
    const action = this.state.voiceKillSwitchHalted ? 'VOICE_KILLSWITCH_ACTIVATED' : 'VOICE_KILLSWITCH_DEACTIVATED';
    this.logAudit(action, `Global Voice Escalation Halt state changed to: ${this.state.voiceKillSwitchHalted ? 'HALTED' : 'ARMED'}`);
    this.render();
  }

  logAudit(action, details) {
    this.state.auditLogs.unshift({
      id: 'aud-' + Date.now(),
      admin: this.state.currentRole === 'superadmin' ? 'Superadmin' : 'Support Staff',
      action,
      target: 'System',
      details,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
  }

  // ==========================================
  // TAB 1: OPS COCKPIT
  // ==========================================
  renderOverviewTab(canvasEl) {
    const isHalted = this.state.voiceKillSwitchHalted;
    canvasEl.innerHTML = `
      <div class="canvas-container">
        <div class="canvas-header" style="margin-bottom: 20px;">
          <div class="canvas-title-group">
            <h1 class="canvas-title">Ops Cockpit & Health</h1>
            <div class="canvas-subtitle">Real-time telemetry across accounts, 5-stage ladders, Twilio voice dispatch, and India DPDP queue.</div>
          </div>
          <div style="display: flex; gap: 10px;">
            <button class="btn btn-secondary" onclick="window.adminApp.render()">
              ${icons.play(13)}
              <span>Refresh Metrics</span>
            </button>
          </div>
        </div>

        <!-- EMERGENCY KILL SWITCH CALLOUT IF HALTED -->
        ${isHalted ? `
          <div style="background: rgba(239, 68, 68, 0.12); border: 1.5px solid #ef4444; border-radius: var(--radius-md); padding: 14px 18px; margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 12px;">
              <span style="color: #ef4444;">${icons.alertTriangle(24)}</span>
              <div>
                <div style="font-weight: 700; font-size: 14px; color: #ef4444;">CRITICAL: Global Voice Escalation Kill Switch Active</div>
                <div style="font-size: 12px; color: var(--t3-text-secondary); margin-top: 2px;">
                  All outbound Twilio telephone calls across Stage 4 are halted. Inbound reminders will escalate to web push only.
                </div>
              </div>
            </div>
            ${this.state.currentRole === 'superadmin' ? `
              <button class="btn btn-primary" style="background: #10b981; border-color: #10b981;" onclick="window.adminApp.toggleVoiceKillSwitch()">Resume Voice Engine</button>
            ` : '<span class="status-pill warning">Superadmin action required to resume</span>'}
          </div>
        ` : ''}

        <!-- Top Metrics Grid -->
        <div class="t3-stats-grid">
          <div class="t3-stat-card">
            <div class="stat-card-header">
              <span class="stat-label">ACTIVE USERS</span>
              <span style="color: var(--t3-blue);">${icons.user(16)}</span>
            </div>
            <div class="stat-value">${this.state.users.length}</div>
            <div class="stat-sub">3 Pro Workspace • 1 Basic</div>
          </div>

          <div class="t3-stat-card">
            <div class="stat-card-header">
              <span class="stat-label">TWILIO VOICE MINUTES TODAY</span>
              <span style="color: ${isHalted ? 'var(--t3-red)' : 'var(--ladder-4)'};">${icons.phoneCall(16)}</span>
            </div>
            <div class="stat-value">${isHalted ? '0 min (HALTED)' : '18.4 mins'}</div>
            <div class="stat-sub">Carrier cost: ₹42.80 • 100% connect SLA</div>
          </div>

          <div class="t3-stat-card">
            <div class="stat-card-header">
              <span class="stat-label">ACTIVE 5-STAGE LADDERS</span>
              <span style="color: var(--ladder-3);">${icons.ladder(16)}</span>
            </div>
            <div class="stat-value">3 Active</div>
            <div class="stat-sub">1 on Stage 3 • 2 on Stage 1 Whisper</div>
          </div>

          <div class="t3-stat-card">
            <div class="stat-card-header">
              <span class="stat-label">DPDP VERIFICATION QUEUE</span>
              <span style="color: var(--t3-green);">${icons.shield(16)}</span>
            </div>
            <div class="stat-value">1 Pending</div>
            <div class="stat-sub">24h grace window active</div>
          </div>
        </div>

        <!-- Recent Ladder Telemetry Preview -->
        <div class="ladder-flow-card" style="margin-top: 14px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <div>
              <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--t3-text-tertiary);">LIVE ESCALATION DISPATCH TELEMETRY</span>
              <div style="font-size: 12.5px; color: var(--t3-text-secondary); margin-top: 2px;">Real-time dispatch across Telegram, WhatsApp, and Twilio</div>
            </div>
            <button class="btn btn-ghost" style="font-size: 11px;" onclick="window.adminApp.setTab('telemetry')">View Telemetry Hub →</button>
          </div>
          <div class="telemetry-stream-box">
            ${this.state.telemetryStream.slice(0, 3).map(tel => `
              <div class="telemetry-event-row">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <span class="task-pill task-pill-stage stage-${tel.stage}">Stage ${tel.stage}</span>
                  <div>
                    <div style="font-weight: 600; font-size: 13px;">${this.escape(tel.user)} — ${this.escape(tel.channel)}</div>
                    <div style="font-size: 11px; color: var(--t3-text-secondary);">${tel.status} • Latency: ${tel.latency}</div>
                  </div>
                </div>
                <span style="font-size: 11.5px; color: var(--t3-text-tertiary);">${tel.time}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // ==========================================
  // TAB 2: USER DIRECTORY (Zero-Knowledge Masked)
  // ==========================================
  renderUsersTab(canvasEl) {
    const isSuperadmin = this.state.currentRole === 'superadmin';

    canvasEl.innerHTML = `
      <div class="canvas-container">
        <div class="canvas-header" style="margin-bottom: 16px;">
          <div class="canvas-title-group">
            <div class="canvas-title-row">
              <span class="canvas-header-icon" style="color: var(--t3-blue);">${icons.user(26)}</span>
              <h1 class="canvas-title">User Directory & Accounts</h1>
            </div>
            <div class="canvas-subtitle">Zero-knowledge inspection: Task text is cryptographically masked. Admins inspect channel health & escalation state.</div>
          </div>
        </div>

        <!-- Privacy Shield Guarantee Banner -->
        <div style="background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.25); border-radius: var(--radius-sm); padding: 10px 14px; margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
          <span style="color: var(--t3-green);">${icons.shield(18)}</span>
          <span style="font-size: 12.5px; color: var(--t3-text-secondary);">
            <b>DPDP 2023 Policy Enforced:</b> Personal task plaintext and audio voice memos are permanently masked from all administrative views.
          </span>
        </div>

        <div class="ops-table-container">
          <table class="ops-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Channels</th>
                <th>Plan Tier</th>
                <th>Active Ladder</th>
                <th>Masked Task Sample</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${this.state.users.map(u => `
                <tr>
                  <td>
                    <div style="font-weight: 600;">${this.escape(u.name)}</div>
                    <div style="font-size: 11px; color: var(--t3-text-secondary);">${u.email} • ${u.phone}</div>
                  </td>
                  <td>
                    <div style="display: flex; gap: 4px;">
                      <span class="status-pill ${u.channels.telegram ? 'active' : 'neutral'}">TG</span>
                      <span class="status-pill ${u.channels.whatsapp ? 'active' : 'neutral'}">WA</span>
                      <span class="status-pill ${u.channels.voice ? 'active' : 'neutral'}">Voice</span>
                    </div>
                  </td>
                  <td><span class="task-pill task-pill-project">${u.tier}</span></td>
                  <td>
                    ${u.activeLadders > 0
                      ? `<span class="task-pill task-pill-stage stage-${u.highestStage}">Stage ${u.highestStage} active</span>`
                      : '<span style="color: var(--t3-text-tertiary); font-size: 12px;">Idle</span>'
                    }
                  </td>
                  <td>
                    <span class="masked-data" title="Cryptographically masked per India DPDP 2023">${u.maskedTaskSample}</span>
                  </td>
                  <td>
                    <span class="status-pill ${u.status === 'active' ? 'active' : 'danger'}">${u.status.toUpperCase()}</span>
                  </td>
                  <td>
                    <div style="display: flex; gap: 6px;">
                      <button class="btn btn-secondary" style="font-size: 11px; padding: 4px 8px;" onclick="window.adminApp.toggleUserStatus('${u.id}')">
                        ${u.status === 'active' ? 'Freeze' : 'Unfreeze'}
                      </button>
                      <button class="btn btn-secondary" style="font-size: 11px; padding: 4px 8px;" onclick="window.adminApp.inspectUserMetadata('${u.id}')">
                        Inspect
                      </button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  toggleUserStatus(userId) {
    const user = this.state.users.find(u => u.id === userId);
    if (!user) return;

    user.status = user.status === 'active' ? 'frozen' : 'active';
    this.logAudit('USER_STATUS_CHANGE', `Toggled ${user.name} (${user.id}) status to ${user.status.toUpperCase()}`);
    this.render();
  }

  inspectUserMetadata(userId) {
    const user = this.state.users.find(u => u.id === userId);
    if (!user) return;

    this.openModal(`
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <h2 style="font-size: 16px; font-weight: 700;">User Inspection: ${this.escape(user.name)}</h2>
          <button class="btn-icon" onclick="window.adminApp.closeModal()">${icons.close(16)}</button>
        </div>

        <div style="font-size: 13px; line-height: 1.6; background: var(--t3-bg-subtle); padding: 14px; border-radius: var(--radius-sm); border: 1px solid var(--t3-border);">
          <div><b>Account ID:</b> <code>${user.id}</code></div>
          <div><b>Verified Phone:</b> ${user.phone}</div>
          <div><b>Subscription:</b> ${user.tier}</div>
          <div><b>Active Escalations:</b> ${user.activeLadders}</div>
          <div style="margin-top: 8px;">
            <b>Personal Task Privacy:</b>
            <div class="masked-data" style="display: block; margin-top: 4px; padding: 8px;">
              [Zero-Knowledge Policy] Personal tasks are hashed using user client-side entropy. Admins cannot unmask plaintext.
            </div>
          </div>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 8px;">
          <button class="btn btn-secondary" onclick="window.adminApp.closeModal()">Close</button>
          <button class="btn btn-primary" onclick="alert('Sent gentle system health ping to user channels'); window.adminApp.closeModal();">Ping User Channels</button>
        </div>
      </div>
    `);
  }

  // ==========================================
  // TAB 3: LADDER & VOICE TELEMETRY
  // ==========================================
  renderTelemetryTab(canvasEl) {
    canvasEl.innerHTML = `
      <div class="canvas-container">
        <div class="canvas-header" style="margin-bottom: 16px;">
          <div class="canvas-title-group">
            <div class="canvas-title-row">
              <span class="canvas-header-icon" style="color: var(--ladder-4);">${icons.ladder(26)}</span>
              <h1 class="canvas-title">5-Stage Ladder Telemetry</h1>
            </div>
            <div class="canvas-subtitle">Real-time dispatch pipeline. Track Stage 1 Whispers, Stage 2 Bot DMs, Stage 3 Friction Reducers, and Stage 4 Twilio Calls.</div>
          </div>
          <div style="display: flex; gap: 8px;">
            <button class="btn btn-secondary" onclick="window.adminApp.restartBackgroundEngines()">
              ${icons.refresh(13)}
              <span>Restart Poller & Reaper</span>
            </button>
            <button class="btn btn-primary" onclick="window.adminApp.simulateManualDispatch()">
              ${icons.play(13)}
              <span>Simulate Dispatch Event</span>
            </button>
          </div>
        </div>

        <div class="ops-table-container">
          <table class="ops-table">
            <thead>
              <tr>
                <th>Time (IST)</th>
                <th>Stage</th>
                <th>Target User</th>
                <th>Dispatch Channel</th>
                <th>Delivery Status</th>
                <th>Carrier Latency</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${this.state.telemetryStream.map(t => `
                <tr>
                  <td><code>${t.time}</code></td>
                  <td><span class="task-pill task-pill-stage stage-${t.stage}">Stage ${t.stage}</span></td>
                  <td style="font-weight: 600;">${this.escape(t.user)}</td>
                  <td>${this.escape(t.channel)}</td>
                  <td>
                    <span class="status-pill ${t.status.includes('Completed') || t.status.includes('Delivered') ? 'active' : 'warning'}">
                      ${t.status}
                    </span>
                  </td>
                  <td>${t.latency}</td>
                  <td>
                    <button class="btn btn-secondary" style="font-size: 11px; padding: 2px 6px;" onclick="alert('Retried webhook dispatch')">Retry</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  simulateManualDispatch() {
    this.state.telemetryStream.unshift({
      id: 'tel-' + Date.now(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      stage: 4,
      user: 'Aman Sharma',
      channel: 'Twilio Outbound Phone Call',
      status: 'Dispatch Queued',
      latency: '38ms'
    });
    this.render();
  }

  restartBackgroundEngines() {
    this.state.auditLogs.unshift({
      id: 'aud-' + Date.now(),
      admin: this.state.currentRole === 'superadmin' ? 'Superadmin' : 'Support Staff',
      action: 'ENGINE_RESTART',
      target: 'Telegram Poller & StuckJobReaper',
      details: 'Superadmin triggered on-demand poller health restart & queue sweep',
      time: 'Just now'
    });
    alert('✅ Background engines signaled:\n- Telegram dev poller offset resynchronized\n- StuckJobReaper cycle executed (0 stuck jobs)\n- Audit trail recorded.');
    this.render();
  }

  // ==========================================
  // TAB 4: INDIA DPDP 2023 COMPLIANCE DESK
  // ==========================================
  renderDPDPTab(canvasEl) {
    const isSuperadmin = this.state.currentRole === 'superadmin';

    canvasEl.innerHTML = `
      <div class="canvas-container">
        <div class="canvas-header" style="margin-bottom: 16px;">
          <div class="canvas-title-group">
            <div class="canvas-title-row">
              <span class="canvas-header-icon" style="color: var(--t3-green);">${icons.shield(26)}</span>
              <h1 class="canvas-title">India DPDP Act 2023 Compliance Desk</h1>
            </div>
            <div class="canvas-subtitle">Data Fiduciary operations: 24-hour verification queue for /deleteme Right to Erasure and data portability exports.</div>
          </div>
          <div>
            <button class="btn btn-secondary" onclick="window.adminApp.downloadComplianceCertificate()">
              ${icons.fileText(14)}
              <span>Download DPDP Audit Certificate</span>
            </button>
          </div>
        </div>

        <div class="ladder-flow-card" style="margin-bottom: 18px;">
          <div style="font-size: 13.5px; font-weight: 700; margin-bottom: 6px;">24-Hour Erasure Grace & Verification Queue</div>
          <p style="font-size: 12.5px; color: var(--t3-text-secondary); line-height: 1.5; margin-bottom: 14px;">
            Per India DPDP Act 2023 regulations, user erasure requests undergo compliance verification during a 24-hour grace window to prevent malicious takeovers, followed by permanent cryptographic hard deletion.
          </p>

          <div class="ops-table-container">
            <table class="ops-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>User</th>
                  <th>Request Type</th>
                  <th>Requested At</th>
                  <th>Grace Remaining</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${this.state.dpdpQueue.map(q => `
                  <tr>
                    <td><code>${q.id}</code></td>
                    <td>
                      <div style="font-weight: 600;">${this.escape(q.userName)}</div>
                      <div style="font-size: 11px; color: var(--t3-text-secondary);">${q.userEmail}</div>
                    </td>
                    <td><span class="task-pill task-pill-project">${q.type}</span></td>
                    <td>${q.requestedAt}</td>
                    <td><span class="dpdp-grace-badge">⏳ ${q.graceRemaining}</span></td>
                    <td>
                      <span class="status-pill ${q.status.includes('Approved') ? 'active' : 'warning'}">${q.status}</span>
                    </td>
                    <td>
                      ${q.status.includes('Pending') ? `
                        <button
                          class="btn btn-secondary"
                          style="font-size: 11px; color: var(--t3-red); border-color: rgba(239, 68, 68, 0.4);"
                          onclick="window.adminApp.verifyDPDPPurge('${q.id}')"
                          title="${isSuperadmin ? 'Authorize permanent cascade purge' : 'Requires Superadmin role'}"
                        >
                          Verify & Purge
                        </button>
                      ` : `
                        <span style="font-size: 11.5px; color: var(--t3-green); font-weight: 600;">✓ Processed</span>
                      `}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  verifyDPDPPurge(reqId) {
    if (this.state.currentRole !== 'superadmin') {
      alert('PERMISSION DENIED: India DPDP 2023 irreversible cascade hard deletes require Superadmin authorization.');
      return;
    }

    if (confirm(`Authorize immediate cascade purge for request ${reqId}? This will permanently wipe all user rows from Postgres.`)) {
      const item = this.state.dpdpQueue.find(q => q.id === reqId);
      if (item) {
        item.status = 'Approved & Purged (Receipt: sha256_9b82)';
        item.graceRemaining = 'Purged 0s';
      }
      this.logAudit('DPDP_PURGE_AUTHORIZED', `Authorized irreversible cascade hard delete for ${reqId}`);
      this.render();
    }
  }

  downloadComplianceCertificate() {
    alert('DPDP 2023 Compliance Certificate generated and downloaded (Cryptographic SHA-256 seal attached).');
  }

  // ==========================================
  // TAB 5: CHANNELS & INFRASTRUCTURE
  // ==========================================
  renderChannelsTab(canvasEl) {
    canvasEl.innerHTML = `
      <div class="canvas-container">
        <div class="canvas-header" style="margin-bottom: 16px;">
          <div class="canvas-title-group">
            <div class="canvas-title-row">
              <span class="canvas-header-icon" style="color: var(--t3-indigo);">${icons.chat(26)}</span>
              <h1 class="canvas-title">Channels & Webhook Infrastructure</h1>
            </div>
            <div class="canvas-subtitle">Monitor live latency across Telegram Bot, WhatsApp Cloud API, Twilio Voice, and Postgres SKIP LOCKED job scheduler.</div>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div class="ladder-flow-card" style="margin-bottom: 0;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <span style="font-weight: 700; font-size: 14px;">Telegram Bot Webhook (@FewFewwBot)</span>
              <span class="status-pill active">99.98% SLA</span>
            </div>
            <div style="font-size: 12px; color: var(--t3-text-secondary); margin-bottom: 10px;">
              Endpoint: <code>https://api.fewfeww.ai/v1/webhooks/telegram</code>
            </div>
            <div style="font-size: 12px;">Average latency: <b>42ms</b> • 64-byte inline callback limit verified</div>
          </div>

          <div class="ladder-flow-card" style="margin-bottom: 0;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <span style="font-weight: 700; font-size: 14px;">WhatsApp Cloud API</span>
              <span class="status-pill active">Operational</span>
            </div>
            <div style="font-size: 12px; color: var(--t3-text-secondary); margin-bottom: 10px;">
              Endpoint: <code>https://api.fewfeww.ai/v1/webhooks/whatsapp</code>
            </div>
            <div style="font-size: 12px;">Average latency: <b>86ms</b> • OGG Opus audio transcription active</div>
          </div>

          <div class="ladder-flow-card" style="margin-bottom: 0;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <span style="font-weight: 700; font-size: 14px;">Twilio Outbound Voice Calling</span>
              <span class="status-pill ${this.state.voiceKillSwitchHalted ? 'danger' : 'active'}">
                ${this.state.voiceKillSwitchHalted ? 'HALTED' : 'Armed'}
              </span>
            </div>
            <div style="font-size: 12px; color: var(--t3-text-secondary); margin-bottom: 10px;">
              ElevenLabs speech synthesis pipeline
            </div>
            <div style="font-size: 12px;">Carrier connect rate: <b>98.4%</b> • Retry timeout: 45s</div>
          </div>

          <div class="ladder-flow-card" style="margin-bottom: 0;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <span style="font-weight: 700; font-size: 14px;">Postgres 17 SKIP LOCKED Scheduler</span>
              <span class="status-pill active">Zero Redis</span>
            </div>
            <div style="font-size: 12px; color: var(--t3-text-secondary); margin-bottom: 10px;">
              Worker queue concurrency: 8 workers
            </div>
            <div style="font-size: 12px;">Polling cycle: <b>1.0s</b> • Dead letter queue: 0 rows</div>
          </div>
        </div>
      </div>
    `;
  }

  // ==========================================
  // TAB 6: RBAC PERMISSION MATRIX
  // ==========================================
  renderRBACTab(canvasEl) {
    const permissions = [
      { key: 'users:read', label: 'View User Directory & Channel Status', superadmin: true, support: true },
      { key: 'users:status_write', label: 'Freeze / Unfreeze Accounts', superadmin: true, support: true },
      { key: 'users:delete', label: 'Hard Delete User Accounts', superadmin: true, support: false },
      { key: 'tasks:inspect_metadata', label: 'Inspect Masked Task Metadata', superadmin: true, support: true },
      { key: 'tasks:unmask_plaintext', label: 'Reveal Raw Plaintext Tasks', superadmin: false, support: false, policy: 'Blocked by Zero-Knowledge Policy' },
      { key: 'nudge:voice_killswitch', label: 'Global Voice Escalation Kill Switch', superadmin: true, support: false },
      { key: 'nudge:manual_advance', label: 'Manually Advance / Snooze User Ladder', superadmin: true, support: true },
      { key: 'dpdp:approve_purge', label: 'Authorize DPDP Permanent Cascade Purge', superadmin: true, support: false },
      { key: 'finance:view_mrr', label: 'View Carrier Costs & Billing MRR', superadmin: true, support: false },
      { key: 'system:view_audit_logs', label: 'View Append-Only Audit Trail', superadmin: true, support: true }
    ];

    canvasEl.innerHTML = `
      <div class="canvas-container">
        <div class="canvas-header" style="margin-bottom: 16px;">
          <div class="canvas-title-group">
            <div class="canvas-title-row">
              <span class="canvas-header-icon" style="color: var(--t3-purple);">${icons.key(26)}</span>
              <h1 class="canvas-title">2-Tier Role & Permissions Matrix</h1>
            </div>
            <div class="canvas-subtitle">Operational authorization matrix enforcing separation of concerns between Superadmin and Support Staff.</div>
          </div>
        </div>

        <div class="matrix-card">
          <table class="ops-table">
            <thead>
              <tr>
                <th>Capability / Action</th>
                <th>Permission Key</th>
                <th style="text-align: center;">Superadmin</th>
                <th style="text-align: center;">Support Staff</th>
                <th>Enforcement Rule</th>
              </tr>
            </thead>
            <tbody>
              ${permissions.map(p => `
                <tr>
                  <td><b>${p.label}</b></td>
                  <td><code>${p.key}</code></td>
                  <td style="text-align: center;">
                    ${p.superadmin ? '<span style="color: var(--t3-green); font-weight: 700;">✓ Granted</span>' : '<span style="color: var(--t3-red); font-weight: 700;">✗ Denied</span>'}
                  </td>
                  <td style="text-align: center;">
                    ${p.support ? '<span style="color: var(--t3-green); font-weight: 700;">✓ Granted</span>' : '<span style="color: var(--t3-red); font-weight: 700;">✗ Denied</span>'}
                  </td>
                  <td>
                    ${p.policy ? `<span class="task-pill task-pill-stage stage-1">${p.policy}</span>` : '<span style="font-size: 11px; color: var(--t3-text-tertiary);">Standard RBAC</span>'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // ==========================================
  // TAB 7: IMMUTABLE AUDIT TRAIL
  // ==========================================
  renderAuditTab(canvasEl) {
    canvasEl.innerHTML = `
      <div class="canvas-container">
        <div class="canvas-header" style="margin-bottom: 16px;">
          <div class="canvas-title-group">
            <div class="canvas-title-row">
              <span class="canvas-header-icon" style="color: var(--t3-text-secondary);">${icons.fileText(26)}</span>
              <h1 class="canvas-title">Administrative Audit Trail</h1>
            </div>
            <div class="canvas-subtitle">Immutable append-only record of every administrative action, permission check, and killswitch execution.</div>
          </div>
        </div>

        <div class="ops-table-container">
          <table class="ops-table">
            <thead>
              <tr>
                <th>Log ID</th>
                <th>Timestamp</th>
                <th>Actor Role</th>
                <th>Action</th>
                <th>Target</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              ${this.state.auditLogs.map(l => `
                <tr>
                  <td><code>${l.id}</code></td>
                  <td>${l.time}</td>
                  <td><span class="task-pill task-pill-project">${l.admin}</span></td>
                  <td><b>${l.action}</b></td>
                  <td>${l.target}</td>
                  <td><span style="font-size: 12px; color: var(--t3-text-secondary);">${this.escape(l.details)}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    this.render();
  }

  openModal(html) {
    const container = document.getElementById('admin-modal-container');
    if (!container) return;
    container.innerHTML = `
      <div class="modal-overlay" onclick="window.adminApp.closeModal()">
        <div class="modal-dialog" onclick="event.stopPropagation()">
          ${html}
        </div>
      </div>
    `;
  }

  closeModal() {
    const container = document.getElementById('admin-modal-container');
    if (container) container.innerHTML = '';
  }
}

// Global bootstrap
document.addEventListener('DOMContentLoaded', () => {
  window.adminApp = new AdminApp();
});
