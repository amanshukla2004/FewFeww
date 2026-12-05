/**
 * Things 3 Store for FewFeww
 * Complete feature suite:
 * - Tasks with P1/P2/P3/P4 Priorities
 * - 5-Stage Nudge Escalation Ladder with Strict Personal Privacy Protection
 * - Versatile Habits & Trends (Money/Finance ₹, Personal Goals, Health, Screen Time)
 * - Multi-View Calendar & Agenda (Hour/Day, Week, Month)
 * - Authentic Messenger Sessions (Voice notes, Images, Documents, Circles/Contacts)
 * - Feedback & Feature Triage Engine
 * - Multi-Tab Settings & DPDP 2023 Portal
 */

const INITIAL_THINGS_DATA = {
  // User Profile
  user: {
    name: 'Aman Sharma',
    initials: 'AS',
    email: 'aman@fewfeww.ai',
    phone: '+91 98765 43210',
    tier: 'Pro Workspace',
    timezone: 'Asia/Kolkata (IST)',
    privacyLock: true // Personal tasks NEVER broadcast to circles
  },

  // 1. Tasks by Category with Priorities (P1 Urgent, P2 High, P3 Medium, P4 Low)
  tasks: [
    { id: 't-1', title: 'Review Distributed Sharding RFC', category: 'Work', completed: false, due: 'Today, 10:00 AM', priority: 'P1', thisEvening: false },
    { id: 't-2', title: 'Submit India DPDP Compliance Audit Report', category: 'Work', completed: false, due: 'Today, 5:00 PM', priority: 'P1', thisEvening: false },
    { id: 't-6', title: '30-minute evening treadmill walk', category: 'Health', completed: false, due: 'Today, 7:00 PM', priority: 'P2', thisEvening: true },
    { id: 't-7', title: 'Plan weekend family dinner', category: 'Personal', completed: false, due: 'Today', priority: 'P3', thisEvening: true },
    { id: 't-3', title: 'Hot water bag', category: 'Buy list', completed: false, due: 'Anytime', priority: 'P4', thisEvening: false },
    { id: 't-4', title: 'Snacks & roasted almonds', category: 'Buy list', completed: false, due: 'Anytime', priority: 'P4', thisEvening: false },
    { id: 't-5', title: 'Ergonomic seat cushion', category: 'Buy list', completed: false, due: 'Anytime', priority: 'P4', thisEvening: false },
    { id: 't-8', title: 'Database index pruning for PG17', category: 'Work', completed: true, due: 'Yesterday', priority: 'P2', thisEvening: false }
  ],

  // 2. Reminders & The 5-Stage Nudge Ladder (Strict Personal Privacy)
  reminders: [
    {
      id: 'rem-1',
      title: 'Review System Design Doc for Vector Retrieval',
      due: 'Today, 10:00 AM',
      recurrence: 'Once',
      priority: 'P1',
      stage: 3, // Stage 3: Friction Reducer
      stageName: 'Friction Reducer',
      subtasks: [
        'Open Vector Architecture section (2 min)',
        'Check HNSW partition tradeoff (3 min)',
        'Post approval stamp on PR (1 min)'
      ],
      delegation: 'my',
      isPersonal: true,
      status: 'pending'
    },
    {
      id: 'rem-2',
      title: 'Call Accountant regarding Q3 TDS filings',
      due: 'Today, 2:00 PM',
      recurrence: 'Once',
      priority: 'P1',
      stage: 1, // Stage 1: Gentle Whisper
      stageName: 'Gentle Whisper',
      subtasks: [],
      delegation: 'my',
      isPersonal: true,
      status: 'pending'
    },
    {
      id: 'rem-3',
      title: 'Daily LeetCode problem solve & push to GitHub',
      due: 'Daily, 08:00 AM',
      recurrence: 'Daily',
      priority: 'P2',
      stage: 2, // Stage 2: Reality Check
      stageName: 'Reality Check',
      subtasks: [],
      delegation: 'my',
      isPersonal: false,
      circleTarget: 'Engineering LeetCode Club',
      status: 'pending'
    },
    {
      id: 'rem-4',
      title: 'Send monthly cloud infrastructure cost review',
      due: 'Tomorrow, 11:00 AM',
      recurrence: 'Monthly',
      priority: 'P2',
      stage: 1,
      stageName: 'Gentle Whisper',
      subtasks: [],
      delegation: 'to_me',
      from: 'Rohan Sharma',
      isPersonal: false,
      circleTarget: 'Core Founders',
      status: 'pending'
    },
    {
      id: 'rem-5',
      title: 'Verify PostgreSQL backup replication health',
      due: 'Yesterday',
      recurrence: 'Weekly',
      priority: 'P3',
      stage: 0,
      stageName: 'Completed',
      subtasks: [],
      delegation: 'my',
      isPersonal: false,
      status: 'completed'
    }
  ],

  // 3. Versatile Habits & Trends (Track Anything: Money/Finance, Personal Goals, Health, Screen Time)
  habits: [
    {
      id: 'h-spend',
      name: 'Daily Discretionary Spend',
      category: 'Finance',
      kind: 'METRIC',
      unit: '₹',
      targetValue: 1500,
      direction: 'LIMIT', // Stay below ₹1,500/day
      visualization: 'progress_bar',
      icon: 'money',
      current: 850,
      streak: 6,
      delta: 250,
      trend: [1200, 1450, 900, 1100, 600, 850],
      history: [
        { date: '2026-11-21', val: 900, notes: 'Groceries' },
        { date: '2026-11-22', val: 600, notes: 'Coffee & metro' },
        { date: '2026-11-23', val: 850, notes: 'Lunch + books' }
      ]
    },
    {
      id: 'h-savings',
      name: 'Monthly Investment SIP',
      category: 'Finance',
      kind: 'METRIC',
      unit: '₹',
      targetValue: 25000,
      direction: 'TARGET', // Target ₹25k
      visualization: 'progress_bar',
      icon: 'money',
      current: 25000,
      streak: 12,
      delta: 5000,
      trend: [15000, 20000, 20000, 25000, 25000],
      history: [
        { date: '2026-11-01', val: 25000, notes: 'Nifty 50 & Tech ETF SIP debited' }
      ]
    },
    {
      id: 'h-weight',
      name: 'Morning Weigh-in',
      category: 'Health',
      kind: 'METRIC',
      unit: 'kg',
      targetValue: 78.0,
      direction: 'TARGET',
      visualization: 'sparkline',
      icon: 'scale',
      current: 82.4,
      streak: 18,
      delta: -0.4,
      trend: [85.0, 84.6, 84.0, 83.5, 83.0, 82.8, 82.4],
      history: [
        { date: '2026-11-17', val: 83.5, notes: 'Post-gym' },
        { date: '2026-11-19', val: 83.0, notes: 'Fasted' },
        { date: '2026-11-21', val: 82.8, notes: 'Normal' },
        { date: '2026-11-23', val: 82.4, notes: 'Morning check' }
      ]
    },
    {
      id: 'h-water',
      name: 'Daily Hydration',
      category: 'Health',
      kind: 'METRIC',
      unit: 'L',
      targetValue: 3.5,
      direction: 'MINIMUM',
      visualization: 'progress_bar',
      icon: 'droplet',
      current: 2.5,
      streak: 14,
      delta: 0.5,
      trend: [3.0, 3.5, 3.2, 3.5, 3.8, 3.5, 2.5],
      history: [
        { date: '2026-11-21', val: 3.5, notes: 'Electrolytes added' },
        { date: '2026-11-22', val: 3.5, notes: 'Hit target' },
        { date: '2026-11-23', val: 2.5, notes: 'Afternoon log' }
      ]
    },
    {
      id: 'h-reading',
      name: 'Book / Paper Reading',
      category: 'Personal',
      kind: 'METRIC',
      unit: 'pages',
      targetValue: 40,
      direction: 'MINIMUM',
      visualization: 'progress_bar',
      icon: 'bookOpen',
      current: 25,
      streak: 8,
      delta: 10,
      trend: [30, 45, 40, 50, 35, 40, 25],
      history: [
        { date: '2026-11-22', val: 40, notes: 'Designing Data-Intensive Apps' },
        { date: '2026-11-23', val: 25, notes: 'Chapter 5 Sharding' }
      ]
    },
    {
      id: 'h-screen',
      name: 'Movie / Screen Time',
      category: 'Personal',
      kind: 'METRIC',
      unit: 'hours',
      targetValue: 2.0,
      direction: 'LIMIT',
      visualization: 'progress_bar',
      icon: 'tv',
      current: 1.5,
      streak: 5,
      delta: -0.5,
      trend: [2.5, 1.8, 1.5, 2.0, 1.2, 1.4, 1.5],
      history: [
        { date: '2026-11-22', val: 1.4, notes: 'Documentary' },
        { date: '2026-11-23', val: 1.5, notes: 'Tech conference talk' }
      ]
    },
    {
      id: 'h-leetcode',
      name: 'LeetCode Practice',
      category: 'Work',
      kind: 'METRIC',
      unit: 'problems',
      targetValue: 5,
      direction: 'MINIMUM',
      visualization: 'streak_grid',
      icon: 'code',
      current: 4,
      streak: 9,
      delta: 1,
      trend: [5, 4, 5, 5, 3, 5, 4],
      weekly: [true, true, true, true, false, true, true]
    },
    {
      id: 'h-meditation',
      name: 'Daily Mindfulness & Yoga',
      category: 'Health',
      kind: 'BOOLEAN',
      unit: 'done',
      targetValue: 1,
      direction: 'MINIMUM',
      visualization: 'boolean_check',
      icon: 'brain',
      current: 1,
      streak: 12,
      delta: 0,
      trend: [1, 1, 1, 1, 1, 1, 1]
    }
  ],

  // 4. Multi-View Calendar Events (Hour/Day, Week, Month)
  calendarEvents: [
    { id: 'cal-1', date: '2026-11-23', startTime: '10:00 AM', endTime: '11:00 AM', hour24: 10, title: 'Vector Retrieval Design Review', type: 'reminder', priority: 'P1', location: 'Google Meet' },
    { id: 'cal-2', date: '2026-11-23', startTime: '02:00 PM', endTime: '02:45 PM', hour24: 14, title: 'Accountant TDS Call', type: 'reminder', priority: 'P1', location: 'Phone Call' },
    { id: 'cal-3', date: '2026-11-23', startTime: '05:00 PM', endTime: '06:00 PM', hour24: 17, title: 'Submit India DPDP Audit', type: 'task', priority: 'P1', location: 'Internal' },
    { id: 'cal-4', date: '2026-11-24', startTime: '11:00 AM', endTime: '12:00 PM', hour24: 11, title: 'Founders Circle Weekly Sync', type: 'meeting', priority: 'P2', location: 'Telegram Voice / Huddle' },
    { id: 'cal-5', date: '2026-11-25', startTime: '09:00 AM', endTime: '10:30 AM', hour24: 9, title: 'PostgreSQL Failover SLA Drill', type: 'task', priority: 'P2', location: 'Staging Server' },
    { id: 'cal-6', date: '2026-11-26', startTime: '04:00 PM', endTime: '05:30 PM', hour24: 16, title: 'Hetzner Cluster Migration', type: 'task', priority: 'P2', location: 'Hetzner Cloud Console' },
    { id: 'cal-7', date: '2026-11-27', startTime: '03:00 PM', endTime: '04:00 PM', hour24: 15, title: 'Weekly Financial & Spend Review', type: 'habit', priority: 'P3', location: 'Personal Budget Sheet' }
  ],

  // 5. Authentic Messenger Sessions (WhatsApp / Telegram style)
  activeConversationId: 'conv-ai',
  conversations: [
    {
      id: 'conv-ai',
      name: 'FewFeww AI Companion',
      type: 'bot',
      avatarIcon: 'chat',
      badge: 'Bot',
      online: true,
      lastMsg: 'Scheduled: Review Vector RFC for 10 AM',
      lastTime: '09:12 AM',
      unread: 0
    },
    {
      id: 'conv-founders',
      name: 'Core Founders Circle',
      type: 'group',
      avatarIcon: 'circles',
      badge: 'Circle',
      members: ['Aman', 'Rohan', 'Priya', 'Vikram'],
      online: true,
      lastMsg: 'Rohan: Sharding RFC PR is posted',
      lastTime: '11:20 AM',
      unread: 2
    },
    {
      id: 'conv-rohan',
      name: 'Rohan Sharma',
      type: 'direct',
      avatarIcon: 'user',
      badge: 'Peer',
      phone: '+91 98765 11223',
      online: true,
      lastMsg: 'Can you verify the Twilio webhook?',
      lastTime: 'Yesterday',
      unread: 0
    }
  ],

  chatMessages: [
    {
      id: 'm-1',
      convId: 'conv-ai',
      sender: 'user',
      type: 'text',
      text: 'remind me to review the distributed sharding RFC tomorrow morning 10am',
      time: '09:12 AM',
      status: 'read'
    },
    {
      id: 'm-2',
      convId: 'conv-ai',
      sender: 'bot',
      type: 'text',
      text: '✅ Scheduled for tomorrow at 10:00 AM.\nAdded to your 5-Stage Nudge Ladder.',
      time: '09:12 AM',
      actions: ['Done', 'Snooze 1h', 'Tomorrow']
    },
    {
      id: 'm-3',
      convId: 'conv-ai',
      sender: 'user',
      type: 'voice',
      audioDuration: '0:14',
      waveform: [30, 60, 45, 80, 95, 70, 85, 60, 40, 75, 90, 50, 65, 40],
      text: '🎙️ Voice Note (0:14s): "Hey remember to pay the Hetzner cloud bill before 8 PM tonight."',
      time: '01:10 PM',
      status: 'read'
    },
    {
      id: 'm-4',
      convId: 'conv-ai',
      sender: 'bot',
      type: 'text',
      text: 'Transcription parsed via Whisper:\n• Task: Pay Hetzner cloud bill\n• Due: Today, 8:00 PM\n• Category: Work • Priority: P1\nStage 1 Gentle Whisper scheduled.',
      time: '01:10 PM',
      actions: ['View in Ladder', 'Done']
    },
    {
      id: 'm-5',
      convId: 'conv-ai',
      sender: 'user',
      type: 'image',
      imgSrc: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=400&auto=format&fit=crop&q=80',
      caption: 'OCR Receipt: Hetzner Cloud invoice for €42.50',
      text: 'Captured receipt: Heter Cloud invoice',
      time: '01:15 PM',
      status: 'read'
    },
    {
      id: 'm-6',
      convId: 'conv-ai',
      sender: 'bot',
      type: 'text',
      text: '🧾 OCR processed! Added €42.50 (~₹3,800) under Cloud Infrastructure. Tracked against Monthly Budget.',
      time: '01:15 PM',
      actions: ['Add to Expense Log']
    },
    {
      id: 'm-f1',
      convId: 'conv-founders',
      sender: 'Rohan Sharma',
      type: 'text',
      text: 'Hey team, the Vector Retrieval RFC is ready for review. Lets unblock this today.',
      time: '11:15 AM'
    },
    {
      id: 'm-f2',
      convId: 'conv-founders',
      sender: 'user',
      type: 'text',
      text: 'On it Rohan, already on Stage 3 of my FewFeww ladder. Wrapping it by 2 PM.',
      time: '11:18 AM',
      status: 'read'
    }
  ],

  // 6. Feedback & Product Triage Engine (Replaced Roadmap)
  feedbackItems: [
    {
      id: 'fb-1',
      category: 'Feature',
      title: 'Hour-by-hour calendar time blocking',
      text: 'Need to see day, week and month view of reminders and scheduled tasks with hour grid.',
      rating: 5,
      date: 'Today',
      status: 'Shipped ✨'
    },
    {
      id: 'fb-2',
      category: 'Feature',
      title: 'Versatile Habit Tracking (Money, Budget, Screen Time)',
      text: 'Users should be able to track rupee spend, pages, and movies dynamically.',
      rating: 5,
      date: 'Today',
      status: 'Shipped ✨'
    },
    {
      id: 'fb-3',
      category: 'Privacy',
      title: 'Personal task isolation in Stage 5',
      text: 'Under no circumstances should personal tasks be broadcast to peer circles or family.',
      rating: 5,
      date: 'Today',
      status: 'Protected 🛡️'
    },
    {
      id: 'fb-4',
      category: 'UX',
      title: 'WhatsApp & Telegram native chat attachments',
      text: 'Add voice notes, OCR image receipts, and file documents to the chat interface.',
      rating: 5,
      date: 'Yesterday',
      status: 'Shipped ✨'
    }
  ],

  // 7. Notes Workspace
  notes: [
    {
      id: 'n-1',
      title: 'FewFeww Architecture Invariants',
      content: '1. Telegram 64-byte callback limit: use r:done, r:snz1, r:tom, r:drop.\n2. Native Postgres SKIP LOCKED scheduler: zero Redis.\n3. Deterministic DateResolver: LLM never computes dates.\n4. Stage 5 Privacy Guarantee: Personal tasks are never leaked to circles.',
      tags: ['Architecture', 'Engine'],
      updatedAt: '2 hours ago'
    },
    {
      id: 'n-2',
      title: 'India DPDP Act 2023 Implementation Notes',
      content: 'Every user has self-serve /export streaming JSON/CSV and /deleteme cascade hard-deleting all rows from users, tasks, reminders, messages, and habit_logs.',
      tags: ['Compliance', 'Legal'],
      updatedAt: 'Yesterday'
    },
    {
      id: 'n-3',
      title: 'HNSW Vector Indexing Benchmarks',
      content: 'Evaluated pgvector on Postgres 17 vs standalone Qdrant. For sub-100k items, pgvector with ivfflat/hnsw inside the same ACID transaction is dramatically simpler.',
      tags: ['Research'],
      updatedAt: 'Nov 20, 2026'
    }
  ],

  // 8. Circles & Contacts
  circles: [
    { id: 'c-1', name: 'Core Founders', members: 4, activeNudges: 2, icon: '⚡', inviteCode: 'c_founders_7x' },
    { id: 'c-2', name: 'Engineering LeetCode Club', members: 12, activeNudges: 5, icon: '💻', inviteCode: 'c_algo_squad' },
    { id: 'c-3', name: 'Family & Home', members: 3, activeNudges: 1, icon: '🏠', inviteCode: 'c_home_pulse' }
  ],
  contacts: [
    { id: 'cnt-1', name: 'Rohan Sharma', phone: '+91 98765 11223', circle: 'Core Founders', status: 'connected' },
    { id: 'cnt-2', name: 'Priya Patel', phone: '+91 98112 33445', circle: 'Core Founders', status: 'connected' },
    { id: 'cnt-3', name: 'Vikram Mehta', phone: '+91 97223 44556', circle: 'Engineering LeetCode Club', status: 'pending' }
  ],

  // 9. Integrations & Developer BYOK
  integrations: {
    googleCalendar: true,
    googleDrive: true,
    gmail: false,
    googleMeet: false,
    microsoftOutlook: false,
    todoist: false
  },
  channels: {
    telegram: { connected: true, handle: '@FewFewwBot', verifiedPhone: '+91 98765 43210' },
    whatsapp: { connected: true, number: '+91 98765 43210', verified: true },
    voiceCall: { enabled: true, provider: 'Twilio Outbound', verifiedPhone: '+91 98765 43210' },
    webPush: { enabled: true }
  },
  developer: {
    byokProvider: 'groq',
    apiKey: 'fw_live_77a988b1cc3399',
    model: 'llama-3.3-70b-versatile',
    webhooks: [
      { id: 'wh-1', url: 'https://api.mycompany.io/hooks/fewfeww', event: 'reminder.fired', status: 'active' }
    ]
  }
};

class ThingsStore {
  constructor() {
    this.storageKey = 'FEWFEWW_THINGS3_STATE_V3';
    this.subscribers = new Set();
    this.state = this.loadState();
  }

  loadState() {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const saved = window.localStorage.getItem(this.storageKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          // Ensure essential new keys exist
          return {
            ...INITIAL_THINGS_DATA,
            ...parsed,
            user: { ...INITIAL_THINGS_DATA.user, ...(parsed.user || {}) },
            channels: { ...INITIAL_THINGS_DATA.channels, ...(parsed.channels || {}) },
            integrations: { ...INITIAL_THINGS_DATA.integrations, ...(parsed.integrations || {}) },
            feedbackItems: parsed.feedbackItems || INITIAL_THINGS_DATA.feedbackItems,
            conversations: parsed.conversations || INITIAL_THINGS_DATA.conversations,
            calendarEvents: parsed.calendarEvents || INITIAL_THINGS_DATA.calendarEvents
          };
        }
      } catch (e) {}
    }
    return JSON.parse(JSON.stringify(INITIAL_THINGS_DATA));
  }

  save() {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(this.storageKey, JSON.stringify(this.state));
      } catch (e) {}
    }
    this.subscribers.forEach(cb => {
      try { cb(this.state); } catch (err) {}
    });
  }

  subscribe(callback) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  // --- TASK ACTIONS ---
  toggleTask(id) {
    const task = this.state.tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      this.save();
    }
  }

  addTask(title, category = 'Work', due = 'Today', priority = 'P2', thisEvening = false) {
    if (!title || !title.trim()) return;
    this.state.tasks.unshift({
      id: 't-' + Date.now(),
      title: title.trim(),
      category,
      priority: priority || 'P2',
      completed: false,
      due,
      thisEvening
    });
    this.save();
  }

  deleteTask(id) {
    this.state.tasks = this.state.tasks.filter(t => t.id !== id);
    this.save();
  }

  // --- REMINDER & NUDGE LADDER ACTIONS ---
  escalateReminder(id) {
    const rem = this.state.reminders.find(r => r.id === id);
    if (rem && rem.stage < 5) {
      rem.stage += 1;
      const names = [
        'Completed',
        'Gentle Whisper',
        'Reality Check',
        'Friction Reducer',
        'AI Voice Call',
        'Emergency Escalation'
      ];
      rem.stageName = names[rem.stage] || 'Escalated';
      if (rem.stage === 3 && (!rem.subtasks || rem.subtasks.length === 0)) {
        rem.subtasks = [
          'Review heading & opening summary (2 min)',
          'Read key design tradeoff bullet points (3 min)',
          'Leave 1 review comment or reaction (1 min)'
        ];
      }
      this.save();
    }
  }

  completeReminder(id) {
    const rem = this.state.reminders.find(r => r.id === id);
    if (rem) {
      rem.status = 'completed';
      rem.stage = 0;
      rem.stageName = 'Completed';
      this.save();
    }
  }

  snoozeReminder(id, minutes = 30) {
    const rem = this.state.reminders.find(r => r.id === id);
    if (rem) {
      rem.due = `Snoozed +${minutes}m`;
      this.save();
    }
  }

  dropReminder(id) {
    this.state.reminders = this.state.reminders.filter(r => r.id !== id);
    this.save();
  }

  addReminder(title, due = 'Today, 6:00 PM', recurrence = 'Once', priority = 'P2', isPersonal = true) {
    if (!title || !title.trim()) return;
    this.state.reminders.unshift({
      id: 'rem-' + Date.now(),
      title: title.trim(),
      due,
      recurrence,
      priority: priority || 'P2',
      stage: 1,
      stageName: 'Gentle Whisper',
      subtasks: [],
      delegation: 'my',
      isPersonal: Boolean(isPersonal),
      status: 'pending'
    });
    this.save();
  }

  // --- CALENDAR ACTIONS ---
  addCalendarEvent(title, date, startTime, endTime, type = 'reminder', priority = 'P2', location = '') {
    if (!title || !title.trim()) return;
    const hour24 = parseInt(startTime) + (startTime.includes('PM') && parseInt(startTime) !== 12 ? 12 : 0);
    this.state.calendarEvents.push({
      id: 'cal-' + Date.now(),
      title: title.trim(),
      date,
      startTime,
      endTime: endTime || startTime,
      hour24: isNaN(hour24) ? 10 : hour24,
      type,
      priority,
      location: location || 'Workspace'
    });
    this.save();
  }

  // --- DYNAMIC HABIT ACTIONS ---
  logHabitValue(habitId, val, notes = '') {
    const num = parseFloat(val);
    if (isNaN(num)) return;
    const h = this.state.habits.find(x => x.id === habitId);
    if (h) {
      const prev = h.current;
      h.current = num;
      h.delta = Number((num - prev).toFixed(2));
      if (!h.trend) h.trend = [];
      h.trend.push(num);
      if (h.trend.length > 8) h.trend.shift();
      if (!h.history) h.history = [];
      h.history.push({
        date: new Date().toISOString().split('T')[0],
        val: num,
        notes: notes || 'Check-in'
      });
      h.streak = (h.streak || 0) + 1;
      this.save();
    }
  }

  quickIncrementHabit(habitId, delta = 1) {
    const h = this.state.habits.find(x => x.id === habitId);
    if (h) {
      const next = Number((h.current + delta).toFixed(2));
      this.logHabitValue(habitId, next, `Added +${delta} ${h.unit}`);
    }
  }

  toggleBooleanHabit(habitId) {
    const h = this.state.habits.find(x => x.id === habitId);
    if (h) {
      h.current = h.current === 1 ? 0 : 1;
      if (h.current === 1) h.streak = (h.streak || 0) + 1;
      this.save();
    }
  }

  addCustomHabit({ name, category = 'Personal', kind = 'METRIC', unit = '', targetValue = 10, direction = 'MINIMUM', visualization = 'progress_bar', icon = 'target' }) {
    if (!name || !name.trim()) return;
    const newHabit = {
      id: 'h-' + Date.now(),
      name: name.trim(),
      category: category || 'Personal',
      kind,
      unit: unit ? unit.trim() : (kind === 'BOOLEAN' ? 'done' : ''),
      targetValue: parseFloat(targetValue) || 1,
      direction,
      visualization,
      icon: icon || 'target',
      current: 0,
      streak: 0,
      delta: 0,
      trend: [0],
      history: []
    };
    this.state.habits.push(newHabit);
    this.save();
    return newHabit;
  }

  deleteHabit(habitId) {
    this.state.habits = this.state.habits.filter(x => x.id !== habitId);
    this.save();
  }

  logWeight(val) {
    this.logHabitValue('h-weight', val, 'Morning scale log');
  }

  logLeetCode(count = 1) {
    this.quickIncrementHabit('h-leetcode', count);
  }

  // --- MESSENGER & CHAT ACTIONS ---
  setActiveConversation(convId) {
    this.state.activeConversationId = convId;
    const conv = this.state.conversations.find(c => c.id === convId);
    if (conv) conv.unread = 0;
    this.save();
  }

  addChatMessage(sender, text, convId = null, extra = {}) {
    if (!text && !extra.imgSrc && !extra.audioDuration && !extra.fileName) return;
    const targetConv = convId || this.state.activeConversationId || 'conv-ai';
    const newMsg = {
      id: 'm-' + Date.now(),
      convId: targetConv,
      sender,
      type: extra.type || 'text',
      text: text || '',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'read',
      ...extra
    };
    this.state.chatMessages.push(newMsg);

    // Update conversation last message preview
    const conv = this.state.conversations.find(c => c.id === targetConv);
    if (conv) {
      conv.lastMsg = text.length > 40 ? text.slice(0, 37) + '...' : text;
      conv.lastTime = newMsg.time;
    }

    this.save();
    return newMsg;
  }

  sendChatVoiceNote(duration = '0:14', transcription = '') {
    const text = `🎙️ Voice Note (${duration}): "${transcription || 'Voice note recorded'}"`;
    return this.addChatMessage('user', text, null, {
      type: 'voice',
      audioDuration: duration,
      waveform: [25, 45, 65, 80, 50, 70, 90, 85, 60, 40, 75, 55, 30]
    });
  }

  sendChatImage(imgSrc, caption = '') {
    return this.addChatMessage('user', caption || 'Sent an image attachment', null, {
      type: 'image',
      imgSrc,
      caption
    });
  }

  sendChatFile(fileName, fileSize = '1.2 MB', fileType = 'pdf') {
    return this.addChatMessage('user', `Shared file: ${fileName}`, null, {
      type: 'file',
      fileName,
      fileSize,
      fileType
    });
  }

  // --- FEEDBACK ACTIONS ---
  addFeedback(category, title, text, rating = 5) {
    if (!text || !text.trim()) return;
    this.state.feedbackItems.unshift({
      id: 'fb-' + Date.now(),
      category: category || 'Feature',
      title: title || 'User Feedback',
      text: text.trim(),
      rating: parseInt(rating, 10) || 5,
      date: 'Just now',
      status: 'Submitted 📨'
    });
    this.save();
  }

  // --- NOTES ACTIONS ---
  addNote(title, content, tag = 'General') {
    if (!title || !title.trim()) return;
    this.state.notes.unshift({
      id: 'n-' + Date.now(),
      title: title.trim(),
      content: content.trim(),
      tags: [tag],
      updatedAt: 'Just now'
    });
    this.save();
  }

  deleteNote(id) {
    this.state.notes = this.state.notes.filter(n => n.id !== id);
    this.save();
  }

  // --- CIRCLES ACTIONS ---
  addCircle(name, icon = '🤝') {
    if (!name || !name.trim()) return;
    this.state.circles.push({
      id: 'c-' + Date.now(),
      name: name.trim(),
      members: 1,
      activeNudges: 0,
      icon,
      inviteCode: 'c_' + name.toLowerCase().replace(/[^a-z0-9]/g, '_')
    });
    this.save();
  }

  addContact(name, phone, circle) {
    if (!name || !phone) return;
    this.state.contacts.unshift({
      id: 'cnt-' + Date.now(),
      name: name.trim(),
      phone: phone.trim(),
      circle,
      status: 'pending'
    });
    this.save();
  }

  // --- USER & SETTINGS ---
  updateUserProfile(profileData) {
    this.state.user = { ...this.state.user, ...profileData };
    this.save();
  }

  updateIntegrations(intData) {
    this.state.integrations = { ...this.state.integrations, ...intData };
    this.save();
  }

  updateDeveloperKeys(devData) {
    this.state.developer = { ...this.state.developer, ...devData };
    this.save();
  }

  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem('FEWFEWW_T3_THEME', next);
    }
  }
}

export const thingsStore = new ThingsStore();
