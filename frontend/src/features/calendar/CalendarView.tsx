import React from 'react';
import { Calendar as CalIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { useDashboardStore } from '../../store/useDashboardStore';

export const CalendarView: React.FC = () => {
  const { reminders, calendarEvents } = useDashboardStore();

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>Calendar & Schedule</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Integrated view of 5-stage reminders, habit check-ins, and meeting commitments.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button className="btn btn-secondary btn-sm"><ChevronLeft size={16} /></button>
          <span style={{ fontSize: '14px', fontWeight: 600 }}>November 2026</span>
          <button className="btn btn-secondary btn-sm"><ChevronRight size={16} /></button>
        </div>
      </div>

      <div className="card" style={{ padding: '20px' }}>
        {/* Days Header */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px', textAlign: 'center', fontWeight: 600, fontSize: '12.5px', color: 'var(--text-muted)', marginBottom: '12px' }}>
          {days.map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        {/* Calendar Grid Sample */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>
          {Array.from({ length: 30 }).map((_, i) => {
            const dayNum = i + 1;
            const isToday = dayNum === 23;
            const hasEvent = dayNum === 23 || dayNum === 24 || dayNum === 27;

            return (
              <div
                key={dayNum}
                style={{
                  minHeight: '80px',
                  padding: '8px',
                  borderRadius: '8px',
                  background: isToday ? 'var(--brand-accent-subtle)' : 'var(--bg-surface-subtle)',
                  border: isToday ? '1px solid var(--brand-accent)' : '1px solid transparent',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: isToday ? 700 : 500, color: isToday ? 'var(--brand-accent)' : 'var(--text-primary)' }}>
                  {dayNum} {isToday && '• Today'}
                </div>

                {hasEvent && (
                  <div style={{ fontSize: '10.5px', padding: '2px 4px', borderRadius: '4px', background: 'var(--brand-accent)', color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    🔔 Take-home spec
                  </div>
                )}
                {dayNum === 23 && (
                  <div style={{ fontSize: '10.5px', padding: '2px 4px', borderRadius: '4px', background: 'var(--warning)', color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    🤝 Vendor sync
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
