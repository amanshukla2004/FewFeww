/**
 * FewFeww v2 Creative Seed Data
 * Tailored specifically to the 5-Stage Nudge Ladder & Follow-Through Velocity
 */
export const initialV2State = {
  user: {
    name: 'Aman Shukla',
    handle: '@amanshukla',
    karmaScore: 420,
    momentumScore: 84, // 0 - 100% daily velocity
    quietHours: { enabled: true, start: '22:00', end: '07:00' },
    activeChannels: {
      telegram: { status: 'connected', handle: '@FewFewwDevBot' },
      whatsapp: { status: 'active', phone: '+91 98765 43210' },
    }
  },

  // The Vital Top 3 priorities (Today's morning plan digest)
  vitalFocus: [
    { id: 'v1', title: 'Review Distributed Sharding RFC with Core Team', category: 'Engineering', dueTime: '11:00 AM', completed: false, stage: 1 },
    { id: 'v2', title: 'Submit DPDP Compliance Audit Report', category: 'Legal', dueTime: '03:30 PM', completed: true, stage: 0 },
    { id: 'v3', title: 'Ship 5-Stage Nudge Escalation Engine to Staging', category: 'Product', dueTime: '06:00 PM', completed: false, stage: 2 },
  ],

  // Active Nudge Ladder items currently in flight
  nudgeLadderItems: [
    {
      id: 'nl-1',
      title: 'Review System Design Doc for Vector Retrieval',
      dueOriginal: 'Yesterday, 4:00 PM',
      currentStage: 3, // Stage 3: Friction Reducer
      stageName: 'Friction Reducer (Micro-Chunker)',
      frictionSubtasks: [
        'Open Vector Architecture section (2 min)',
        'Read HNSW indexing tradeoff bullet points (3 min)',
        'Leave 1 inline question or approval stamp (1 min)'
      ],
      assignedCircle: 'Core Systems',
      status: 'active'
    },
    {
      id: 'nl-2',
      title: 'Call Accountant regarding Q3 TDS filings',
      dueOriginal: 'Today, 10:00 AM',
      currentStage: 1, // Stage 1: Gentle Whisper
      stageName: 'Gentle Whisper (+2h Follow-up)',
      frictionSubtasks: [],
      assignedCircle: 'Personal Finance',
      status: 'active'
    },
    {
      id: 'nl-3',
      title: 'Sign and return revised SaaS contract',
      dueOriginal: '3 days ago',
      currentStage: 4, // Stage 4: Circle Ping
      stageName: 'Circle Social Ping (Awaiting Peer Bump)',
      frictionSubtasks: [],
      assignedCircle: 'Founders Circle',
      peerNotified: 'Rohan Sharma',
      status: 'active'
    }
  ],

  // Habits with 52-week activity contribution data & weight trends
  habits: [
    {
      id: 'h-weight',
      name: 'Morning Weigh-in',
      current: 82.4,
      target: 78.0,
      unit: 'kg',
      streak: 18,
      trend: [85.0, 84.5, 84.0, 83.6, 83.0, 82.8, 82.4],
      history: [
        { date: '2026-11-17', val: 83.6 },
        { date: '2026-11-19', val: 83.0 },
        { date: '2026-11-21', val: 82.8 },
        { date: '2026-11-23', val: 82.4 },
      ]
    },
    {
      id: 'h-leetcode',
      name: 'Algorithm Mastery',
      current: 4,
      target: 5,
      unit: 'problems/day',
      streak: 9,
      weeklyDays: [true, true, true, true, false, true, true]
    }
  ],

  // Accountability Circles
  circles: [
    { id: 'c-1', name: 'Core Founders', members: 4, activeNudges: 2, icon: '⚡', inviteCode: 'c_founders_7x' },
    { id: 'c-2', name: 'Engineering LeetCode Club', members: 12, activeNudges: 5, icon: '💻', inviteCode: 'c_algo_squad' },
    { id: 'c-3', name: 'Health & Workout Sprint', members: 3, activeNudges: 1, icon: '🏃', inviteCode: 'c_fit_tribe' }
  ],

  // Focus Sanctuary sessions
  focusStats: {
    todayMinutes: 75,
    streakDays: 4,
    soundscape: 'deep-space-drone' // synthesized Web Audio
  }
};
