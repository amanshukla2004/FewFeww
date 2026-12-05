# FewFeww React Dashboard (`dashboard-react/`)

A production React 18 + TypeScript + Vite + Zustand frontend for the **FewFeww Productivity & 5-Stage Nudge Ladder Platform**.

---

## 1. Quick Start

### Development Mode (with proxy to Fastify backend on port 8080):
```bash
# From workspace root
npm run dashboard:react

# Or from inside dashboard-react/
cd dashboard-react
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build:
```bash
# From workspace root
npm run dashboard:react:build

# Or from inside dashboard-react/
cd dashboard-react
npm run build
```

---

## 2. Directory Structure

```text
dashboard-react/
├── package.json               # React, Lucide-react, Chart.js, Zustand dependencies
├── vite.config.ts             # Vite configuration with /api proxy to Fastify backend
├── tsconfig.json              # TypeScript root configuration
├── index.html                 # HTML entry point with Plus Jakarta Sans & JetBrains Mono
│
└── src/
    ├── main.tsx               # React root mount
    ├── App.tsx                # Master responsive shell (Sidebar, Header, Views, Modals, Toasts)
    ├── index.css              # Design tokens, CSS variables, dark/light themes, card layouts
    ├── types.ts               # Core TypeScript interfaces (Reminders, Tasks, Habits, User, etc.)
    │
    ├── store/
    │   └── useDashboardStore.ts  # Central Zustand reactive store + Fastify REST synchronization
    │
    ├── components/
    │   ├── Sidebar.tsx        # Navigation sidebar with SVG icons & dark/light theme switch
    │   ├── Header.tsx         # Live server sync status, Karma trophy, Plan My Day shortcut
    │   └── Modals.tsx         # Accessible dialogs (Plan Day, Add Reminder, Add Task, Log Habit)
    │
    └── views/
        ├── DashboardOverview.tsx # "The Vital Few" Top 3 focus banner, 4 KPI cards, Week Ahead
        ├── RemindersView.tsx     # 5-Stage Nudge Ladder with friction reducer micro-steps
        ├── TasksView.tsx         # Categorized Kanban & To-Do lists (Work, Personal, Buy list)
        ├── HabitsView.tsx        # Time-series Weight line chart & LeetCode weekly bar chart
        ├── CalendarView.tsx      # Interactive monthly/weekly schedule grid
        ├── ChatView.tsx          # AI Companion with smart nudge cards & morning digest cards
        ├── NotesView.tsx         # Searchable tagged notes workspace
        ├── CirclesView.tsx       # WhatsApp & Telegram social accountability groups
        ├── SettingsView.tsx      # Profile, multi-user switcher, India DPDP Act 2023 compliance
        └── RoadmapView.tsx       # Product release phases and upcoming voice milestones
```

---

## 3. Key Capabilities

- **The Vital Few**: Interactive Top 3 daily priority commitment banner with +10 Karma points on completion.
- **5-Stage Nudge Ladder**: Step progression (Soft Ping → Direct Check → Friction Reducer with 3 subtasks → Timebox Sprint / Circle Buddy Ping → Guilt-Free Drop).
- **Quantified Telemetry**: Real Chart.js line graph for weight tracking and bar graph for LeetCode velocity.
- **Fastify Backend Synchronization**: Real-time integration with `/api/dashboard/*` endpoints with resilient local offline fallbacks.
- **India DPDP Act 2023 Sovereignty**: One-click complete archive export (`/api/dashboard/export`) and right to be forgotten cascade account deletion (`/api/dashboard/deleteme`).
