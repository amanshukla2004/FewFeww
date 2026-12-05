import React from 'react';
import { Target, Trophy, Clock, Repeat, CheckCircle, Flame, ArrowUpRight } from 'lucide-react';
import { useDashboardStore } from '../../store/useDashboardStore';

export const DashboardOverview: React.FC = () => {
  const { user, reminders, tasks, habits, onboardingChecklist, toggleTop3Item, toggleOnboarding, openModal, setView } =
    useDashboardStore();

  const pendingReminders = reminders.filter((r) => r.status === 'PENDING');
  const completedTasks = tasks.filter((t) => t.completed);
  const completionRate = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;
  const onboardingCompleted = onboardingChecklist.filter((i) => i.completed).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* Top Greeting Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
            Good day, {user.name.split(' ')[0]}
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
            Monday, November 23 • {pendingReminders.length} reminder{pendingReminders.length === 1 ? '' : 's'} scheduled today
          </p>
        </div>

        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', padding: '6px 14px', borderRadius: 'var(--radius-full)', fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span>💡</span>
          <span><b>The 2-minute rule:</b> If an action takes under 2 minutes, complete it immediately!</span>
        </div>
      </div>

      {/* The Vital Few Focus Banner */}
      <div className="focus-banner">
        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'var(--brand-accent)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Target size={22} />
          </div>
          <div>
            <div className="focus-heading">The Vital Few — Today's Top 3 Focus</div>
            <div className="focus-desc">Pick your top 3 high-impact outcomes that truly move the needle today.</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
              {user.top3.map((item) => (
                <label key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '13px' }}>
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() => toggleTop3Item(item.id)}
                    style={{ cursor: 'pointer', accentColor: 'var(--brand-accent)' }}
                  />
                  <span style={{ textDecoration: item.completed ? 'line-through' : 'none', color: item.completed ? 'var(--text-muted)' : 'var(--text-primary)', fontWeight: item.completed ? 400 : 500 }}>
                    {item.text}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <button className="btn btn-primary" onClick={() => openModal('plan-day')}>
          Plan my day
        </button>
      </div>

      {/* Onboarding Setup Checklist */}
      <div className="card" style={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>Get set up with FewFeww</span>
            <span className="badge badge-green">
              {onboardingCompleted} of {onboardingChecklist.length} done — a minute each
            </span>
          </div>
          <div style={{ width: '120px', height: '6px', background: 'var(--bg-surface-subtle)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${(onboardingCompleted / (onboardingChecklist.length || 1)) * 100}%`, height: '100%', background: 'var(--success)', transition: 'width 200ms ease' }} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px' }}>
          {onboardingChecklist.map((item) => (
            <label key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', padding: '6px 10px', borderRadius: '6px', background: 'var(--bg-surface-subtle)', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={item.completed}
                onChange={() => toggleOnboarding(item.id)}
                style={{ accentColor: 'var(--success)', cursor: 'pointer' }}
              />
              <span style={{ textDecoration: item.completed ? 'line-through' : 'none', color: item.completed ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                {item.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">
            <span>KARMA POINTS</span>
            <Trophy size={16} color="var(--warning)" />
          </div>
          <div className="stat-val">{user.karmaPoints}</div>
          <div className="stat-sub" style={{ color: 'var(--success)' }}>
            🔥 {user.streakDays} day follow-through streak
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            <span>ACTIVE FOCUS</span>
            <Target size={16} color="var(--brand-accent)" />
          </div>
          <div className="stat-val">{completionRate}%</div>
          <div className="stat-sub">
            {completedTasks.length} of {tasks.length} to-dos conquerable
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            <span>DUE TODAY</span>
            <Clock size={16} color="var(--danger)" />
          </div>
          <div className="stat-val">{pendingReminders.length}</div>
          <div className="stat-sub">5-Stage Nudge Ladder active</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            <span>DAILY HABITS</span>
            <Repeat size={16} color="var(--purple)" />
          </div>
          <div className="stat-val">{habits.length}</div>
          <div className="stat-sub">Weight & LeetCode tracking</div>
        </div>
      </div>

      {/* Two Column Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
        {/* Left: The Week Ahead */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700 }}>The Week Ahead</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => setView('calendar')}>
              View Calendar <ArrowUpRight size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {reminders.slice(0, 4).map((rem) => (
              <div
                key={rem.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: 'var(--bg-surface-subtle)',
                }}
              >
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)' }}>{rem.title}</div>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    ⏰ {rem.dueTime} • <span className={`badge badge-stage-${rem.nudgeStage}`}>{rem.stageLabel}</span>
                  </div>
                </div>
                <span className="badge badge-stage-1">{rem.category}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Quantified Habits Summary */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Habit Streaks & Metrics</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => setView('habits')}>
              All Habits <ArrowUpRight size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {habits.map((habit) => (
              <div key={habit.id} style={{ padding: '14px', borderRadius: '10px', background: 'var(--bg-surface-subtle)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '14px', fontWeight: 600 }}>{habit.name}</span>
                  <span className="badge badge-green">Active Metric</span>
                </div>
                <div style={{ fontSize: '20px', fontWeight: 700, margin: '8px 0 4px 0', color: 'var(--brand-accent)' }}>
                  {habit.current || '72.4 kg'}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {habit.history.length} logged data points recorded
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
