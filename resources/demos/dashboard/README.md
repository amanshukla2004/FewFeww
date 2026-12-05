# FewFeww Dashboard Architecture & React Migration Guide

> **Context:** This folder (`DASHBOARD-demo/`) contains the modular HTML/CSS/JavaScript prototype for the **FewFeww Productivity & 5-Stage Nudge Ladder Dashboard**, built directly from user reference insights (taking inspiration from HelloAria's clean UX patterns without copying).
>
> It is architected so every file, component, and CSS module maps 1:1 into a production Next.js/React frontend.

---

## 1. Directory Structure & React Component Mapping

```text
DASHBOARD-demo/
├── index.html                   # -> app/layout.tsx (HTML shell, root typography & metadata)
├── README.md                    # -> Architectural reference and developer handover guide
│
├── css/
│   ├── main.css                 # -> app/globals.css (Tokens, CSS variables, dark/light themes)
│   └── components/
│       ├── sidebar.css          # -> components/Sidebar/Sidebar.module.css
│       ├── header.css           # -> components/Header/Header.module.css
│       ├── cards.css            # -> components/Cards/StatCard.module.css
│       ├── nudge-ladder.css     # -> components/Nudge/NudgeLadder.module.css
│       ├── chat.css             # -> components/Chat/ChatView.module.css
│       ├── calendar.css         # -> components/Calendar/CalendarGrid.module.css
│       ├── kanban.css           # -> components/Tasks/KanbanBoard.module.css
│       ├── modals.css           # -> components/Modals/Dialog.module.css
│       └── toast.css            # -> Replaced with `sonner` or `react-hot-toast`
│
└── js/
    ├── app.js                   # -> app/page.tsx or app/routes
    ├── store.js                 # -> lib/store/useProductivityStore.ts (Zustand)
    │
    ├── utils/
    │   ├── helpers.js           # -> lib/utils/formatters.ts (date, string escaping, debounce)
    │   └── mock-data.js         # -> mocks/initialState.ts (mirrors Fastify `/api/dashboard/stats`)
    │
    └── components/
        ├── sidebar.js           # -> <Sidebar activeRoute={route} onNavigate={...} />
        ├── header.js            # -> <Header breadcrumbs={crumbs} karmaPoints={points} />
        ├── dashboard-view.js    # -> <DashboardView metrics={...} weekAhead={...} />
        ├── chat-view.js         # -> <ChatView stream={messages} onSend={...} />
        ├── reminders-view.js    # -> <RemindersView reminders={...} onEscalate={...} />
        ├── tasks-view.js        # -> <TasksBoard tasks={...} onToggle={...} />
        ├── habits-view.js       # -> <HabitsView weightData={...} leetcodeData={...} />
        ├── calendar-view.js     # -> <CalendarView events={...} onSelectDate={...} />
        ├── notes-view.js        # -> <NotesWorkspace notes={...} onSearch={...} />
        ├── circles-view.js      # -> <CirclesView circles={...} onInvite={...} />
        ├── settings-view.js     # -> <SettingsView dpdpActions={...} byok={...} />
        ├── roadmap-view.js      # -> <RoadmapView items={...} />
        └── modals.js            # -> <DialogRoot><PlanDayDialog /><AddReminderDialog /></DialogRoot>
```

---

## 2. Core Feature Alignment (FewFeww Backend Services)

| FewFeww Backend Service | Dashboard View | Key UI Interaction |
| :--- | :--- | :--- |
| `nudge.service.ts` / `nudge.policy.ts` | **Reminders & Nudges** (`reminders-view.js`) | Visual 5-Stage Ladder step progress (Soft Ping → Direct Check → Friction Reducer with subtask breakdown → Circle Ping → Guilt-Free Drop). Action buttons: Done, Snooze, Escalate, Archive. |
| `morning.digest.ts` | **Dashboard Home** (`dashboard-view.js`) | "The Vital Few — Today's Top 3 Focus" banner with interactive checkboxes and one-click "Plan my day" picker. |
| `whatsapp.client.ts` & `telegram.client.ts` | **Chat Companion** (`chat-view.js`) | Omnichannel capture interface with interactive smart nudge cards, morning digest cards, and `+` Quick Actions drawer. |
| `habit.service.ts` | **Habits & Streaks** (`habits-view.js`) | Time-series weight tracking line chart, weekly LeetCode problem bar chart, streak dots, and numerical metric logger. |
| `task.service.ts` & `list.service.ts` | **Tasks & To-Dos** (`tasks-view.js`) | Categorized boards (Buy list, General, Personal) with inline fast capture and instant completion checkboxes. |
| `circle.service.ts` & `contact.service.ts` | **Circles & Social** (`circles-view.js`) | WhatsApp/Telegram circle cards, member counts, invite links (`join_code`), and Stage 4 accountability tie-in. |
| `privacy.service.ts` | **Settings & DPDP** (`settings-view.js`) | One-click **Export Full Archive (/export)** and **Right to be Forgotten (/deleteme)** under India DPDP Act 2023. |
| `calendar.service.ts` | **Calendar Grid** (`calendar-view.js`) | Month/Week schedule with color-coded chips for Reminders (blue), Habits (green), and Meetings (purple). |

---

## 3. UI/UX Principles & Design Rules

1. **Not Overwhelming the User:**
   - Instead of displaying dozens of unorganized toggles, views are grouped into clear mental models.
   - The dashboard top gives an immediate calm orientation: greeting, 1 key tip, top 3 focus items, and 4 clean KPI cards.
2. **Generous Breathing Room:**
   - 20px card padding, 16px grid gaps, subtle borders (`#e2e8f0` light / `rgba(255,255,255,0.08)` dark), clean rounded corners (16px).
3. **Instant Local Reactivity:**
   - All actions update client state synchronously with toast feedback before communicating with backend, giving zero lag feel.
4. **Accessible Theme Switching:**
   - Dedicated dark/light toggle in the bottom left profile footer that instantly switches CSS variables across all components.

---

## 4. Instructions & Self-Notes for React Migration (Avoid These Mistakes!)

- **Mistake 1: Do not couple view components with network calls.**
  - *Rule:* In React, let views consume custom hooks (e.g. `useReminders()`, `useTasks()`) powered by TanStack Query. Keep presentation pure.
- **Mistake 2: Do not recreate the 5-Stage Ladder logic on the client.**
  - *Rule:* The client should display the ladder state provided by `nudgeStage` from `nudge.service.ts`, sending intent action payloads (`/api/nudge/escalate` or `/api/nudge/snooze`).
- **Mistake 3: Keep keyboard accessibility high.**
  - *Rule:* Maintain `Enter` to submit tasks in quick-add bars, `Escape` to close modals, and autofocus on the primary input.
- **Mistake 4: Do not lose DPDP compliance actions.**
  - *Rule:* Ensure `/export` and `/deleteme` remain one-click accessible in Settings.
- **Mistake 5: Do not destroy search inputs on query update.**
  - *Rule:* In React, bind `<input value={search} onChange={e => setSearch(e.target.value)} />` with controlled state so the virtual DOM updates only the result list without blur or focus jumping.
- **Mistake 6: Do not silently auto-insert dummy items on calendar click.**
  - *Rule:* Clicking a date must inspect that day's agenda or open an event creation dialog with the date prefilled, never mutate the database directly without user intent.
- **Mistake 7: Maintain social delegation tabs.**
  - *Rule:* Keep `My Tasks/Reminders`, `To Me`, and `By Me` filters intact so social accountability circles function cleanly.
- **Mistake 8: Ensure schema migration resilience.**
  - *Rule:* Always provide fallback default values when hydrating state from persistent client cache so new schema fields never throw null pointer errors.

---

## 5. How to Preview Locally

Run a lightweight local HTTP server from the project directory:

```bash
# Using npx serve:
npx serve DASHBOARD-demo -p 3000

# Or with python:
python -m http.server 3000 --directory DASHBOARD-demo
```
Then navigate to `http://localhost:3000` in any modern web browser.
