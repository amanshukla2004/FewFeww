# FewFeww — Telegram-First Personal Follow-Through Assistant

FewFeww is an intelligent, privacy-first personal assistant built for Telegram and WhatsApp that turns spontaneous messages, voice recordings, and photos into actionable commitments. Unlike generic to-do apps that rely on passive task lists, FewFeww drives active execution using an automated 5-Stage Nudge Ladder, deterministic time-zone math, and zero-token full-text search.

---

## ⚡ Quick Start

### 1. Prerequisites
- **Node.js**: `v22` or `v24` LTS
- **PostgreSQL**: `v17` (with `pg_trgm` extension installed)
- **Telegram Bot Token**: Created via [@BotFather](https://t.me/BotFather)
- **Groq API Key**: For low-latency LLM semantic tool-calling and Whisper transcription

### 2. Installation & Setup

```bash
# 1. Clone repository
git clone https://github.com/your-org/fewfeww.git
cd fewfeww

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# Edit .env with your DATABASE_URL, TELEGRAM_BOT_TOKEN, and GROQ_API_KEY

# 4. Run database migrations
npm run migrate

# 5. Start development server
npm run dev
```

### 3. Local Development (Telegram Poller)
For local testing without exposing public webhooks:
```bash
npm run poll
```

---

## 🛠️ Commands Reference

| Command | Description |
|---|---|
| `npm run dev` | Starts the Fastify server with hot-reloading via `tsx watch` |
| `npm run poll` | Runs the long-polling Telegram bot runner for local development |
| `npm run build` | Compiles TypeScript source to production JavaScript in `dist/` |
| `npm start` | Launches the production application from compiled `dist/` |
| `npm test` | Executes unit and integration test suites via Vitest |
| `npm run migrate` | Runs pending PostgreSQL schema migrations in `migrations/` |

---

## 🏛️ Architecture & System Invariants

FewFeww is engineered around five fundamental system constraints:

1. **Persistent Row-Level Scheduler (`SKIP LOCKED`):**  
   Scheduled reminders and follow-up nudges are managed natively within PostgreSQL using `SELECT ... FOR UPDATE SKIP LOCKED`. This eliminates Redis/BullMQ infrastructure while ensuring zero duplicate dispatch and strict ACID safety.  
   👉 [ADR-001: Native PostgreSQL Poller with SKIP LOCKED for Task Scheduling](docs/decisions/ADR-001-postgres-skip-locked-scheduler.md)

2. **Deterministic Date Math:**  
   The LLM is strictly confined to intent classification and parameter extraction; it never computes relative calendar dates. Exact UTC instants and user-local timezones are resolved deterministically in code via `chrono-node` and `luxon`.  
   👉 [ADR-002: Deterministic Date Engine vs LLM Computation](docs/decisions/ADR-002-deterministic-date-engine.md)

3. **Telegram 64-Byte Callback Budget:**  
   Telegram enforces a hard 64-byte payload limit on inline keyboard callbacks. All database entities use `BIGINT GENERATED ALWAYS AS IDENTITY` combined with compact action prefixes (`r:done:<id>`, `u:task:<id>`).  
   👉 [ADR-003: Telegram 64-Byte Callback Data Payload Budget](docs/decisions/ADR-003-telegram-64-byte-callback-data-budget.md)

4. **Multimodal Task Ingestion (Voice & Vision):**  
   Whiteboard photos, handwritten notes, and meeting audio recordings are ingested via Groq Whisper and multimodal vision models, automatically populating structured to-dos.  
   👉 [ADR-004: Multimodal Vision & Audio Transcription Pipeline](docs/decisions/ADR-004-multimodal-vision-and-transcription-pipeline.md)

5. **DPDP Act & GDPR Privacy by Design:**  
   Statutory compliance with India's Digital Personal Data Protection Act 2023: self-service `/export` generates streaming JSON & CSV archives, while `/deleteme` cascades a permanent hard-deletion of all user data.  
   👉 [ADR-005: Privacy, Consent & DPDP Act 2023 Compliance Architecture](docs/decisions/ADR-005-privacy-and-dpdp-compliance-architecture.md)

6. **5-Stage Behavioral Inertia Ladder:**  
   Progressive follow-through escalation (Soft Ping -> Direct Check -> Friction Reducer -> Social Sprint -> Graceful Drop) overcomes avoidance and task paralysis without alert fatigue.  
   👉 [ADR-006: 5-Stage Behavioral Inertia-Breaking Reminder Ladder](docs/decisions/ADR-006-five-stage-behavioral-inertia-ladder.md)

7. **Zero-Password Telegram OTP Authentication:**  
   Instant, passwordless web dashboard sign-in via single-use 6-digit codes delivered by `@FewFewwDevBot` with 5-minute TTL, 30s cooldown, 5-attempt brute-force protection, and HMAC-SHA256 JWT sessions.  
   👉 [ADR-007: Zero-Password Telegram OTP Web Dashboard Authentication](docs/decisions/ADR-007-zero-password-telegram-otp-web-authentication.md)

8. **Dual Frontend Strategy (React 18 SPA + Fastify REST API):**  
   Modern Vite + React 18 + TypeScript + Zustand SPA (`dashboard-react/`) alongside a zero-build diagnostic prototype (`DASHBOARD-demo/`), powered by unified `/api/dashboard/*` and `/api/auth/*` endpoints.  
   👉 [ADR-008: Dual Frontend Strategy and Fastify REST API Architecture](docs/decisions/ADR-008-dual-frontend-and-fastify-rest-architecture.md)

---

## 🗂️ Project Directory Map

```text
FewFeww/
├── 📂 backend/                    # Self-contained Fastify + Postgres + Bot API
│   ├── 📂 src/
│   │   ├── 📄 index.ts            # 1. Application bootstrap & worker orchestration
│   │   ├── 📄 server.ts           # 2. Fastify HTTP server, CORS, rate-limit & routes
│   │   ├── 📄 config.ts           # 3. Environment & secret validation
│   │   ├── 📂 core/               # 4. Shared foundational infrastructure (db, clients, llm, time, resilience)
│   │   ├── 📂 features/           # 5. Vertical feature slices (auth, dashboard, messaging, tasks, habits, etc.)
│   │   ├── 📂 dev/                # Local dev polling runner
│   │   └── 📂 evals/              # Golden eval harness
│   ├── 📂 migrations/             # PostgreSQL incremental SQL migration scripts
│   ├── 📂 scripts/                # Backup & webhook setup helpers
│   ├── 📄 Dockerfile              # Backend multi-stage container build
│   ├── 📄 package.json            # Backend dependencies & scripts
│   └── 📄 tsconfig.json
│
├── 📂 frontend/                   # React 18 + Vite + TypeScript + Zustand Web SPA
│   ├── 📂 src/
│   │   ├── 📄 main.tsx / App.tsx
│   │   ├── 📂 store/              # Zustand global state & auth session
│   │   ├── 📂 components/         # Shared Header, Sidebar & global modals
│   │   └── 📂 features/           # Feature views (auth, overview, chat, reminders, tasks, habits, etc.)
│   └── 📄 package.json
│
├── 📂 plans/                      # Specifications, roadmaps & task trackers
│   ├── 📂 current-mvp/            # Master MVP functional specs & playbook
│   ├── 📂 roadmap/                # Post-beta roadmap and enterprise features
│   ├── 📂 execution-steps/        # Step-by-step build guides
│   ├── 📂 tasks/                  # Admin cockpit plan & todo tracker
│   └── 📄 TODO.md
│
├── 📂 docs/                       # Architecture, ADRs & runbooks
│   ├── 📂 decisions/              # Architecture Decision Records (ADRs 001-008)
│   ├── 📂 ideas/                  # Product concept and specification notes
│   ├── 📄 architecture.svg        # System architecture diagram
│   └── 📄 runbook.md              # Docker, runbook & interview guide
│
├── 📂 resources/                  # Media, UI screenshots & prototypes
│   ├── 📂 assets/                 # Video & voice agent assets
│   ├── 📂 screenshots/            # UI reference screenshots (01-17)
│   └── 📂 demos/                  # HTML dashboard & voice-calling prototypes
│
├── 📄 docker-compose.yml          # Orchestrates db + backend + caddy
├── 📄 Caddyfile                   # Reverse proxy config
├── 📄 package.json                # Root wrapper scripts (dev:backend, dev:frontend, build, test)
└── 📄 README.md
```

---

## 🧪 Testing & Quality Gates

Run the test suite with:
```bash
npm test
```
To run focused unit tests (such as deterministic date resolution):
```bash
npx vitest run src/services/date.resolver.test.ts
```

---

## 🤝 Contributing

1. Create a focused branch for your change (`git checkout -b feature/my-feature`).
2. Keep pull requests focused: separate structural refactoring from behavioral changes.
3. Verify the build and tests pass cleanly before submitting:
   ```bash
   npm run build && npm test
   ```
4. If introducing or altering an architectural pattern, submit an accompanying Architecture Decision Record under `docs/decisions/`.
