import React from 'react';
import { Sparkles, Sun, Bell, Trophy, Send, LogOut, CheckCircle } from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';

const TITLES: Record<string, string> = {
  dashboard: 'Dashboard Overview',
  chat: 'AI Chat Companion',
  reminders: 'Reminders & 5-Stage Nudge Ladder',
  todos: 'Categorized Tasks & Kanban',
  habits: 'Habits & Quantified Streaks',
  calendar: 'Calendar & Schedule',
  notes: 'Notes Workspace',
  circles: 'Circles & Social Accountability',
  settings: 'Settings & DPDP Compliance',
  roadmap: 'Product Roadmap',
};

export const Header: React.FC = () => {
  const { activeView, user, backendConnected, isAuthenticated, openModal, logout } = useDashboardStore();

  return (
    <header className="header" role="banner">
      <div className="header-breadcrumbs">
        <span>{TITLES[activeView] || 'Dashboard'}</span>
      </div>

      <div className="header-right">
        {/* Telegram OTP Login Button or Status */}
        {!isAuthenticated ? (
          <button
            className="btn btn-sm"
            onClick={() => openModal('telegram-login')}
            style={{
              background: '#229ED9',
              color: '#ffffff',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(34, 158, 217, 0.25)',
            }}
          >
            <Send size={13} />
            <span>Log In with Telegram</span>
          </button>
        ) : (
          <div
            className="karma-badge"
            style={{
              background: 'rgba(34, 158, 217, 0.12)',
              color: '#229ED9',
              borderColor: 'rgba(34, 158, 217, 0.25)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
            title={`Logged in as ${user.name}`}
          >
            <CheckCircle size={13} />
            <span>{user.name.split(' ')[0]}</span>
            <button
              onClick={logout}
              title="Log out"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: '2px',
                marginLeft: '4px',
              }}
            >
              <LogOut size={12} />
            </button>
          </div>
        )}

        {/* Live Fastify Backend Sync Indicator */}
        <div
          className="karma-badge"
          style={{
            background: backendConnected ? 'rgba(16, 185, 129, 0.1)' : 'rgba(234, 179, 8, 0.1)',
            color: backendConnected ? 'var(--success)' : '#eab308',
            borderColor: backendConnected ? 'rgba(16, 185, 129, 0.25)' : 'rgba(234, 179, 8, 0.25)',
          }}
          title={backendConnected ? 'Connected to live Fastify backend' : 'Local resilience mode'}
        >
          <span
            style={{
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              backgroundColor: backendConnected ? '#10b981' : '#eab308',
              display: 'inline-block',
            }}
          />
          <span style={{ fontSize: '11px', fontWeight: 600 }}>
            {backendConnected ? 'LIVE SERVER' : 'LOCAL MODE'}
          </span>
        </div>

        {/* Karma Points Badge */}
        <div className="karma-badge" title="Earn Karma by conquering Vital Few focus and completing reminders">
          <Trophy size={14} />
          <span>{user.karmaPoints} pts</span>
          <span style={{ fontSize: '10px', opacity: 0.8 }}>• EXPLORER</span>
        </div>

        {/* Plan My Day Quick Action */}
        <button className="btn btn-primary btn-sm" onClick={() => openModal('plan-day')}>
          <Sun size={14} />
          <span>Plan My Day</span>
        </button>

        {/* Quick Add Reminder */}
        <button className="btn btn-secondary btn-sm" onClick={() => openModal('add-reminder')}>
          <Sparkles size={14} />
          <span>+ Reminder</span>
        </button>
      </div>
    </header>
  );
};
