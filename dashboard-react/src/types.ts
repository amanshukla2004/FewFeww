export interface Top3Item {
  id: string;
  text: string;
  completed: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  phone: string;
  avatar: string;
  timezone: string;
  karmaPoints: number;
  streakDays: number;
  topFocusSet: boolean;
  top3: Top3Item[];
}

export interface OnboardingItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface Reminder {
  id: string;
  taskId?: string;
  title: string;
  category: string;
  recurrence: string;
  dueTime: string;
  nudgeStage: number; // 1 to 5
  stageLabel: string;
  status: 'PENDING' | 'COMPLETED' | 'DROPPED';
  snoozeCount: number;
  frictionSteps?: string[];
  buddyNote?: string;
  assignedTo?: string;
  assignedBy?: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  category: string;
  completed: boolean;
  dueAt?: string | null;
  recurrence?: string | null;
  createdAt: string;
}

export interface HabitHistoryItem {
  value: number;
  notes?: string | null;
  logged_at?: string;
  date?: string;
}

export interface Habit {
  id: string;
  name: string;
  kind: string;
  unit: string | null;
  targetValue?: number | null;
  current?: string;
  history: HabitHistoryItem[];
}

export interface Circle {
  id: string;
  name: string;
  channel: string;
  inviteCode: string;
  memberCount: number;
  description?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  updatedAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  type: 'reminder' | 'habit' | 'meeting';
  stage?: number;
}

export interface ChatMessage {
  id: string;
  sender: 'User' | 'FewFeww AI';
  timestamp: string;
  type: 'text' | 'nudge_card' | 'digest_card';
  text?: string;
  content?: any;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
}

export type ActiveView =
  | 'dashboard'
  | 'chat'
  | 'calendar'
  | 'reminders'
  | 'todos'
  | 'habits'
  | 'notes'
  | 'circles'
  | 'settings'
  | 'roadmap';
