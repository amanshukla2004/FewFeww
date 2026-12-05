import React, { useState } from 'react';
import { Users, Plus, Share2, Copy } from 'lucide-react';
import { useDashboardStore } from '../../store/useDashboardStore';

export const CirclesView: React.FC = () => {
  const { circles, createCircle, addToast } = useDashboardStore();
  const [newCircleName, setNewCircleName] = useState('');
  const [newCircleDesc, setNewCircleDesc] = useState('');

  const handleCopy = (inviteCode: string) => {
    navigator.clipboard?.writeText(`https://t.me/FewFewwDevBot?start=join_${inviteCode}`);
    addToast('Invite link copied to clipboard!', 'success');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Circles & Social Accountability
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Tie high-stakes reminders into trusted peer groups and Stage 4 follow-through nudges.
          </p>
        </div>
      </div>

      {/* Create Circle Form */}
      <div className="card" style={{ marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="New circle name (e.g. Founders Mastermind)..."
          value={newCircleName}
          onChange={(e) => setNewCircleName(e.target.value)}
          style={{ flex: 1, minWidth: '220px', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-surface-subtle)', color: 'var(--text-primary)', fontSize: '13.5px' }}
        />
        <input
          type="text"
          placeholder="Brief description..."
          value={newCircleDesc}
          onChange={(e) => setNewCircleDesc(e.target.value)}
          style={{ flex: 1, minWidth: '220px', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-surface-subtle)', color: 'var(--text-primary)', fontSize: '13.5px' }}
        />
        <button
          className="btn btn-primary btn-sm"
          onClick={() => {
            if (newCircleName.trim()) {
              createCircle(newCircleName, newCircleDesc);
              setNewCircleName('');
              setNewCircleDesc('');
            }
          }}
        >
          <Plus size={14} /> Create Circle
        </button>
      </div>

      {/* Circles Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
        {circles.map((circle) => (
          <div key={circle.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--brand-accent-subtle)', color: 'var(--brand-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Users size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>{circle.name}</h3>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{circle.channel} Circle • {circle.memberCount} member(s)</span>
                </div>
              </div>
            </div>

            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '14px', minHeight: '38px' }}>
              {circle.description || 'Shared goals & weekly follow-through check-ins.'}
            </p>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                Code: {circle.inviteCode}
              </span>
              <button className="btn btn-secondary btn-sm" onClick={() => handleCopy(circle.inviteCode)}>
                <Copy size={13} />
                <span>Invite Link</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
