/**
 * FewFeww Mock Database & Initial Seed State
 * 
 * REACT MIGRATION NOTE:
 * In React, this mirrors the initial state structure for TanStack Query (React Query)
 * or a centralized Zustand store (`useProductivityStore`).
 * In production, this data is fetched from `/api/dashboard/stats` and Fastify REST endpoints.
 */

export const INITIAL_STATE = {
  user: {
    id: 'usr_8921',
    name: 'Aman Sharma',
    handle: '@aman_dev',
    phone: '+91 98765 43210',
    avatar: 'AS',
    timezone: 'Asia/Kolkata (IST)',
    karmaPoints: 280,
    streakDays: 5,
    topFocusSet: true,
    top3: [
      { id: 'f1', text: 'Deliver system design architecture spec', completed: true },
      { id: 'f2', text: 'Solve daily LeetCode medium problem & log review', completed: false },
      { id: 'f3', text: 'Send weekly sprint update to founders circle', completed: false }
    ]
  },

  // 5-Stage Nudge Ladder Active Tasks
  // Stage 1: Polite Ping -> Stage 2: Direct Check -> Stage 3: Friction Reducer -> Stage 4: Social Ping -> Stage 5: Guilt-Free Drop
  reminders: [
    {
      id: 'rem_1',
      title: 'Submit founding full-stack take-home assignment',
      category: 'Work',
      recurrence: 'Once',
      dueTime: 'Today, 11:30 AM',
      nudgeStage: 2,
      stageLabel: 'Stage 2: Direct Follow-Up',
      status: 'PENDING',
      snoozeCount: 1,
      createdAt: '2026-11-23T06:00:00Z'
    },
    {
      id: 'rem_2',
      title: 'Post DSA solutions and reflections on X (#100DaysOfCode)',
      category: 'Habits',
      recurrence: 'Daily 🔁',
      dueTime: 'Daily, 08:00 AM',
      nudgeStage: 1,
      stageLabel: 'Stage 1: Soft Ping',
      status: 'PENDING',
      snoozeCount: 0,
      createdAt: '2026-11-23T07:00:00Z'
    },
    {
      id: 'rem_3',
      title: 'Follow up with vendor regarding API agreement',
      category: 'Work',
      recurrence: 'Once',
      dueTime: 'Today, 02:00 PM',
      nudgeStage: 3,
      stageLabel: 'Stage 3: Friction Reducer',
      frictionSteps: [
        '1. Open prepared email draft in Gmail',
        '2. Review revised SLA clause 4.2',
        '3. Click Send and notify legal channel'
      ],
      status: 'PENDING',
      snoozeCount: 2,
      createdAt: '2026-11-22T14:00:00Z'
    },
    {
      id: 'rem_4',
      title: 'Renew annual vehicle comprehensive insurance policy',
      category: 'Personal',
      recurrence: 'Once',
      dueTime: 'Yesterday (Escalated)',
      nudgeStage: 4,
      stageLabel: 'Stage 4: Timebox Sprint Prompt',
      buddyNote: 'Prompted a 15-minute focused sprint in Telegram.',
      status: 'PENDING',
      snoozeCount: 4,
      createdAt: '2026-11-20T10:00:00Z'
    },
    {
      id: 'rem_to_me',
      title: 'Review legal API SLA terms for founders circle',
      category: 'Work',
      recurrence: 'Once',
      dueTime: 'Tomorrow, 11:00 AM',
      nudgeStage: 1,
      stageLabel: 'Stage 1: Soft Ping',
      status: 'PENDING',
      snoozeCount: 0,
      assignedTo: 'me',
      assignedBy: 'Vikram Mehta',
      createdAt: '2026-11-23T08:00:00Z'
    },
    {
      id: 'rem_by_me',
      title: 'Prepare monthly household budget spreadsheet',
      category: 'Personal',
      recurrence: 'Once',
      dueTime: 'Nov 25, 06:00 PM',
      nudgeStage: 1,
      stageLabel: 'Stage 1: Soft Ping',
      status: 'PENDING',
      snoozeCount: 0,
      assignedTo: 'Priya Patel',
      assignedBy: 'me',
      createdAt: '2026-11-23T08:30:00Z'
    },
    {
      id: 'rem_5',
      title: 'Drink 500ml water and adjust screen posture',
      category: 'Health',
      recurrence: 'Every 2 Hours 🔁',
      dueTime: 'Today, 03:00 PM',
      nudgeStage: 1,
      stageLabel: 'Stage 1: Soft Ping',
      status: 'PENDING',
      snoozeCount: 0,
      createdAt: '2026-11-23T08:00:00Z'
    },
    {
      id: 'rem_6',
      title: 'Morning reflection & daily prioritization digest review',
      category: 'Planning',
      recurrence: 'Daily 🔁',
      dueTime: 'Today, 07:30 AM',
      nudgeStage: 1,
      stageLabel: 'Completed',
      status: 'COMPLETED',
      snoozeCount: 0,
      createdAt: '2026-11-23T07:30:00Z'
    }
  ],

  // Categorized To-Do Lists
  tasks: [
    { id: 't1', title: 'Ergonomic lumbar seat cushion', category: 'buy list', completed: false },
    { id: 't2', title: 'Secondary monitor desk clamp mount', category: 'buy list', completed: false },
    { id: 't3', title: 'Wired USB-C in-ear earphones', category: 'buy list', completed: false },
    { id: 't4', title: 'Rechargeable hot water bag', category: 'buy list', completed: true },
    { id: 't5', title: 'Ergonomic silent optical mouse', category: 'buy list', completed: true },
    { id: 't6', title: 'Healthy study snacks & roasted almonds', category: 'buy list', completed: false },
    { id: 't7', title: 'System design microservice caching blueprint', category: 'General', completed: false },
    { id: 't8', title: 'Java Spring Boot thread-pool sizing benchmarks', category: 'General', completed: false },
    { id: 't9', title: 'Finalize FewFeww landing page copy & testimonials', category: 'General', completed: false },
    { id: 't10', title: 'Submit monthly cloud expense invoice', category: 'Personal', completed: true },
    { id: 't11', title: 'Schedule routine dental cleaning session', category: 'Personal', completed: false },
    { id: 't_to_me', title: 'Review pull request for Fastify rate limiters', category: 'General', completed: false, assignedTo: 'me', assignedBy: 'Vikram Mehta' },
    { id: 't_by_me', title: 'Order almond milk & healthy snacks', category: 'buy list', completed: false, assignedTo: 'Priya Patel', assignedBy: 'me' }
  ],

  // Habits and Quantified Trackers
  habits: [
    {
      id: 'h_weight',
      name: 'Weight Tracking',
      kind: 'NUMERICAL',
      unit: 'kg',
      target: '70.0',
      current: '71.2',
      change: '-1.6 kg this month',
      streak: 18,
      history: [
        { date: 'Nov 05', value: 72.8 },
        { date: 'Nov 09', value: 72.4 },
        { date: 'Nov 13', value: 72.0 },
        { date: 'Nov 17', value: 71.6 },
        { date: 'Nov 21', value: 71.4 },
        { date: 'Nov 23', value: 71.2 }
      ]
    },
    {
      id: 'h_leetcode',
      name: 'LeetCode Practice',
      kind: 'NUMERICAL',
      unit: 'problems',
      target: '2/day',
      current: '23 this week',
      change: '+4 vs last week',
      streak: 12,
      history: [
        { day: 'Mon', count: 3 },
        { day: 'Tue', count: 4 },
        { day: 'Wed', count: 2 },
        { day: 'Thu', count: 5 },
        { day: 'Fri', count: 3 },
        { day: 'Sat', count: 4 },
        { day: 'Sun', count: 2 }
      ]
    },
    {
      id: 'h_water',
      name: 'Hydration Intake',
      kind: 'NUMERICAL',
      unit: 'L',
      target: '3.0',
      current: '2.5 L',
      streak: 9,
      history: []
    }
  ],

  // Circles & Accountability Groups
  circles: [
    {
      id: 'circ_1',
      name: 'Family Circle',
      channel: 'WhatsApp',
      icon: 'family',
      memberCount: 4,
      inviteCode: 'few_fam_4412',
      description: 'Shared household reminders, medication alerts, and emergency sync.'
    },
    {
      id: 'circ_2',
      name: 'Founders & Builders Club',
      channel: 'Telegram',
      icon: 'work',
      memberCount: 7,
      inviteCode: 'few_found_883',
      description: 'Daily shipping standups, Stage 4 accountability checks, and sprint goals.'
    },
    {
      id: 'circ_3',
      name: 'Gym & Endurance Buddies',
      channel: 'WhatsApp',
      icon: 'friends',
      memberCount: 3,
      inviteCode: 'few_gym_991',
      description: 'Morning workout reminders and workout streak tracking.'
    }
  ],

  // People & Circle Contacts (matches Reference Screenshot 9 & WhatsApp/Telegram circle membership)
  contacts: [
    { id: 'c1', name: 'Rohan Sharma', phone: '+91 98765 11223', circleId: 'circ_1', circleName: 'Family Circle', channel: 'WhatsApp', status: 'Connected', avatar: 'RS' },
    { id: 'c2', name: 'Priya Patel', phone: '+91 98765 33445', circleId: 'circ_1', circleName: 'Family Circle', channel: 'WhatsApp', status: 'Connected', avatar: 'PP' },
    { id: 'c3', name: 'Vikram Mehta', phone: '+91 98111 22334', circleId: 'circ_2', circleName: 'Founders & Builders Club', channel: 'Telegram', status: 'Connected', avatar: 'VM' },
    { id: 'c4', name: 'Ananya Roy', phone: '+91 98222 55667', circleId: 'circ_2', circleName: 'Founders & Builders Club', channel: 'Telegram', status: 'Pending', avatar: 'AR' }
  ],

  // Onboarding Setup Checklist (matches Reference Screenshot 3 "Get set up with Aria")
  onboardingChecklist: [
    { id: 'ob_1', label: 'Say hello to FewFeww in chat', completed: true },
    { id: 'ob_2', label: 'Set your first 5-stage reminder', completed: true },
    { id: 'ob_3', label: 'Create your first categorized to-do', completed: true },
    { id: 'ob_4', label: 'Connect Telegram or WhatsApp bot', completed: false }
  ],

  // Interactive Notifications System (matches top header notification bell)
  notifications: [
    { id: 'notif_1', title: 'Stage 2 Follow-Up dispatched', desc: 'Direct escalation sent for "Submit take-home assignment"', time: '10m ago', unread: true },
    { id: 'notif_2', title: 'Circle member connected', desc: 'Rohan Sharma joined your WhatsApp Family Circle', time: '1h ago', unread: true },
    { id: 'notif_3', title: 'Morning Focus digest ready', desc: 'Your 3 vital focus dominos were scheduled', time: '07:30 AM', unread: false }
  ],

  // Notes & Knowledge Base
  notes: [
    {
      id: 'n_1',
      title: '5-Stage Nudge Ladder Engineering Heuristics',
      tags: ['#architecture', '#fewfeww'],
      updatedAt: 'Nov 22, 2026',
      content: 'Principle 1: Gentle first ping (never scream at user). Principle 2: Direct follow-up after 2 hours. Principle 3: When inertia strikes, AI automatically breaks task into 3 trivial steps. Principle 4: Social circle ping. Principle 5: Guilt-free archive drop.'
    },
    {
      id: 'n_2',
      title: 'Prompt Engineering Checklist for Audio Transcriptions',
      tags: ['#ai', '#voice'],
      updatedAt: 'Nov 20, 2026',
      content: 'Ensure whisper or Gemini Audio processor normalizes Indian English idioms ("do one thing", "revert back"). Parse intents into Task, Reminder, or Note.'
    },
    {
      id: 'n_3',
      title: 'Workspace Setup Wishlist & Ergonomics',
      tags: ['#setup', '#health'],
      updatedAt: 'Nov 18, 2026',
      content: 'Check monitor distance (20-30 inches). Ambient backlighting to reduce eye fatigue. Standing desk timer set to 45m sitting / 15m standing.'
    }
  ],

  // Chat Feed History (Omnichannel simulation)
  chatMessages: [
    {
      id: 'msg_1',
      sender: 'FewFeww AI',
      timestamp: '07:30 AM',
      type: 'digest',
      content: {
        title: '☀️ Morning Focus Digest',
        quote: 'Focus is not about saying yes, but gracefully saying no to 100 other things.',
        top3: [
          'Submit founding full-stack take-home assignment',
          'Solve daily LeetCode medium problem',
          'Review vendor API agreement terms'
        ]
      }
    },
    {
      id: 'msg_2',
      sender: 'User',
      timestamp: '08:15 AM',
      type: 'text',
      text: 'Remind me at 11:30 AM to submit the founding take-home assignment'
    },
    {
      id: 'msg_3',
      sender: 'FewFeww AI',
      timestamp: '08:15 AM',
      type: 'nudge_card',
      content: {
        reminderId: 'rem_1',
        title: 'Submit founding full-stack take-home assignment',
        time: 'Today, 11:30 AM',
        stage: 2,
        stageLabel: 'Stage 2: Direct Escalation',
        note: 'Escalation active: Stage 1 was sent at 08:30 AM.'
      }
    },
    {
      id: 'msg_4',
      sender: 'User',
      timestamp: '09:05 AM',
      type: 'text',
      text: 'Add lumbar seat cushion and USB-C earphones to my buy list'
    },
    {
      id: 'msg_5',
      sender: 'FewFeww AI',
      timestamp: '09:05 AM',
      type: 'text',
      text: 'Done! Added 2 items to your 🛒 Buy List.'
    }
  ],

  // Calendar Scheduled Items
  calendarEvents: [
    { id: 'cal_1', title: 'DSA Practice & LeetCode', date: '2026-11-23', time: '08:00 AM', type: 'habit' },
    { id: 'cal_2', title: 'Submit Full-Stack Assignment', date: '2026-11-23', time: '11:30 AM', type: 'reminder' },
    { id: 'cal_3', title: 'Sprint Architecture Sync', date: '2026-11-23', time: '04:00 PM', type: 'calendar' },
    { id: 'cal_4', title: 'Review PRs & Release Notes', date: '2026-11-24', time: '10:00 AM', type: 'reminder' },
    { id: 'cal_5', title: 'Founders Circle Weekly Standup', date: '2026-11-25', time: '06:00 PM', type: 'circle' },
    { id: 'cal_6', title: 'Dentist Appointment', date: '2026-11-27', time: '03:00 PM', type: 'calendar' }
  ],

  // System Settings
  settings: {
    theme: 'light', // 'light' or 'dark'
    language: 'English',
    dailySummaryTime: '19:00',
    quietHoursStart: '22:30',
    quietHoursEnd: '07:00',
    channels: {
      telegram: { connected: true, botUser: '@FewFewwDevBot' },
      whatsapp: { connected: true, phone: '+91 98765 43210' },
      googleCalendar: { connected: true, account: 'aman.sharma@example.com' },
      googleDrive: { connected: true, account: 'aman.sharma@example.com' }
    },
    developer: {
      hasByok: true,
      llmProvider: 'OpenAI (GPT-4o) + Gemini 2.5 Flash',
      apiKeyMasked: 'sk-proj-...90bA',
      webhookUrl: 'https://api.fewfeww.com/v1/webhook',
      apiKeys: [
        { id: 'key_1', name: 'Dev Laptop CLI', token: 'few_live_9a87f21b348d', createdAt: 'Nov 15, 2026' },
        { id: 'key_2', name: 'Production Bot Webhook', token: 'few_live_5c44e90a12f8', createdAt: 'Nov 20, 2026' }
      ],
      webhooks: [
        { id: 'wh_1', url: 'https://api.fewfeww.com/v1/webhook', events: ['reminder.escalated', 'nudge.fired'], status: 'Active' },
        { id: 'wh_2', url: 'https://internal.fewfeww.io/hooks/tasks', events: ['task.completed'], status: 'Active' }
      ]
    }
  }
};
