# Deep-Dive Implementation Plan: FewFeww Admin Operations Cockpit & Tester Approval Gate

**Source Specs:** `TODO.md` (Item 1: Admin Panel & Tester Approval Gate) & System Architecture Guidelines

---

## 1. Executive Summary & Goals

The FewFeww Admin Engine is designed around two core operational pillars:

1. **User Directory & Tester Approval Gate:**
   - **1-Click Access Triage:** Instantly **Approve**, **Reject**, or **Freeze** accounts across Telegram and WhatsApp with instantaneous state propagation.
   - **Zero-Token Private Beta Queue:** Intercept unapproved inbound signups before any Groq LLM tool-calling or Twilio voice escalation triggers, keeping API costs strictly zero for untrusted/unapproved traffic.
   - **Account Analytics & Streaks:** Real-time visibility into registration dates, active messaging channels, message volume (inbound vs outbound), open/completed tasks, and consecutive daily reminder streaks.

2. **Live Operations & System Health Cockpit:**
   - **System Vital Signs:** Real-time metrics on total user counts (broken down by status), active tasks, completed tasks, and rolling 24-hour message throughput histograms.
   - **Postgres Scheduler Health (`SKIP LOCKED`):** Live telemetry on the native reminder worker—tracking queued reminders, overdue/lagging jobs, active lock durations, and p50/p95 dispatch latency metrics.
   - **Gateway Status & Telemetry:** Connection status and latency monitoring for the Telegram polling/webhook ingress, WhatsApp Cloud API gateway, and Groq LLM provider.

---

## 2. System Architecture & State Machine

### 2.1 User Lifecycle & Approval State Machine

```
                        [ Inbound Message / Webhook ]
                                     │
                                     ▼
                      ┌──────────────────────────────┐
                      │    Find or Create User       │
                      │    (Default: PENDING)        │
                      └──────────────┬───────────────┘
                                     │
                 ┌───────────────────┴───────────────────┐
                 │                                       │
        [ Status: PENDING ]                     [ Status: ALLOWED ]
                 │                                       │
     ┌───────────┴─────────────┐                         ▼
     │ 1. Polite Beta Reply    │              Full Dispatch Pipeline
     │ 2. Trigger Admin Card:  │              - LLM Tool Calling
     │    • Telegram Inline    │              - Deterministic Date Resolver
     │    • Web Dashboard      │              - 5-Stage Nudge Scheduling
     └───────────┬─────────────┘                         ▲
                 │                                       │
       ┌─────────┴─────────┐                             │
       │ Admin Triage      │                             │
       └─────────┬─────────┘                             │
                 │                                       │
     ┌───────────┴───────────┬───────────────────────────┤
     ▼                       ▼                           ▼
[ REJECT ]               [ FREEZE ]                 [ APPROVE ]
• Status: REJECTED       • Status: FROZEN           • Status: ALLOWED
• Silent drop or notice  • Nudges paused            • Welcome message sent
• Zero LLM calls         • Dispatches halted        • Full bot unlocked
```

### 2.2 Live Cockpit Data Flow

```
┌────────────────────────────────────────────────────────────────────────┐
│                        Fastify Web Admin Engine                        │
│                                                                        │
│   ┌─────────────────────┐    ┌─────────────────────────────────────┐   │
│   │ /api/admin/overview │    │ /api/admin/users & /triage          │   │
│   └──────────┬──────────┘    └──────────────────┬──────────────────┘   │
└──────────────┼──────────────────────────────────┼──────────────────────┘
               │                                  │
               ▼                                  ▼
┌────────────────────────────────────────────────────────────────────────┐
│                       PostgreSQL 17 Database                           │
│                                                                        │
│   • users (access_status, telegram_user_id, phone_number, etc.)        │
│   • inbox_updates (idempotency, ingress backlog, processing status)    │
│   • reminders (SKIP LOCKED queue, fire_at vs sent_at latency)          │
│   • messages (hourly throughput, direction INBOUND/OUTBOUND)           │
│   • admin_audit_log (append-only administrative audit trail)           │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Database Schema & Migration (019_admin_dashboard_and_access_gate.sql)

```sql
-- Migration: 019_admin_dashboard_and_access_gate.sql

-- 1. Extend Users table with Access Control & Triage Fields
ALTER TABLE users 
  ADD COLUMN IF NOT EXISTS access_status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
  ADD COLUMN IF NOT EXISTS access_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS access_reviewed_by VARCHAR(100),
  ADD COLUMN IF NOT EXISTS triage_notes TEXT;

-- 2. Backfill existing active users to 'ALLOWED' so testing is uninterrupted
UPDATE users 
SET access_status = 'ALLOWED', access_updated_at = now()
WHERE access_status = 'PENDING' AND created_at < now();

-- 3. Composite Index for instant filtering in the Admin User Directory
CREATE INDEX IF NOT EXISTS idx_users_access_status_created 
ON users(access_status, created_at DESC);

-- 4. Admin Audit Log Table (Tamper-evident record of all triage decisions)
CREATE TABLE IF NOT EXISTS admin_audit_log (
  id BIGSERIAL PRIMARY KEY,
  admin_identifier VARCHAR(100) NOT NULL,
  action VARCHAR(100) NOT NULL,          -- 'USER_APPROVED', 'USER_REJECTED', 'USER_FROZEN', 'USER_RESET'
  target_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  previous_status VARCHAR(32),
  new_status VARCHAR(32),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_admin_audit_log_created_at 
ON admin_audit_log(created_at DESC);

-- 5. Gateway Health & System Controls State
CREATE TABLE IF NOT EXISTS system_controls (
  key VARCHAR(100) PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Seed default scheduler & gateway status settings
INSERT INTO system_controls (key, value)
VALUES 
  ('voice_call_emergency_killswitch', '{"halted": false, "reason": null}'),
  ('private_beta_config', '{"auto_approve_domains": [], "rate_limit_per_hour": 100}')
ON CONFLICT (key) DO NOTHING;
```

---

## 4. Analytical SQL Queries for Live Operations Cockpit

### 4.1 System Vital Signs Aggregation
```sql
SELECT
  -- User metrics
  COUNT(*) AS total_users,
  COUNT(*) FILTER (WHERE access_status = 'ALLOWED') AS allowed_users,
  COUNT(*) FILTER (WHERE access_status = 'PENDING') AS pending_users,
  COUNT(*) FILTER (WHERE access_status = 'FROZEN') AS frozen_users,
  COUNT(*) FILTER (WHERE access_status = 'REJECTED') AS rejected_users,
  COUNT(*) FILTER (WHERE created_at >= now() - interval '24 hours') AS new_users_24h
FROM users;
```

### 4.2 Rolling 24-Hour Message Throughput Histogram
```sql
SELECT 
  date_trunc('hour', created_at) AS hour_bucket,
  COUNT(*) FILTER (WHERE direction = 'INBOUND') AS inbound_count,
  COUNT(*) FILTER (WHERE direction = 'OUTBOUND') AS outbound_count,
  COUNT(*) AS total_count
FROM messages
WHERE created_at >= now() - interval '24 hours'
GROUP BY 1
ORDER BY 1 ASC;
```

### 4.3 Postgres `SKIP LOCKED` Scheduler Health & Dispatch Latency
```sql
SELECT
  COUNT(*) FILTER (WHERE status = 'SCHEDULED' AND fire_at > now()) AS upcoming_scheduled,
  COUNT(*) FILTER (WHERE status = 'SCHEDULED' AND fire_at <= now()) AS overdue_lagging,
  COUNT(*) FILTER (WHERE status = 'SENDING') AS currently_sending,
  COUNT(*) FILTER (WHERE status = 'FAILED' AND created_at >= now() - interval '24 hours') AS failed_24h,
  -- Calculate dispatch lag: difference between when reminder was scheduled to fire and when it actually sent
  COALESCE(
    PERCENTILE_CONT(0.50) WITHIN GROUP (
      ORDER BY EXTRACT(EPOCH FROM (sent_at - fire_at))
    ) FILTER (WHERE status = 'SENT' AND sent_at >= now() - interval '24 hours'),
    0
  ) AS p50_dispatch_lag_seconds,
  COALESCE(
    PERCENTILE_CONT(0.95) WITHIN GROUP (
      ORDER BY EXTRACT(EPOCH FROM (sent_at - fire_at))
    ) FILTER (WHERE status = 'SENT' AND sent_at >= now() - interval '24 hours'),
    0
  ) AS p95_dispatch_lag_seconds
FROM reminders;
```

### 4.4 User Directory & Analytics Query (with Streak Calculation)
```sql
SELECT
  u.id,
  u.telegram_user_id,
  u.phone_number,
  u.first_name,
  u.language_code,
  u.timezone,
  u.access_status,
  u.onboarding_state,
  u.created_at,
  u.access_updated_at,
  -- Message volume metrics
  COUNT(DISTINCT m.id) AS total_messages,
  COUNT(DISTINCT m.id) FILTER (WHERE m.direction = 'INBOUND') AS inbound_messages,
  -- Task volume metrics
  COUNT(DISTINCT t.id) FILTER (WHERE t.status = 'OPEN') AS active_tasks_count,
  COUNT(DISTINCT t.id) FILTER (WHERE t.status = 'DONE') AS completed_tasks_count,
  -- Consecutive reminder streak (days with acked reminders)
  COALESCE((
    SELECT COUNT(DISTINCT DATE(r.acked_at AT TIME ZONE u.timezone))
    FROM reminders r
    WHERE r.user_id = u.id AND r.status = 'ACKED' AND r.acked_at >= now() - interval '30 days'
  ), 0) AS active_streak_days
FROM users u
LEFT JOIN messages m ON m.user_id = u.id
LEFT JOIN tasks t ON t.user_id = u.id
WHERE ($1::text IS NULL OR u.access_status = $1)
  AND ($2::text IS NULL OR (u.first_name ILIKE '%' || $2 || '%' OR u.telegram_user_id::text ILIKE '%' || $2 || '%' OR u.phone_number ILIKE '%' || $2 || '%'))
GROUP BY u.id
ORDER BY 
  CASE WHEN u.access_status = 'PENDING' THEN 0 ELSE 1 END,
  u.created_at DESC
LIMIT $3 OFFSET $4;
```

---

## 5. API Contracts (Fastify)

### 5.1 `GET /api/admin/overview`
**Headers:** `x-admin-token: <ADMIN_SECRET>` or `?token=<ADMIN_SECRET>`  
**Response (200 OK):**
```json
{
  "system": {
    "serverUptimeSeconds": 142850,
    "nodeVersion": "v24.0.0",
    "environment": "production (IST)",
    "timestamp": "2026-11-29T12:20:00.000Z"
  },
  "users": {
    "total": 42,
    "allowed": 35,
    "pending": 5,
    "frozen": 1,
    "rejected": 1,
    "new24h": 8
  },
  "tasks": {
    "activeTotal": 128,
    "completedToday": 34
  },
  "throughput": [
    { "hour": "2026-11-29T00:00:00Z", "inbound": 12, "outbound": 18, "total": 30 },
    { "hour": "2026-11-29T01:00:00Z", "inbound": 8, "outbound": 10, "total": 18 }
  ],
  "scheduler": {
    "upcomingScheduled": 14,
    "overdueLagging": 0,
    "currentlySending": 0,
    "failed24h": 0,
    "p50DispatchLagSeconds": 0.42,
    "p95DispatchLagSeconds": 1.15,
    "status": "HEALTHY"
  },
  "gateways": {
    "telegram": { "status": "CONNECTED", "mode": "POLLING", "pendingInbox": 0, "lastReceivedAgoSec": 12 },
    "whatsapp": { "status": "CONNECTED", "activeUsers": 4 },
    "groqLlm": { "status": "CONNECTED", "model": "openai/gpt-oss-120b", "latencyMs": 140 }
  }
}
```

### 5.2 `GET /api/admin/users`
**Query Params:** `status` (`ALL` | `PENDING` | `ALLOWED` | `FROZEN` | `REJECTED`), `search`, `limit`, `offset`  
**Response (200 OK):**
```json
{
  "total": 42,
  "filtered": 5,
  "users": [
    {
      "id": "12",
      "telegramUserId": "987654321",
      "phoneNumber": null,
      "firstName": "Siddharth Verma",
      "channel": "TELEGRAM",
      "timezone": "Asia/Kolkata",
      "accessStatus": "PENDING",
      "onboardingState": "NEW",
      "createdAt": "2026-11-29T11:45:00.000Z",
      "pendingDurationMinutes": 35,
      "totalMessages": 1,
      "inboundMessages": 1,
      "activeTasksCount": 0,
      "completedTasksCount": 0,
      "activeStreakDays": 0
    }
  ]
}
```

### 5.3 `POST /api/admin/users/:id/triage`
**Body:**
```json
{
  "action": "APPROVE", // "APPROVE" | "REJECT" | "FREEZE" | "RESET"
  "notes": "Verified manual onboarding request"
}
```
**Response (200 OK):**
```json
{
  "success": true,
  "userId": "12",
  "previousStatus": "PENDING",
  "newStatus": "ALLOWED",
  "notified": true,
  "timestamp": "2026-11-29T12:22:00.000Z"
}
```

---

## 6. Granular Task Breakdown

### Phase 1: Database Foundation & Schema Migration
- [ ] **Task 1.1: Database Migration for Access Control & Audit Log**
  - Create `migrations/019_admin_dashboard_and_access_gate.sql`.
  - Add `access_status` with `('PENDING', 'ALLOWED', 'REJECTED', 'FROZEN')` constraint.
  - Backfill all pre-existing records to `'ALLOWED'`.
  - Create table `admin_audit_log` with index on `created_at`.
  - Create table `system_controls`.
  - **Verification:** Run `npm run build` and verify SQL syntax against PostgreSQL 17.

- [ ] **Task 1.2: User & Admin Repositories**
  - Update `src/db/user.repo.ts`:
    - Add `access_status`, `access_updated_at`, `triage_notes` to `User` interface.
    - Implement `setAccessStatus(userId, status, reviewer?, notes?)`.
    - Implement `findUsersWithAnalytics(filters)`.
  - Create `src/db/admin.repo.ts`:
    - Implement `getVitalSigns()`.
    - Implement `getHourlyThroughput()`.
    - Implement `getSchedulerHealth()`.
    - Implement `logAdminAction()`.
  - **Verification:** Vitest query verification or repository test.

### Checkpoint 1: Database & Repositories Ready
- Schema successfully compiles, all methods typed with TypeScript strictness.

---

### Phase 2: Private Beta Ingress Gate & Telegram 1-Tap Triage
- [ ] **Task 2.1: Intercept Unapproved Users in `UpdateDispatcher`**
  - In `src/services/dispatcher.ts`:
    - Fetch or create user record.
    - If `user.access_status === 'PENDING'`:
      - Send polite localized beta message: *"👋 Hello! FewFeww is currently running in private tester beta. Your request has been sent to our administrator for 1-click access approval."*
      - Forward approval card to `config.adminChatId` with inline buttons `[✅ Approve]` and `[❌ Reject]`.
      - Short-circuit immediately (zero Groq LLM tokens, zero date parser invocations).
    - If `user.access_status === 'REJECTED'`:
      - Silently ignore or return standard denial notice.
    - If `user.access_status === 'FROZEN'`:
      - Alert user that account is temporarily paused by support.
  - **Verification:** Unit test for dispatcher access status branch.

- [ ] **Task 2.2: Telegram Callback & Command Triage Router**
  - In `src/services/callback.router.ts`:
    - Handle `admin:appr:<id>`: sets status to `'ALLOWED'`, updates Telegram card to `Approved ✅`, and dispatches welcome onboard message to the user.
    - Handle `admin:rejt:<id>`: sets status to `'REJECTED'`, updates Telegram card to `Rejected ❌`.
  - In `src/services/command.router.ts`:
    - `/admin`: Instant Telegram summary of pending users & scheduler lag.
    - `/approve <id>` and `/freeze <id>` admin commands.
  - **Verification:** Integration callback test.

### Checkpoint 2: Mobile Gatekeeper Functional
- Inbound unapproved users are gated without LLM consumption. Admin can 1-tap approve via Telegram.

---

### Phase 3: Fastify REST API Endpoints
- [ ] **Task 3.1: Admin REST Controller (`src/routes/admin.ts`)**
  - Implement authentication guard: checks `req.headers['x-admin-token']` or `req.query.token` against `config.adminSecret`.
  - Implement `GET /api/admin/overview`: aggregates vital signs, message throughput, scheduler lag, and gateway statuses.
  - Implement `GET /api/admin/users`: paginated user list with channel badges, message counts, and active streaks.
  - Implement `POST /api/admin/users/:id/triage`: handles `APPROVE`, `REJECT`, `FREEZE`, `RESET` with audit logging.
  - **Verification:** Fastify route unit tests (`src/routes/admin.test.ts`).

- [ ] **Task 3.2: Server & Security Integration**
  - In `src/config.ts`: add `adminSecret` with development fallback.
  - In `src/server.ts`: register `adminRoutes`, configure Content Security Policy (CSP) for the admin cockpit view.
  - **Verification:** Verify routes mount cleanly on server start.

### Checkpoint 3: REST APIs Verified
- All endpoints protected by secret, return valid metrics, and handle error scenarios.

---

### Phase 4: High-Density Operations Cockpit UI (`/admin`)
- [ ] **Task 4.1: Web Cockpit Frontend Implementation**
  - Mount single-page Apple Things 3-style operations dashboard at `/admin`:
    - **Header Bar:** Live system health indicator (🟢 HEALTHY), environment pill (`PRODUCTION (IST)`), pending users alert counter, manual refresh button, theme toggle (dark/light).
    - **Pillar 1 View (Live Operations Cockpit):**
      - 4 Metric Bento Cards: Total Registered Users, Active Tasks, Hourly Throughput, Scheduler p95 Lag.
      - Scheduler telemetry panel: Overdue reminders indicator, active lock monitor.
      - Gateway Status indicator: Telegram, WhatsApp Cloud API, and Groq LLM latency dots.
    - **Pillar 2 View (User Directory & Tester Approval Gate):**
      - Quick Filter Tabs: `All Users`, `Pending Review (N)`, `Allowed`, `Frozen / Rejected`.
      - Search bar with instant keyboard filter.
      - User table: Name & Handle, Channel (Telegram / WhatsApp), Joined Date, Time in Queue, Messages (In/Out), Streak, Current Status.
      - 1-Click Action Group: `[ Approve ]`, `[ Reject ]`, `[ Freeze ]`.
      - Instant feedback with localized toast notifications and reactive optimistic UI updates.
  - **Verification:** Manual browser testing at `/admin?token=...`.

---

### Phase 5: Verification & Documentation
- [ ] **Task 5.1: Automated Test Suite (`src/routes/admin.test.ts`)**
  - Unit tests for token authentication, triage transitions, audit logging, and metric calculations.
  - Verify `npm run build` succeeds with zero errors.
- [ ] **Task 5.2: Update Documentation**
  - Document the `/admin` interface, triage workflows, and configuration in `README.md` and `TODO.md`.

---

## 7. Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Existing active users locked out after migration | High | Migration explicitly runs an UPDATE query setting all existing users to `'ALLOWED'`. |
| Unapproved users racking up Groq LLM tokens | Medium | Ingress gate checks `access_status` before calling `llmService.classifyIntent` or executing tools. |
| Telegram 64-byte callback payload budget | High | Strict callback compact keys used: `admin:appr:<id>` and `admin:rejt:<id>` (well under 25 bytes). |
| Dispatch lag on high-volume reminder batches | Medium | Database query for scheduler health monitors p95 lag directly from `fire_at` to `sent_at`. |
