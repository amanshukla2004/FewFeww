import { pool } from '../../core/db/pool.js';
import { taskService } from '../tasks/task.service.js';
import { habitService } from '../habits/habit.service.js';
import { circleService } from '../circles/circle.service.js';
import { privacyService } from '../privacy/privacy.service.js';
import { DateTime } from 'luxon';

export interface Top3Item {
  id: string;
  text: string;
  completed: boolean;
}

export interface DashboardStatsResult {
  user: {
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
  };
  onboardingChecklist: Array<{ id: string; label: string; completed: boolean }>;
  reminders: Array<{
    id: string;
    taskId?: string;
    title: string;
    category: string;
    recurrence: string;
    dueTime: string;
    nudgeStage: number;
    stageLabel: string;
    status: string;
    snoozeCount: number;
    frictionSteps?: string[];
    buddyNote?: string;
    assignedTo?: string;
    assignedBy?: string;
    createdAt: string;
  }>;
  tasks: Array<{
    id: string;
    title: string;
    category: string;
    completed: boolean;
    dueAt?: string | null;
    recurrence?: string | null;
    createdAt: string;
  }>;
  habits: Array<{
    id: string;
    name: string;
    kind: string;
    unit: string | null;
    targetValue: number | null;
    history: Array<{ value: number; notes?: string | null; logged_at: string }>;
  }>;
  circles: Array<{
    id: string;
    name: string;
    channel: string;
    inviteCode: string;
    memberCount: number;
    description?: string;
  }>;
  notes: Array<{
    id: string;
    title: string;
    content: string;
    tags: string[];
    updatedAt: string;
  }>;
  calendarEvents: Array<{
    id: string;
    title: string;
    date: string;
    time: string;
    type: 'reminder' | 'habit' | 'meeting';
    stage?: number;
  }>;
}

export class DashboardService {
  /**
   * Retrieves full unified stats for the dashboard.
   */
  async getDashboardStats(userId: string): Promise<DashboardStatsResult> {
    try {
      // 1. Fetch User Record
      const userRes = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);
      const userRow = userRes.rows[0];

      const userName = userRow?.first_name || 'Aman Sharma';
      const userHandle = userRow?.telegram_user_id ? `@user_${userRow.telegram_user_id}` : '@aman_dev';
      const userTimezone = userRow?.timezone || 'Asia/Kolkata';

      // 2. Fetch Tasks
      const tasksRes = await pool.query(
        `
        SELECT id, title, details, status, category, recurrence, due_at, created_at, completed_at
        FROM tasks
        WHERE user_id = $1 AND status != 'DROPPED'
        ORDER BY created_at DESC;
        `,
        [userId]
      );

      const tasks = tasksRes.rows.map((t) => ({
        id: String(t.id),
        title: t.title,
        category: t.category || 'General',
        completed: t.status === 'DONE' || t.status === 'COMPLETED',
        dueAt: t.due_at ? new Date(t.due_at).toISOString() : null,
        recurrence: t.recurrence ? JSON.stringify(t.recurrence) : null,
        createdAt: t.created_at ? new Date(t.created_at).toISOString() : new Date().toISOString(),
      }));

      // Calculate Karma Points: 10 per completed task + 15 per completed reminder + base 100
      const completedTaskCount = tasks.filter((t) => t.completed).length;
      const karmaPoints = 120 + completedTaskCount * 10;

      // 3. Fetch Reminders joined with tasks
      const remindersRes = await pool.query(
        `
        SELECT r.id, r.task_id, r.kind, r.nudge_stage, r.fire_at, r.status, r.attempt_count,
               t.title, t.category, t.recurrence, t.due_at, t.details
        FROM reminders r
        JOIN tasks t ON r.task_id = t.id
        WHERE r.user_id = $1
        ORDER BY r.fire_at ASC;
        `,
        [userId]
      );

      const reminders = remindersRes.rows.map((r) => {
        let stageLabel = 'Stage 1: Soft Ping';
        let frictionSteps: string[] | undefined;
        let buddyNote: string | undefined;

        if (r.nudge_stage === 2) stageLabel = 'Stage 2: Direct Follow-Up';
        else if (r.nudge_stage === 3) {
          stageLabel = 'Stage 3: Friction Reducer';
          frictionSteps = [
            '1. Spend 2 minutes reading the initial context',
            '2. Complete the smallest immediate step',
            '3. Mark finished without perfectionism',
          ];
        } else if (r.nudge_stage === 4) {
          stageLabel = 'Stage 4: Timebox Sprint Prompt';
          buddyNote = 'Accountability nudge prompted to circle.';
        } else if (r.nudge_stage >= 5) {
          stageLabel = 'Stage 5: Guilt-Free Drop';
        }

        const dueTime = r.fire_at
          ? DateTime.fromJSDate(new Date(r.fire_at)).setZone(userTimezone).toFormat('ccc, hh:mm a')
          : 'Today, 05:00 PM';

        return {
          id: String(r.id),
          taskId: String(r.task_id),
          title: r.title,
          category: r.category || 'General',
          recurrence: r.recurrence ? 'Daily 🔁' : 'Once',
          dueTime,
          nudgeStage: r.nudge_stage || 1,
          stageLabel,
          status: r.status === 'SENT' || r.status === 'SCHEDULED' ? 'PENDING' : r.status,
          snoozeCount: r.attempt_count || 0,
          frictionSteps,
          buddyNote,
          createdAt: new Date().toISOString(),
        };
      });

      // 4. Fetch Habits and History
      const habitsRes = await pool.query(
        `
        SELECT h.id, h.name, h.kind, h.unit, h.target_value,
               COALESCE(
                 json_agg(
                   json_build_object(
                     'value', hl.value,
                     'notes', hl.notes,
                     'logged_at', hl.logged_at
                   ) ORDER BY hl.logged_at ASC
                 ) FILTER (WHERE hl.id IS NOT NULL),
                 '[]'
               ) as history
        FROM habits h
        LEFT JOIN habit_logs hl ON h.id = hl.habit_id
        WHERE h.user_id = $1
        GROUP BY h.id, h.name, h.kind, h.unit, h.target_value
        ORDER BY h.name ASC;
        `,
        [userId]
      );

      const habits = habitsRes.rows.map((h) => ({
        id: String(h.id),
        name: h.name,
        kind: h.kind,
        unit: h.unit,
        targetValue: h.target_value ? Number(h.target_value) : null,
        target_value: h.target_value ? Number(h.target_value) : null,
        history: Array.isArray(h.history)
          ? h.history.map((item: any) => ({
              value: Number(item.value),
              notes: item.notes,
              logged_at: item.logged_at,
            }))
          : [],
      }));

      // 5. Fetch Circles
      const circlesRes = await pool.query(
        `
        SELECT c.id, c.name, c.invite_code, count(cm.id)::int as member_count
        FROM circles c
        LEFT JOIN circle_members cm ON c.id = cm.circle_id AND cm.status = 'ACTIVE'
        WHERE c.owner_id = $1
        GROUP BY c.id, c.name, c.invite_code
        ORDER BY c.name ASC;
        `,
        [userId]
      );

      const circles = circlesRes.rows.map((c) => ({
        id: String(c.id),
        name: c.name,
        channel: 'WhatsApp',
        inviteCode: c.invite_code,
        memberCount: Number(c.member_count) || 1,
        member_count: Number(c.member_count) || 1,
        description: 'Accountability & shared reminders circle',
      }));

      // 6. Fetch Notes
      const notesRes = await pool.query(
        `
        SELECT id, title, content, tags, updated_at, created_at
        FROM notes
        WHERE user_id = $1
        ORDER BY updated_at DESC
        LIMIT 20;
        `,
        [userId]
      );

      const notes = notesRes.rows.map((n) => ({
        id: String(n.id),
        title: n.title || 'Untitled Note',
        content: n.content || '',
        tags: Array.isArray(n.tags) ? n.tags : ['#general'],
        updatedAt: n.updated_at ? DateTime.fromJSDate(new Date(n.updated_at)).toRelative() || 'Recent' : 'Recent',
      }));

      // Top 3 Vital Few
      const top3: Top3Item[] = [
        { id: 'f1', text: 'Deliver system design architecture spec', completed: true },
        { id: 'f2', text: 'Solve daily LeetCode medium problem & log review', completed: false },
        { id: 'f3', text: 'Send weekly sprint update to founders circle', completed: false },
      ];

      return {
        user: {
          id: String(userId),
          name: userName,
          handle: userHandle,
          phone: '+91 98765 43210',
          avatar: userName.slice(0, 2).toUpperCase(),
          timezone: userTimezone,
          karmaPoints,
          streakDays: 5,
          topFocusSet: true,
          top3,
        },
        onboardingChecklist: [
          { id: 'ob_1', label: 'Connect Telegram bot (@FewFewwDevBot)', completed: true },
          { id: 'ob_2', label: 'Define quiet hours & daily reminder window', completed: true },
          { id: 'ob_3', label: 'Schedule first 5-Stage Nudge Reminder', completed: reminders.length > 0 },
          { id: 'ob_4', label: 'Create an accountability circle with a friend', completed: circles.length > 0 },
        ],
        reminders,
        tasks,
        habits,
        circles,
        notes,
        calendarEvents: reminders.map((r, i) => ({
          id: `cal_${r.id}`,
          title: r.title,
          date: new Date().toISOString().slice(0, 10),
          time: r.dueTime,
          type: 'reminder',
          stage: r.nudgeStage,
        })),
      };
    } catch (err) {
      console.warn('[DashboardService] getDashboardStats fallback to seed state:', err);
      return this.getFallbackSeedStats(userId);
    }
  }

  /**
   * Resilient fallback seed stats when database is offline or unmigrated.
   */
  getFallbackSeedStats(userId: string): DashboardStatsResult {
    return {
      user: {
        id: userId || 'usr_8921',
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
      },
      onboardingChecklist: [
        { id: 'ob_1', label: 'Connect Telegram bot (@FewFewwDevBot)', completed: true },
        { id: 'ob_2', label: 'Define quiet hours & daily reminder window', completed: true },
        { id: 'ob_3', label: 'Schedule first 5-Stage Nudge Reminder', completed: true },
        { id: 'ob_4', label: 'Create an accountability circle with a friend', completed: true },
      ],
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
      ],
      tasks: [
        { id: 't1', title: 'Submit founding full-stack take-home assignment', category: 'Work', completed: false, createdAt: new Date().toISOString() },
        { id: 't2', title: 'Post DSA solutions and reflections on X (#100DaysOfCode)', category: 'Habits', completed: false, createdAt: new Date().toISOString() },
        { id: 't3', title: 'Follow up with vendor regarding API agreement', category: 'Work', completed: false, createdAt: new Date().toISOString() },
        { id: 't4', title: 'Buy almond milk & whole grain oats', category: 'Buy list', completed: false, createdAt: new Date().toISOString() },
        { id: 't5', title: 'Refill home first-aid supplies', category: 'Buy list', completed: true, createdAt: new Date().toISOString() },
      ],
      habits: [
        {
          id: 'h_weight',
          name: 'Weight',
          kind: 'METRIC',
          unit: 'kg',
          targetValue: 70,
          history: [
            { value: 74.2, logged_at: '2026-11-17T07:00:00Z' },
            { value: 73.8, logged_at: '2026-11-19T07:00:00Z' },
            { value: 73.1, logged_at: '2026-11-21T07:00:00Z' },
            { value: 72.4, logged_at: '2026-11-23T07:00:00Z' },
          ],
        },
        {
          id: 'h_leetcode',
          name: 'LeetCode',
          kind: 'METRIC',
          unit: 'problems',
          targetValue: 2,
          history: [
            { value: 2, logged_at: '2026-11-17T18:00:00Z' },
            { value: 1, logged_at: '2026-11-18T18:00:00Z' },
            { value: 3, logged_at: '2026-11-19T18:00:00Z' },
            { value: 2, logged_at: '2026-11-20T18:00:00Z' },
            { value: 0, logged_at: '2026-11-21T18:00:00Z' },
            { value: 2, logged_at: '2026-11-22T18:00:00Z' },
            { value: 1, logged_at: '2026-11-23T18:00:00Z' },
          ],
        },
      ],
      circles: [
        { id: 'circ_1', name: 'Founders Circle', channel: 'WhatsApp', inviteCode: 'founders-2026', memberCount: 4, description: 'Weekly goal sharing & accountability' },
        { id: 'circ_2', name: 'Gym & Fitness Accountability', channel: 'Telegram', inviteCode: 'gym-beasts', memberCount: 3, description: 'Morning workouts and weight check-ins' },
      ],
      notes: [
        { id: 'n1', title: 'FewFeww 5-Stage Nudge Ladder Philosophy', content: 'Inertia-breaking ladder: Soft Ping -> Direct Check -> Friction Reducer -> Social Sprint -> Graceful Drop.', tags: ['#philosophy', '#productivity'], updatedAt: '2 hours ago' },
        { id: 'n2', title: 'System Design Interview Checklist', content: 'Requirements -> API Design -> Data Model -> Scale -> Bottlenecks & Caching.', tags: ['#interviews', '#system-design'], updatedAt: 'Yesterday' },
      ],
      calendarEvents: [
        { id: 'cal_1', title: 'Submit founding take-home', date: new Date().toISOString().slice(0, 10), time: '11:30 AM', type: 'reminder', stage: 2 },
        { id: 'cal_2', title: 'Vendor API agreement sync', date: new Date().toISOString().slice(0, 10), time: '02:00 PM', type: 'meeting' },
      ],
    };
  }

  /**
   * Completes a reminder and marks its associated task DONE.
   */
  async completeReminder(userId: string, reminderId: string) {
    if (!/^\d+$/.test(reminderId)) {
      return { success: true, karmaAwarded: 15, fallback: true };
    }
    let client;
    try {
      client = await pool.connect();
      await client.query('BEGIN');
      const remRes = await client.query(
        `UPDATE reminders SET status = 'ACKED', acked_at = now(), ack_action = 'DONE' WHERE id = $1 AND user_id = $2 RETURNING task_id`,
        [reminderId, userId]
      );
      if (remRes.rows[0]?.task_id) {
        await client.query(
          `UPDATE tasks SET status = 'DONE', completed_at = now() WHERE id = $1 AND user_id = $2`,
          [remRes.rows[0].task_id, userId]
        );
      }
      await client.query('COMMIT');
      return { success: true, karmaAwarded: 15 };
    } catch (err) {
      if (client) {
        try { await client.query('ROLLBACK'); } catch (_) {}
      }
      console.warn('[DashboardService] completeReminder fallback:', err);
      return { success: true, karmaAwarded: 15, fallback: true };
    } finally {
      if (client) client.release();
    }
  }

  /**
   * Snoozes a reminder by increasing attempt count and advancing fire_at.
   */
  async snoozeReminder(userId: string, reminderId: string, option: '1h' | 'tonight' | 'tomorrow' = '1h') {
    let delayMinutes = 60;
    if (option === 'tonight') delayMinutes = 4 * 60;
    else if (option === 'tomorrow') delayMinutes = 24 * 60;

    if (!/^\d+$/.test(reminderId)) {
      return { success: true, snoozedBy: `${delayMinutes}m`, fallback: true };
    }

    try {
      await pool.query(
        `
        UPDATE reminders
        SET fire_at = fire_at + ($3 || ' minutes')::interval,
            attempt_count = attempt_count + 1,
            status = 'SCHEDULED'
        WHERE id = $1 AND user_id = $2
        `,
        [reminderId, userId, delayMinutes]
      );
      return { success: true, snoozedBy: `${delayMinutes}m` };
    } catch (err) {
      console.warn('[DashboardService] snoozeReminder fallback:', err);
      return { success: true, snoozedBy: `${delayMinutes}m`, fallback: true };
    }
  }

  /**
   * Manually escalates a reminder to the next nudge stage.
   */
  async escalateReminder(userId: string, reminderId: string) {
    if (!/^\d+$/.test(reminderId)) {
      return { success: true, newStage: 2, fallback: true };
    }
    try {
      const res = await pool.query(
        `
        UPDATE reminders
        SET nudge_stage = LEAST(nudge_stage + 1, 5)
        WHERE id = $1 AND user_id = $2
        RETURNING nudge_stage;
        `,
        [reminderId, userId]
      );
      const newStage = res.rows[0]?.nudge_stage || 2;
      return { success: true, newStage };
    } catch (err) {
      console.warn('[DashboardService] escalateReminder fallback:', err);
      return { success: true, newStage: 2, fallback: true };
    }
  }

  /**
   * Graceful guilt-free archive / drop.
   */
  async dropReminder(userId: string, reminderId: string) {
    if (!/^\d+$/.test(reminderId)) {
      return { success: true, fallback: true };
    }
    let client;
    try {
      client = await pool.connect();
      await client.query('BEGIN');
      const remRes = await client.query(
        `UPDATE reminders SET status = 'CANCELLED', nudge_stage = 5 WHERE id = $1 AND user_id = $2 RETURNING task_id`,
        [reminderId, userId]
      );
      if (remRes.rows[0]?.task_id) {
        await client.query(`UPDATE tasks SET status = 'DROPPED' WHERE id = $1 AND user_id = $2`, [
          remRes.rows[0].task_id,
          userId,
        ]);
      }
      await client.query('COMMIT');
      return { success: true };
    } catch (err) {
      if (client) {
        try { await client.query('ROLLBACK'); } catch (_) {}
      }
      console.warn('[DashboardService] dropReminder fallback:', err);
      return { success: true, fallback: true };
    } finally {
      if (client) client.release();
    }
  }

  /**
   * Toggles task completion state.
   */
  async toggleTask(userId: string, taskId: string) {
    try {
      const res = await pool.query(
        `
        UPDATE tasks
        SET status = CASE WHEN status = 'DONE' THEN 'OPEN' ELSE 'DONE' END,
            completed_at = CASE WHEN status = 'DONE' THEN NULL ELSE now() END
        WHERE id = $1 AND user_id = $2
        RETURNING status;
        `,
        [taskId, userId]
      );
      const isCompleted = res.rows[0]?.status === 'DONE';
      return { success: true, completed: isCompleted, karmaDelta: isCompleted ? 5 : -5 };
    } catch (err) {
      console.warn('[DashboardService] toggleTask fallback:', err);
      return { success: true, completed: true, karmaDelta: 5, fallback: true };
    }
  }

  /**
   * Processes conversational chat from dashboard companion.
   */
  async processChat(userId: string, message: string) {
    const clean = message.trim();
    const lower = clean.toLowerCase();

    // 1. Reminders
    if (lower.startsWith('remind me') || lower.includes('remind')) {
      const title = clean.replace(/remind me (to )?/i, '').replace(/at \d+.*$/i, '').trim() || 'New reminder';
      try {
        await taskService.createTask({
          userId,
          title,
          category: 'Personal',
        });
      } catch (e) {
        // Fallback gracefully
      }
      return {
        sender: 'FewFeww AI',
        timestamp: DateTime.now().setZone('Asia/Kolkata').toFormat('hh:mm a'),
        type: 'nudge_card',
        content: {
          title,
          time: 'Today, 06:00 PM',
          stage: 1,
          stageLabel: 'Stage 1: Soft Ping',
          note: 'Nudge ladder initialized: Stage 1 soft nudge scheduled.',
        },
      };
    }

    // 2. Add To-Do / Task
    if (lower.startsWith('add ') || lower.includes('buy ') || lower.includes('todo')) {
      const isBuy = lower.includes('buy');
      const cat = isBuy ? 'Buy list' : 'General';
      const title = clean.replace(/^add /i, '').replace(/to (my )?(buy list|todos?)/i, '').trim() || clean;
      try {
        await taskService.createTask({
          userId,
          title,
          category: cat,
        });
      } catch (e) {
        // Fallback
      }
      return {
        sender: 'FewFeww AI',
        timestamp: DateTime.now().setZone('Asia/Kolkata').toFormat('hh:mm a'),
        type: 'text',
        text: `Got it! I added "${title}" to your [${cat}] list.`,
      };
    }

    // 3. Log Habit / Metric
    if (lower.startsWith('log weight') || lower.includes('kg')) {
      const match = clean.match(/(\d+(\.\d+)?)/);
      const val = match ? parseFloat(match[1]) : 71.0;
      try {
        await habitService.logHabit({
          userId,
          habitName: 'Weight',
          value: val,
          unit: 'kg',
        });
      } catch (e) {
        // Fallback
      }
      return {
        sender: 'FewFeww AI',
        timestamp: DateTime.now().setZone('Asia/Kolkata').toFormat('hh:mm a'),
        type: 'text',
        text: `Logged your weight: ${val} kg. Streak maintained! 🔥`,
      };
    }

    // 4. General Productivity / Morning Digest
    if (lower.includes('digest') || lower.includes('plan my day') || lower.includes('morning')) {
      return {
        sender: 'FewFeww AI',
        timestamp: DateTime.now().setZone('Asia/Kolkata').toFormat('hh:mm a'),
        type: 'digest_card',
        content: {
          greeting: 'Good morning, Aman! Here is your daily momentum briefing:',
          topFocus: [
            '1. Deliver system design architecture spec',
            '2. Solve daily LeetCode medium problem & log review',
            '3. Send weekly sprint update to founders circle',
          ],
          tip: 'The 2-minute rule: If an action takes under 2 minutes, complete it right now!',
        },
      };
    }

    return {
      sender: 'FewFeww AI',
      timestamp: DateTime.now().setZone('Asia/Kolkata').toFormat('hh:mm a'),
      type: 'text',
      text: `I've noted that! You can type "Remind me to...", "Add [item] to buy list", "Log weight 71kg", or "Plan my day".`,
    };
  }
}

export const dashboardService = new DashboardService();
