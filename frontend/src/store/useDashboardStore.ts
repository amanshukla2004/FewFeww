import { create } from 'zustand';
import {
  UserProfile,
  Reminder,
  Task,
  Habit,
  Circle,
  Note,
  CalendarEvent,
  ChatMessage,
  ToastMessage,
  ActiveView,
  OnboardingItem,
} from '../types';

interface DashboardState {
  activeView: ActiveView;
  theme: 'light' | 'dark';
  userId: string;
  backendConnected: boolean;
  user: UserProfile;
  onboardingChecklist: OnboardingItem[];
  reminders: Reminder[];
  tasks: Task[];
  habits: Habit[];
  circles: Circle[];
  notes: Note[];
  calendarEvents: CalendarEvent[];
  chatMessages: ChatMessage[];
  toasts: ToastMessage[];
  activeModal: string | null;

  // Auth State
  authToken: string | null;
  isAuthenticated: boolean;
  telegramUser: { id: string; telegramUserId: string; firstName: string; handle?: string } | null;
  checkAuthSession: () => Promise<void>;
  loginWithOtp: (code: string) => Promise<{ success: boolean; error?: string; message?: string }>;
  logout: () => void;

  // Actions
  setView: (view: ActiveView) => void;
  toggleTheme: () => void;
  setUserId: (id: string) => void;
  openModal: (modalName: string) => void;
  closeModal: () => void;
  addToast: (message: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;

  // Data Actions
  syncFromBackend: () => Promise<void>;
  toggleTask: (taskId: string) => void;
  addTask: (title: string, category?: string) => void;
  deleteTask: (taskId: string) => void;
  completeReminder: (reminderId: string) => void;
  snoozeReminder: (reminderId: string, option?: '1h' | 'tonight' | 'tomorrow') => void;
  escalateReminder: (reminderId: string) => void;
  dropReminder: (reminderId: string) => void;
  addReminder: (title: string, dueTime?: string, category?: string) => void;
  updateTop3: (f1: string, f2: string, f3: string) => void;
  toggleTop3Item: (id: string) => void;
  toggleOnboarding: (id: string) => void;
  logHabit: (habitName: string, value: number, unit?: string) => void;
  addNote: (title: string, content: string, tags?: string[]) => void;
  createCircle: (name: string, description?: string) => void;
  sendChatMessage: (text: string) => Promise<void>;
  exportData: () => void;
  purgeData: () => Promise<void>;
}

const INITIAL_USER: UserProfile = {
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
    { id: 'f3', text: 'Send weekly sprint update to founders circle', completed: false },
  ],
};

const INITIAL_ONBOARDING: OnboardingItem[] = [
  { id: 'ob_1', label: 'Connect Telegram bot (@FewFewwDevBot)', completed: true },
  { id: 'ob_2', label: 'Define quiet hours & daily reminder window', completed: true },
  { id: 'ob_3', label: 'Schedule first 5-Stage Nudge Reminder', completed: true },
  { id: 'ob_4', label: 'Create an accountability circle with a friend', completed: true },
];

const INITIAL_REMINDERS: Reminder[] = [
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
    createdAt: new Date().toISOString(),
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
    createdAt: new Date().toISOString(),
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
      '3. Click Send and notify legal channel',
    ],
    status: 'PENDING',
    snoozeCount: 2,
    createdAt: new Date().toISOString(),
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
    createdAt: new Date().toISOString(),
  },
];

const INITIAL_TASKS: Task[] = [
  { id: 't1', title: 'Submit founding full-stack take-home assignment', category: 'Work', completed: false, createdAt: new Date().toISOString() },
  { id: 't2', title: 'Post DSA solutions and reflections on X (#100DaysOfCode)', category: 'Habits', completed: false, createdAt: new Date().toISOString() },
  { id: 't3', title: 'Follow up with vendor regarding API agreement', category: 'Work', completed: false, createdAt: new Date().toISOString() },
  { id: 't4', title: 'Buy almond milk & whole grain oats', category: 'Buy list', completed: false, createdAt: new Date().toISOString() },
  { id: 't5', title: 'Refill home first-aid supplies', category: 'Buy list', completed: true, createdAt: new Date().toISOString() },
];

const INITIAL_HABITS: Habit[] = [
  {
    id: 'h_weight',
    name: 'Weight',
    kind: 'METRIC',
    unit: 'kg',
    targetValue: 70,
    current: '72.4 kg',
    history: [
      { value: 74.2, date: 'Nov 17' },
      { value: 73.8, date: 'Nov 19' },
      { value: 73.1, date: 'Nov 21' },
      { value: 72.4, date: 'Nov 23' },
    ],
  },
  {
    id: 'h_leetcode',
    name: 'LeetCode',
    kind: 'METRIC',
    unit: 'problems',
    targetValue: 2,
    current: '11 problems solved',
    history: [
      { value: 2, date: 'Mon' },
      { value: 1, date: 'Tue' },
      { value: 3, date: 'Wed' },
      { value: 2, date: 'Thu' },
      { value: 0, date: 'Fri' },
      { value: 2, date: 'Sat' },
      { value: 1, date: 'Sun' },
    ],
  },
];

const INITIAL_CIRCLES: Circle[] = [
  { id: 'circ_1', name: 'Founders Circle', channel: 'WhatsApp', inviteCode: 'founders-2026', memberCount: 4, description: 'Weekly goal sharing & accountability' },
  { id: 'circ_2', name: 'Gym & Fitness Accountability', channel: 'Telegram', inviteCode: 'gym-beasts', memberCount: 3, description: 'Morning workouts and weight check-ins' },
];

const INITIAL_NOTES: Note[] = [
  { id: 'n1', title: 'FewFeww 5-Stage Nudge Ladder Philosophy', content: 'Inertia-breaking ladder: Soft Ping -> Direct Check -> Friction Reducer -> Social Sprint -> Graceful Drop.', tags: ['#philosophy', '#productivity'], updatedAt: '2 hours ago' },
  { id: 'n2', title: 'System Design Interview Checklist', content: 'Requirements -> API Design -> Data Model -> Scale -> Bottlenecks & Caching.', tags: ['#interviews', '#system-design'], updatedAt: 'Yesterday' },
];

const INITIAL_CHAT: ChatMessage[] = [
  { id: 'm1', sender: 'FewFeww AI', timestamp: '08:30 AM', type: 'digest_card', content: { greeting: 'Good morning, Aman! Ready to conquer your Vital Few today?' } },
  { id: 'm2', sender: 'User', timestamp: '09:15 AM', type: 'text', text: 'Remind me to follow up with vendor regarding API agreement at 2pm' },
  { id: 'm3', sender: 'FewFeww AI', timestamp: '09:15 AM', type: 'nudge_card', content: { title: 'Follow up with vendor regarding API agreement', time: 'Today, 02:00 PM', stage: 1, stageLabel: 'Stage 1: Soft Ping', note: '5-Stage Ladder initialized.' } },
];

export const useDashboardStore = create<DashboardState>((set, get) => ({
  activeView: 'dashboard',
  theme: (typeof window !== 'undefined' && (localStorage.getItem('fewfeww_theme') as 'light' | 'dark')) || 'light',
  userId: (typeof window !== 'undefined' && localStorage.getItem('fewfeww_user_id')) || '1',
  backendConnected: false,
  user: INITIAL_USER,
  onboardingChecklist: INITIAL_ONBOARDING,
  reminders: INITIAL_REMINDERS,
  tasks: INITIAL_TASKS,
  habits: INITIAL_HABITS,
  circles: INITIAL_CIRCLES,
  notes: INITIAL_NOTES,
  calendarEvents: [
    { id: 'cal_1', title: 'Submit founding take-home', date: new Date().toISOString().slice(0, 10), time: '11:30 AM', type: 'reminder', stage: 2 },
    { id: 'cal_2', title: 'Vendor API agreement sync', date: new Date().toISOString().slice(0, 10), time: '02:00 PM', type: 'meeting' },
  ],
  chatMessages: INITIAL_CHAT,
  toasts: [],
  activeModal: null,

  // Auth State
  authToken: (typeof window !== 'undefined' && localStorage.getItem('fewfeww_auth_token')) || null,
  isAuthenticated: typeof window !== 'undefined' && !!localStorage.getItem('fewfeww_auth_token'),
  telegramUser: null,

  checkAuthSession: async () => {
    const token = get().authToken;
    if (!token) return;
    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          set((state) => ({
            isAuthenticated: true,
            telegramUser: data.user,
            userId: data.user.id || state.userId,
            user: {
              ...state.user,
              id: data.user.id,
              name: data.user.firstName || state.user.name,
              handle: data.user.handle || `@tg_${data.user.telegramUserId}`,
              avatar: (data.user.firstName || 'TG').slice(0, 2).toUpperCase(),
            },
          }));
        }
      } else {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('fewfeww_auth_token');
        }
        set({ authToken: null, isAuthenticated: false, telegramUser: null });
      }
    } catch {
      // Offline fallback
    }
  },

  loginWithOtp: async (code: string) => {
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('fewfeww_auth_token', data.token);
          if (data.user?.id) {
            localStorage.setItem('fewfeww_user_id', data.user.id);
          }
        }
        set((state) => ({
          authToken: data.token,
          isAuthenticated: true,
          telegramUser: data.user,
          userId: data.user?.id || state.userId,
          user: {
            ...state.user,
            id: data.user?.id || state.user.id,
            name: data.user?.firstName || state.user.name,
            handle: data.user?.handle || `@tg_${data.user?.telegramUserId}`,
            avatar: (data.user?.firstName || 'TG').slice(0, 2).toUpperCase(),
          },
        }));
        await get().syncFromBackend();
        return { success: true };
      }
      return { success: false, error: data.error, message: data.message };
    } catch (e: any) {
      return { success: false, error: 'NETWORK_ERROR', message: e.message || 'Network request failed' };
    }
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('fewfeww_auth_token');
    }
    set({
      authToken: null,
      isAuthenticated: false,
      telegramUser: null,
    });
    get().addToast('Logged out of dashboard session', 'info');
  },

  setView: (view) => set({ activeView: view }),

  toggleTheme: () => {
    const nextTheme = get().theme === 'dark' ? 'light' : 'dark';
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', nextTheme);
      localStorage.setItem('fewfeww_theme', nextTheme);
    }
    set({ theme: nextTheme });
    get().addToast(`Switched to ${nextTheme} theme`, 'info');
  },

  setUserId: (id) => {
    localStorage.setItem('fewfeww_user_id', id);
    set({ userId: id });
    get().syncFromBackend();
  },

  openModal: (modalName) => set({ activeModal: modalName }),
  closeModal: () => set({ activeModal: null }),

  addToast: (message, type = 'info') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
    set((state) => ({ toasts: [...state.toasts, { id, message, type }] }));
    setTimeout(() => {
      get().removeToast(id);
    }, 3500);
  },

  removeToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },

  syncFromBackend: async () => {
    try {
      const headers: Record<string, string> = {};
      if (get().authToken) {
        headers['Authorization'] = `Bearer ${get().authToken}`;
      }
      const res = await fetch(`/api/dashboard/stats?userId=${encodeURIComponent(get().userId)}`, { headers });
      if (res.ok) {
        const data = await res.json();
        set((state) => ({
          backendConnected: true,
          user: data.user ? { ...state.user, ...data.user } : state.user,
          reminders: Array.isArray(data.reminders) && data.reminders.length ? data.reminders : state.reminders,
          tasks: Array.isArray(data.tasks) && data.tasks.length ? data.tasks : state.tasks,
          habits: Array.isArray(data.habits) && data.habits.length ? data.habits : state.habits,
          circles: Array.isArray(data.circles) && data.circles.length ? data.circles : state.circles,
          notes: Array.isArray(data.notes) && data.notes.length ? data.notes : state.notes,
          onboardingChecklist: Array.isArray(data.onboardingChecklist) ? data.onboardingChecklist : state.onboardingChecklist,
        }));
      } else {
        set({ backendConnected: false });
      }
    } catch (e) {
      set({ backendConnected: false });
    }
  },

  toggleTask: (taskId) => {
    set((state) => {
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return state;
      const nextCompleted = !task.completed;
      const karmaDelta = nextCompleted ? 5 : -5;
      const updatedUser = { ...state.user, karmaPoints: state.user.karmaPoints + karmaDelta };
      return {
        user: updatedUser,
        tasks: state.tasks.map((t) => (t.id === taskId ? { ...t, completed: nextCompleted } : t)),
      };
    });
    get().addToast('Task status updated! 🎯', 'success');
    fetch(`/api/dashboard/tasks/${encodeURIComponent(taskId)}/toggle?userId=${encodeURIComponent(get().userId)}`, {
      method: 'POST',
    }).catch(() => {});
  },

  addTask: (title, category = 'General') => {
    if (!title.trim()) return;
    const newTask: Task = {
      id: `t_${Date.now()}`,
      title: title.trim(),
      category: category.trim() || 'General',
      completed: false,
      createdAt: new Date().toISOString(),
    };
    set((state) => ({ tasks: [newTask, ...state.tasks] }));
    get().addToast(`Task added to "${newTask.category}"`, 'success');
    fetch('/api/dashboard/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: get().userId, title: newTask.title, category: newTask.category }),
    }).catch(() => {});
  },

  deleteTask: (taskId) => {
    set((state) => ({ tasks: state.tasks.filter((t) => t.id !== taskId) }));
    get().addToast('Task removed', 'info');
    fetch(`/api/dashboard/tasks/${encodeURIComponent(taskId)}?userId=${encodeURIComponent(get().userId)}`, {
      method: 'DELETE',
    }).catch(() => {});
  },

  completeReminder: (reminderId) => {
    set((state) => ({
      user: { ...state.user, karmaPoints: state.user.karmaPoints + 15 },
      reminders: state.reminders.map((r) =>
        r.id === reminderId ? { ...r, status: 'COMPLETED', stageLabel: 'Completed' } : r
      ),
    }));
    get().addToast('Reminder completed! +15 Karma points 🎉', 'success');
    fetch(`/api/dashboard/reminders/${encodeURIComponent(reminderId)}/complete?userId=${encodeURIComponent(get().userId)}`, {
      method: 'POST',
    }).catch(() => {});
  },

  snoozeReminder: (reminderId, option = '1h') => {
    let label = '1 hour';
    if (option === 'tonight') label = 'tonight at 8:00 PM';
    else if (option === 'tomorrow') label = 'tomorrow at 9:00 AM';

    set((state) => ({
      reminders: state.reminders.map((r) =>
        r.id === reminderId
          ? { ...r, snoozeCount: (r.snoozeCount || 0) + 1, dueTime: `Snoozed until ${label}` }
          : r
      ),
    }));
    get().addToast(`Snoozed for ${label}`, 'info');
    fetch(`/api/dashboard/reminders/${encodeURIComponent(reminderId)}/snooze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: get().userId, option }),
    }).catch(() => {});
  },

  escalateReminder: (reminderId) => {
    set((state) => ({
      reminders: state.reminders.map((r) => {
        if (r.id !== reminderId || r.status !== 'PENDING') return r;
        const nextStage = Math.min((r.nudgeStage || 1) + 1, 5);
        let stageLabel = 'Stage 2: Direct Follow-Up';
        let frictionSteps = r.frictionSteps;
        let buddyNote = r.buddyNote;
        let status: Reminder['status'] = r.status;

        if (nextStage === 3) {
          stageLabel = 'Stage 3: Friction Reducer';
          frictionSteps = [
            '1. Spend 2 minutes reading initial context',
            '2. Complete the smallest immediate step',
            '3. Mark finished without perfectionism',
          ];
        } else if (nextStage === 4) {
          stageLabel = 'Stage 4: Timebox Sprint Prompt';
          buddyNote = 'Accountability nudge prompted to circle.';
        } else if (nextStage === 5) {
          stageLabel = 'Stage 5: Guilt-Free Drop';
          status = 'DROPPED';
        }

        return { ...r, nudgeStage: nextStage, stageLabel, frictionSteps, buddyNote, status };
      }),
    }));
    get().addToast('Reminder escalated to next ladder stage', 'warning');
    fetch(`/api/dashboard/reminders/${encodeURIComponent(reminderId)}/escalate?userId=${encodeURIComponent(get().userId)}`, {
      method: 'POST',
    }).catch(() => {});
  },

  dropReminder: (reminderId) => {
    set((state) => ({
      reminders: state.reminders.map((r) =>
        r.id === reminderId ? { ...r, status: 'DROPPED', stageLabel: 'Stage 5: Guilt-Free Drop' } : r
      ),
    }));
    get().addToast('Item archived gracefully. Clean slate!', 'info');
    fetch(`/api/dashboard/reminders/${encodeURIComponent(reminderId)}/drop?userId=${encodeURIComponent(get().userId)}`, {
      method: 'POST',
    }).catch(() => {});
  },

  addReminder: (title, dueTime = 'Today, 5:00 PM', category = 'Personal') => {
    if (!title.trim()) return;
    const newRem: Reminder = {
      id: `rem_${Date.now()}`,
      title: title.trim(),
      category: category || 'Personal',
      recurrence: 'Once',
      dueTime: dueTime || 'Today, 5:00 PM',
      nudgeStage: 1,
      stageLabel: 'Stage 1: Soft Ping',
      status: 'PENDING',
      snoozeCount: 0,
      createdAt: new Date().toISOString(),
    };
    set((state) => ({ reminders: [newRem, ...state.reminders] }));
    get().addToast('Reminder created with 5-Stage Nudge Ladder active', 'success');
    fetch('/api/dashboard/reminders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: get().userId, title: newRem.title, dueTime, category }),
    }).catch(() => {});
  },

  updateTop3: (f1, f2, f3) => {
    const top3 = [
      { id: 'f1', text: f1 || 'Focus Item 1', completed: false },
      { id: 'f2', text: f2 || 'Focus Item 2', completed: false },
      { id: 'f3', text: f3 || 'Focus Item 3', completed: false },
    ];
    set((state) => ({ user: { ...state.user, top3, topFocusSet: true } }));
    get().addToast('The Vital Few — Top 3 Focus committed! 🎯', 'success');
    fetch('/api/dashboard/top3', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: get().userId, items: [f1, f2, f3] }),
    }).catch(() => {});
  },

  toggleTop3Item: (id) => {
    set((state) => {
      const item = state.user.top3.find((i) => i.id === id);
      if (!item) return state;
      const nextCompleted = !item.completed;
      const karmaDelta = nextCompleted ? 10 : -10;
      return {
        user: {
          ...state.user,
          karmaPoints: state.user.karmaPoints + karmaDelta,
          top3: state.user.top3.map((i) => (i.id === id ? { ...i, completed: nextCompleted } : i)),
        },
      };
    });
    get().addToast('Top 3 focus item completed! +10 Karma points', 'success');
    fetch('/api/dashboard/top3/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: get().userId, itemId: id }),
    }).catch(() => {});
  },

  toggleOnboarding: (id) => {
    set((state) => ({
      user: { ...state.user, karmaPoints: state.user.karmaPoints + 10 },
      onboardingChecklist: state.onboardingChecklist.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      ),
    }));
    get().addToast('Setup checklist step completed! +10 Karma', 'success');
  },

  logHabit: (habitName, value, unit = 'kg') => {
    set((state) => ({
      habits: state.habits.map((h) => {
        if (h.name.toLowerCase() !== habitName.toLowerCase()) return h;
        return {
          ...h,
          current: `${value} ${h.unit || unit}`,
          history: [...h.history, { value, date: 'Today' }],
        };
      }),
    }));
    get().addToast(`Logged habit ${habitName}: ${value} ${unit}`, 'success');
    fetch('/api/dashboard/habits/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: get().userId, habitName, value, unit }),
    }).catch(() => {});
  },

  addNote: (title, content, tags = ['#general']) => {
    if (!title.trim()) return;
    const newNote: Note = {
      id: `note_${Date.now()}`,
      title: title.trim(),
      content: content.trim(),
      tags,
      updatedAt: 'Just now',
    };
    set((state) => ({ notes: [newNote, ...state.notes] }));
    get().addToast(`Note "${newNote.title}" saved`, 'success');
  },

  createCircle: (name, description = 'Accountability group') => {
    if (!name.trim()) return;
    const newCircle: Circle = {
      id: `circ_${Date.now()}`,
      name: name.trim(),
      channel: 'WhatsApp',
      inviteCode: `few_${Math.random().toString(36).substr(2, 6)}`,
      memberCount: 1,
      description,
    };
    set((state) => ({ circles: [...state.circles, newCircle] }));
    get().addToast(`Circle "${newCircle.name}" created!`, 'success');
    fetch('/api/dashboard/circles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: get().userId, name: newCircle.name }),
    }).catch(() => {});
  },

  sendChatMessage: async (text) => {
    if (!text.trim()) return;
    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      sender: 'User',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'text',
      text: text.trim(),
    };
    set((state) => ({ chatMessages: [...state.chatMessages, userMsg] }));

    try {
      const res = await fetch('/api/dashboard/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: get().userId, message: text.trim() }),
      });
      if (res.ok) {
        const aiMsg: ChatMessage = await res.json();
        aiMsg.id = `msg_${Date.now()}_ai`;
        set((state) => ({ chatMessages: [...state.chatMessages, aiMsg] }));
        return;
      }
    } catch (e) {
      // Local fallback
    }

    setTimeout(() => {
      const lower = text.toLowerCase();
      let aiMsg: ChatMessage;

      if (lower.includes('remind')) {
        const title = text.replace(/remind me (to )?/i, '').replace(/at \d+.*$/i, '').trim() || 'New reminder';
        get().addReminder(title);
        aiMsg = {
          id: `msg_${Date.now()}_ai`,
          sender: 'FewFeww AI',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'nudge_card',
          content: {
            title,
            time: 'Today, 06:00 PM',
            stage: 1,
            stageLabel: 'Stage 1: Soft Ping',
            note: 'Nudge ladder initialized: Stage 1 soft nudge scheduled.',
          },
        };
      } else {
        aiMsg = {
          id: `msg_${Date.now()}_ai`,
          sender: 'FewFeww AI',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'text',
          text: `I've noted that! You can type "Remind me to...", "Add [item] to buy list", or "Log weight 71kg".`,
        };
      }
      set((state) => ({ chatMessages: [...state.chatMessages, aiMsg] }));
    }, 400);
  },

  exportData: () => {
    window.location.href = `/api/dashboard/export?userId=${encodeURIComponent(get().userId)}`;
    get().addToast('Exporting complete archive under India DPDP Act 2023 📦', 'success');
  },

  purgeData: async () => {
    try {
      await fetch('/api/dashboard/deleteme', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: get().userId }),
      });
    } catch (e) {}
    localStorage.removeItem('fewfeww_demo_state');
    set({
      user: INITIAL_USER,
      reminders: INITIAL_REMINDERS,
      tasks: INITIAL_TASKS,
    });
    get().addToast('All personal data purged. Clean slate initialized.', 'warning');
  },
}));
