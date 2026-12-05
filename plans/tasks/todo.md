# Tasks: FewFeww Admin Operations Cockpit & Tester Approval Gate

## Task 1.1: Database Migration for Access Control & Audit Log
**Description:** Create migration adding `access_status`, `access_updated_at`, `triage_notes` to `users`, backfill existing users, and create `admin_audit_log` and `system_controls`.

**Acceptance criteria:**
- [ ] Migration adds `access_status VARCHAR(32) NOT NULL DEFAULT 'PENDING'` to `users`.
- [ ] Migration adds `access_updated_at TIMESTAMPTZ` and `triage_notes TEXT` to `users`.
- [ ] Migration updates existing users to `'ALLOWED'`.
- [ ] Creates index `idx_users_access_status_created` on `users(access_status, created_at DESC)`.
- [ ] Creates `admin_audit_log` table with index on `created_at DESC`.
- [ ] Creates `system_controls` table for gateway and scheduler settings.

**Verification:**
- [ ] `npm run build` succeeds
- [ ] SQL syntax verified against PostgreSQL 17

**Dependencies:** None  
**Files likely touched:**
- `migrations/019_admin_dashboard_and_access_gate.sql`

**Estimated scope:** S (1 file)

---

## Task 1.2: User & Admin Repositories
**Description:** Implement database repository methods for user access triage and live cockpit analytics.

**Acceptance criteria:**
- [ ] Update `src/db/user.repo.ts` with `setAccessStatus(userId, status, notes)` and `findUsersWithAnalytics(params)`.
- [ ] Create `src/db/admin.repo.ts` with `getVitalSigns()`, `getHourlyThroughput()`, `getSchedulerHealth()`, and `logAdminAction()`.
- [ ] All queries use parameterized inputs and handle edge cases (zero users, zero messages).

**Verification:**
- [ ] `npm run build` succeeds

**Dependencies:** Task 1.1  
**Files likely touched:**
- `src/db/user.repo.ts`
- `src/db/admin.repo.ts`

**Estimated scope:** M (2 files)

---

## Checkpoint 1: Database & Repository Foundation
- [ ] Database schema and repository queries compile cleanly.

---

## Task 2.1: Intercept Unapproved Users in `UpdateDispatcher`
**Description:** Stop unapproved users at ingress before any LLM tool-calling or reminder creation occurs. Send polite beta notice and forward approval card to `ADMIN_CHAT_ID`.

**Acceptance criteria:**
- [ ] When user has `access_status === 'PENDING'`, reply with private beta notification.
- [ ] Forward interactive approval card to `config.adminChatId` with `[✅ Approve]` and `[❌ Reject]`.
- [ ] Inbound processing stops immediately (zero LLM token consumption).
- [ ] When user has `access_status === 'ALLOWED'`, normal dispatch proceeds.
- [ ] When user has `access_status === 'FROZEN'`, reply with paused account notice.

**Verification:**
- [ ] `npm run build` succeeds

**Dependencies:** Task 1.2  
**Files likely touched:**
- `src/services/dispatcher.ts`
- `src/services/telegram.client.ts`

**Estimated scope:** M (2 files)

---

## Task 2.2: Telegram Callback & Command Triage Router
**Description:** Handle inline callback queries and admin commands for mobile 1-tap user triage.

**Acceptance criteria:**
- [ ] Handle `admin:appr:<id>`: sets status to `'ALLOWED'`, updates card text to `Approved ✅`, sends welcome message to approved user, and logs audit action.
- [ ] Handle `admin:rejt:<id>`: sets status to `'REJECTED'`, updates card text to `Rejected ❌`, and logs audit action.
- [ ] Add admin command `/admin` to view quick text summary of pending users & scheduler lag.
- [ ] Add admin command `/approve <id>` and `/freeze <id>`.

**Verification:**
- [ ] `npm run build` succeeds

**Dependencies:** Task 2.1  
**Files likely touched:**
- `src/services/callback.router.ts`
- `src/services/command.router.ts`

**Estimated scope:** M (2 files)

---

## Checkpoint 2: Telegram Gate & Mobile Triage Functional
- [ ] Mobile approval pipeline ready and verified.

---

## Task 3.1: Admin REST Controller (`src/routes/admin.ts`)
**Description:** Implement secure Fastify REST endpoints for live cockpit metrics and user directory triage.

**Acceptance criteria:**
- [ ] Protect all endpoints via `x-admin-token` or query param `token` validated against `config.adminSecret`.
- [ ] `GET /api/admin/overview`: returns system vitals, hourly message histogram, scheduler lag, and gateway statuses.
- [ ] `GET /api/admin/users`: returns paginated user list with filters (`status`, `search`), channel badges, message counts, and active streaks.
- [ ] `POST /api/admin/users/:id/triage`: accepts `APPROVE`, `REJECT`, `FREEZE`, `RESET`, updates user, logs audit record, and sends notification to user if approved.

**Verification:**
- [ ] `npm run build` succeeds

**Dependencies:** Task 1.2  
**Files likely touched:**
- `src/routes/admin.ts`

**Estimated scope:** M (1 file)

---

## Task 3.2: Fastify Server & Config Integration
**Description:** Add admin configuration and mount routes in `src/server.ts`.

**Acceptance criteria:**
- [ ] Add `adminSecret` to `AppConfig` in `src/config.ts`.
- [ ] Register `adminRoutes` in `src/server.ts`.
- [ ] Adjust CSP headers to allow admin cockpit scripts/styles.

**Verification:**
- [ ] `npm run build` succeeds

**Dependencies:** Task 3.1  
**Files likely touched:**
- `src/config.ts`
- `src/server.ts`

**Estimated scope:** S (2 files)

---

## Checkpoint 3: REST APIs Verified
- [ ] API endpoints return correct JSON contracts and reject unauthenticated requests.

---

## Task 4.1: High-Density Operations Cockpit UI (`/admin`)
**Description:** Serve and render the single-page Apple Things 3-style operations dashboard at `/admin`.

**Acceptance criteria:**
- [ ] Route `GET /admin` serves complete UI when authenticated with `?token=<ADMIN_SECRET>`.
- [ ] Top bar displays live system health badge (🟢 HEALTHY), environment pill, pending user alert counter, refresh button, and theme switcher.
- [ ] **Operations Cockpit View:** 4 KPI Bento cards (Total Users, Active Tasks, 24h Message Throughput, Scheduler p95 lag), scheduler queue status, and gateway health indicators.
- [ ] **User Directory & Triage View:** Filter tabs (`All`, `Pending Review`, `Allowed`, `Frozen`), search bar, user table with metrics (joined, time in queue, messages, streaks), and 1-click triage buttons (`[ Approve ]`, `[ Reject ]`, `[ Freeze ]`).
- [ ] Reactive UI with instant toast notifications and optimistic state updates.

**Verification:**
- [ ] `npm run build` succeeds
- [ ] Manual inspection in browser at `http://localhost:8080/admin?token=...`

**Dependencies:** Task 3.1, Task 3.2  
**Files likely touched:**
- `src/routes/admin.ts`
- `src/routes/admin.view.ts`

**Estimated scope:** M (2 files)

---

## Task 5.1: Automated Test Suite & Build Verification
**Description:** Comprehensive automated test coverage for admin endpoints, triage gate, and authentication security.

**Acceptance criteria:**
- [ ] Test missing/invalid token returns 401.
- [ ] Test `GET /api/admin/overview` structure and response codes.
- [ ] Test `GET /api/admin/users` pagination and search.
- [ ] Test `POST /api/admin/users/:id/triage` state changes.
- [ ] `npm run build` succeeds with zero errors.

**Verification:**
- [ ] `npx vitest run src/routes/admin.test.ts`
- [ ] `npm run build`

**Dependencies:** Task 4.1  
**Files likely touched:**
- `src/routes/admin.test.ts`

**Estimated scope:** S (1 file)

---

## Task 5.2: Documentation & Backlog Updates
**Description:** Update `README.md` and `TODO.md` with admin operations and triage documentation.

**Acceptance criteria:**
- [ ] Document `ADMIN_SECRET` environment variable and `/admin` usage.
- [ ] Document mobile Telegram 1-tap triage commands and callbacks.
- [ ] Update `TODO.md` backlog.

**Verification:**
- [ ] Documentation review

**Dependencies:** Task 5.1  
**Files likely touched:**
- `README.md`
- `TODO.md`

**Estimated scope:** S (2 files)
