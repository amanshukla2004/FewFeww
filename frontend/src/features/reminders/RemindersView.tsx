import React, { useState } from 'react';
import { Plus, Check, Clock, TrendingUp, Archive, HelpCircle } from 'lucide-react';
import { useDashboardStore } from '../../store/useDashboardStore';

export const RemindersView: React.FC = () => {
  const { reminders, completeReminder, snoozeReminder, escalateReminder, dropReminder, openModal } =
    useDashboardStore();

  const [scopeTab, setScopeTab] = useState<'my' | 'to_me' | 'by_me'>('my');
  const [filterTab, setFilterTab] = useState<'all' | 'pending' | 'escalated' | 'completed'>('all');
  const [showExplainer, setShowExplainer] = useState(false);

  // Filter list
  let list = reminders;
  if (scopeTab === 'my') {
    list = list.filter((r) => !r.assignedBy || r.assignedBy === 'me');
  } else if (scopeTab === 'to_me') {
    list = list.filter((r) => r.assignedBy && r.assignedBy !== 'me');
  } else if (scopeTab === 'by_me') {
    list = list.filter((r) => r.assignedTo && r.assignedTo !== 'me');
  }

  if (filterTab === 'pending') {
    list = list.filter((r) => r.status === 'PENDING');
  } else if (filterTab === 'escalated') {
    list = list.filter((r) => r.status === 'PENDING' && r.nudgeStage >= 2);
  } else if (filterTab === 'completed') {
    list = list.filter((r) => r.status === 'COMPLETED');
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Reminders & 5-Stage Nudge Ladder
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
            Smart follow-through that breaks inertia and reduces friction instead of producing anxiety.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowExplainer(!showExplainer)}>
            <HelpCircle size={14} />
            <span>How Nudge Ladder Works</span>
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => openModal('add-reminder')}>
            <Plus size={14} />
            <span>+ Reminder</span>
          </button>
        </div>
      </div>

      {/* Explainer Box */}
      {showExplainer && (
        <div className="card" style={{ marginBottom: '20px', background: 'var(--bg-surface-subtle)', borderColor: 'var(--border-strong)' }}>
          <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '8px' }}>⚡ The 5-Stage Follow-Through Ladder</h4>
          <ol style={{ fontSize: '12.5px', color: 'var(--text-secondary)', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <li><b>Stage 1: Soft Ping</b> — Polite, non-intrusive reminder when due.</li>
            <li><b>Stage 2: Direct Follow-Up</b> — Clear status check with 1-tap options.</li>
            <li><b>Stage 3: Friction Reducer</b> — Deconstructs task into 3 effortless micro-steps to defeat procrastination.</li>
            <li><b>Stage 4: Timebox Sprint</b> — Prompts a 15-min focused work burst or accountability circle notification.</li>
            <li><b>Stage 5: Guilt-Free Drop</b> — Gracefully archives expired tasks. No guilt, clean slate.</li>
          </ol>
        </div>
      )}

      {/* Scope Filter Pills */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <button
          className={`btn btn-sm ${scopeTab === 'my' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setScopeTab('my')}
        >
          My Reminders ({reminders.filter((r) => !r.assignedBy || r.assignedBy === 'me').length})
        </button>
        <button
          className={`btn btn-sm ${scopeTab === 'to_me' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setScopeTab('to_me')}
        >
          To Me (0)
        </button>
        <button
          className={`btn btn-sm ${scopeTab === 'by_me' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setScopeTab('by_me')}
        >
          By Me (0)
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px', marginBottom: '20px' }}>
        <button className={`btn-ghost btn-sm ${filterTab === 'all' ? 'active' : ''}`} style={{ fontWeight: filterTab === 'all' ? 700 : 500 }} onClick={() => setFilterTab('all')}>
          All ({reminders.length})
        </button>
        <button className={`btn-ghost btn-sm ${filterTab === 'pending' ? 'active' : ''}`} style={{ fontWeight: filterTab === 'pending' ? 700 : 500 }} onClick={() => setFilterTab('pending')}>
          Pending ({reminders.filter((r) => r.status === 'PENDING').length})
        </button>
        <button className={`btn-ghost btn-sm ${filterTab === 'escalated' ? 'active' : ''}`} style={{ fontWeight: filterTab === 'escalated' ? 700 : 500 }} onClick={() => setFilterTab('escalated')}>
          Escalated (Stages 2–4) ({reminders.filter((r) => r.status === 'PENDING' && r.nudgeStage >= 2).length})
        </button>
        <button className={`btn-ghost btn-sm ${filterTab === 'completed' ? 'active' : ''}`} style={{ fontWeight: filterTab === 'completed' ? 700 : 500 }} onClick={() => setFilterTab('completed')}>
          Completed ({reminders.filter((r) => r.status === 'COMPLETED').length})
        </button>
      </div>

      {/* Reminder Cards Feed */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {list.map((rem) => (
          <div key={rem.id} className="card" style={{ opacity: rem.status === 'DROPPED' ? 0.6 : 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span className={`badge badge-stage-${rem.nudgeStage}`}>{rem.stageLabel}</span>
                  <span className="badge badge-stage-1">{rem.category}</span>
                  {rem.snoozeCount > 0 && (
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Snoozed {rem.snoozeCount}x</span>
                  )}
                </div>
                <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', textDecoration: rem.status === 'COMPLETED' ? 'line-through' : 'none' }}>
                  {rem.title}
                </h3>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  ⏰ {rem.dueTime}
                </div>
              </div>

              {/* Action Buttons */}
              {rem.status === 'PENDING' && (
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <button className="btn btn-primary btn-sm" onClick={() => completeReminder(rem.id)}>
                    <Check size={14} />
                    <span>Done (+15 pts)</span>
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={() => snoozeReminder(rem.id, '1h')}>
                    <Clock size={14} />
                    <span>+1h</span>
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={() => escalateReminder(rem.id)} title="Escalate ladder stage">
                    <TrendingUp size={14} />
                    <span>Escalate</span>
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => dropReminder(rem.id)} title="Drop without guilt">
                    <Archive size={14} />
                  </button>
                </div>
              )}
            </div>

            {/* Stage 3: Friction Reducer Subtasks */}
            {rem.nudgeStage === 3 && rem.frictionSteps && rem.status === 'PENDING' && (
              <div style={{ marginTop: '14px', padding: '12px 14px', borderRadius: '8px', background: 'var(--bg-surface-subtle)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#ea580c', marginBottom: '6px' }}>
                  ⚡ Stage 3 Friction Reducer (2-minute micro-steps):
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {rem.frictionSteps.map((step, idx) => (
                    <div key={idx} style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {step}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Stage 4: Circle Note */}
            {rem.nudgeStage === 4 && rem.buddyNote && rem.status === 'PENDING' && (
              <div style={{ marginTop: '10px', fontSize: '12px', color: 'var(--purple)', background: 'var(--purple-subtle)', padding: '6px 10px', borderRadius: '6px' }}>
                👥 {rem.buddyNote}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
