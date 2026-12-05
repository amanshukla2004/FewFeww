# FewFeww Admin Dashboard — Architecture & RBAC Specification

## 1. Executive Summary & Policy Decisions
Based on explicit user authorization, the FewFeww Admin Engine enforces the following privacy, security, and governance pillars:
1. **Zero-Knowledge Task Masking:** Admins inspect metadata (Task IDs, Stage escalation status, timestamps, carrier dispatch codes), but private personal task text and raw audio notes are cryptographically masked (`••••••••••••••••`) to guarantee zero leak.
2. **Global AI Voice Escalation Kill Switch:** Real-time emergency halt switch for Twilio outbound calling, coupled with per-user escalation overrides.
3. **Two-Tier RBAC Model:**
   - **Superadmin:** Full unrestricted access (Billing, carrier endpoints, system prompts, role management, DPDP purge sign-off).
   - **Support Staff:** Triage accounts, review webhook delivery, assist with failed reminders, execute manual stage snoozes (No billing configuration, no raw prompt mutation).
4. **India DPDP Act 2023 Admin Verification Queue:** User-initiated `/deleteme` and data erasure requests enter a 24-hour compliance verification queue with audit confirmation prior to irreversible database cascade purge.

---

## 2. Granular Permissions Matrix

| Permission Key | Description | Superadmin | Support Staff |
|---|---|:---:|:---:|
| `users:read` | View user directory, verified channels, subscription tier | ✅ | ✅ |
| `users:status_write` | Freeze / unfreeze user accounts, reset escalation state | ✅ | ✅ |
| `users:delete` | Hard delete user profile outside DPDP queue | ✅ | ❌ |
| `tasks:inspect_metadata` | View task count, category, stage, due time (masked text) | ✅ | ✅ |
| `tasks:unmask_plaintext` | Reveal raw task text and voice transcripts | ❌ (Strict Policy) | ❌ (Strict Policy) |
| `nudge:view_telemetry` | View Stage 1–5 real-time dispatch queue and error logs | ✅ | ✅ |
| `nudge:manual_advance` | Manually advance or snooze a user's ladder stage | ✅ | ✅ |
| `nudge:voice_killswitch` | Global toggle to halt all Twilio outbound phone calls | ✅ | ❌ |
| `dpdp:view_queue` | View pending `/export` and `/deleteme` compliance requests | ✅ | ✅ |
| `dpdp:approve_purge` | Authorize permanent cryptographic cascade hard delete | ✅ | ❌ |
| `dpdp:download_audit` | Download DPDP compliance audit certificate and logs | ✅ | ✅ |
| `channels:health_read` | Monitor Telegram webhook, WhatsApp cloud API latency | ✅ | ✅ |
| `channels:manage_webhooks`| Reconfigure webhook URLs, re-issue bot auth tokens | ✅ | ❌ |
| `finance:view_mrr` | View active subscriptions, carrier Twilio costs, revenue | ✅ | ❌ |
| `finance:issue_refund` | Approve subscription refunds or quota credits | ✅ | ❌ |
| `system:manage_prompts` | Tune DateResolver regex and Whisper transcription prompts | ✅ | ❌ |
| `system:view_audit_logs` | View immutable administrative action trail | ✅ | ✅ |

---

## 3. Backend Architecture & Database Schema

### 3.1 Data Model (PostgreSQL 17)

```sql
-- Admin Users Table
CREATE TABLE admin_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('superadmin', 'support_staff')),
    is_active BOOLEAN NOT NULL DEFAULT true,
    mfa_secret VARCHAR(255),
    mfa_enabled BOOLEAN NOT NULL DEFAULT true,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- DPDP Erasure Verification Queue
CREATE TABLE dpdp_erasure_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    grace_expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 hours'),
    status VARCHAR(50) NOT NULL CHECK (status IN ('pending_review', 'verified_purged', 'rejected_fraud')),
    reviewed_by UUID REFERENCES admin_users(id),
    reviewed_at TIMESTAMPTZ,
    purge_receipt_hash VARCHAR(64)
);

-- Voice Call Emergency Kill Switch State
CREATE TABLE system_controls (
    key VARCHAR(100) PRIMARY KEY,
    value JSONB NOT NULL,
    updated_by UUID REFERENCES admin_users(id),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- Example: ('voice_call_emergency_killswitch', '{"halted": false, "reason": null}')

-- Immutable Administrative Audit Log
CREATE TABLE admin_audit_log (
    id BIGSERIAL PRIMARY KEY,
    admin_id UUID NOT NULL REFERENCES admin_users(id),
    action VARCHAR(100) NOT NULL,
    target_entity VARCHAR(100) NOT NULL,
    target_id VARCHAR(255),
    changes JSONB,
    ip_address INET,
    user_agent TEXT,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 3.2 Secure API Endpoints Contract

```typescript
// Authentication & Session
POST   /api/admin/auth/login               // Email + Password + MFA TOTP
POST   /api/admin/auth/logout

// User & Account Management
GET    /api/admin/users                    // Paginated user list with channel & stage status
GET    /api/admin/users/:id                // User detail with masked personal task metadata
PATCH  /api/admin/users/:id/status         // Freeze, active, or reset quota (Audit logged)

// Ladder & Voice Telemetry
GET    /api/admin/ladder/live              // Real-time dispatch telemetry (Stage 1-5 queues)
POST   /api/admin/ladder/voice-killswitch  // Emergency global pause for Twilio calls [Superadmin]
POST   /api/admin/ladder/:remId/override   // Snooze or advance user ladder stage [Support]

// DPDP 2023 Compliance Operations
GET    /api/admin/dpdp/queue               // 24h grace queue of /deleteme and /export requests
POST   /api/admin/dpdp/:reqId/verify-purge // Approve irreversible cascade hard delete [Superadmin]
POST   /api/admin/dpdp/:reqId/reject       // Reject fraudulent erasure requests [Superadmin]

// Channels & Infrastructure Telemetry
GET    /api/admin/telemetry/webhooks       // Telegram long-poll, WhatsApp webhook latency
GET    /api/admin/telemetry/cron-queues    // Postgres SKIP LOCKED scheduler health
GET    /api/admin/audit-logs               // Append-only tamper-evident log stream
```

---

## 4. Frontend Architecture & Things 3 Design System
* **Aesthetic Standard:** Things 3 / Apple SF Pro typography, monoline SVG icons, hairline borders, zero AI-slop.
* **Layout Structure:**
  - **Header Bar:** Admin Profile pill, Environment badge (`PRODUCTION (IST)`), Global Voice Kill Switch banner, Quick search.
  - **Left Sidebar:**
    - `Overview & Ops Cockpit`
    - `User Directory & Accounts`
    - `5-Stage Ladder Telemetry`
    - `India DPDP Compliance Desk`
    - `Channels & Webhooks`
    - `Role & Permissions Matrix`
    - `Audit Logs`
  - **Canvas Workspace:** High-density, high-legibility tabular streams with zero-knowledge task mask toggles and instant emergency actions.
