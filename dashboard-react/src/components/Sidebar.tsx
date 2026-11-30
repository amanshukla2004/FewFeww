import React from 'react';
import {
  LayoutDashboard,
  MessageSquare,
  Calendar,
  Bell,
  CheckSquare,
  TrendingUp,
  FileText,
  Users,
  Settings,
  Rocket,
  Sun,
  Moon,
  Send,
  LogOut,
  LogIn,
} from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import { ActiveView } from '../types';

const NAV_ITEMS: Array<{ id: ActiveView; label: string; icon: React.ReactNode }> = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
  { id: 'chat', label: 'AI Companion', icon: <MessageSquare size={18} /> },
  { id: 'reminders', label: '5-Stage Nudges', icon: <Bell size={18} /> },
  { id: 'todos', label: 'Tasks & Kanban', icon: <CheckSquare size={18} /> },
  { id: 'habits', label: 'Habits & Streaks', icon: <TrendingUp size={18} /> },
  { id: 'calendar', label: 'Calendar', icon: <Calendar size={18} /> },
  { id: 'notes', label: 'Notes Workspace', icon: <FileText size={18} /> },
  { id: 'circles', label: 'Circles & Social', icon: <Users size={18} /> },
  { id: 'settings', label: 'Settings & DPDP', icon: <Settings size={18} /> },
  { id: 'roadmap', label: 'Roadmap', icon: <Rocket size={18} /> },
];

export const Sidebar: React.FC = () => {
  const { activeView, setView, theme, toggleTheme, user, isAuthenticated, openModal, logout } = useDashboardStore();

  return (
    <aside className="sidebar" aria-label="Main Navigation">
      <div className="sidebar-header">
        <div className="brand-logo">
          <div className="brand-icon-box">⚡</div>
          <span>FewFeww</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${activeView === item.id ? 'active' : ''}`}
            onClick={() => setView(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Dark / Light Theme">
          <span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
          {theme === 'dark' ? <Moon size={15} /> : <Sun size={15} />}
        </button>

        {!isAuthenticated ? (
          <button
            onClick={() => openModal('telegram-login')}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '9px 12px',
              borderRadius: '8px',
              background: '#229ED9',
              color: '#ffffff',
              border: 'none',
              fontWeight: 600,
              fontSize: '12px',
              cursor: 'pointer',
              marginTop: '4px',
              boxShadow: '0 2px 6px rgba(34, 158, 217, 0.25)',
            }}
          >
            <Send size={13} />
            <span>Sign In with Telegram</span>
          </button>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 4px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'var(--brand-accent)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 700,
              }}
            >
              {user.avatar || 'AS'}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {user.name}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{user.handle}</div>
            </div>
            <button
              onClick={logout}
              title="Sign Out"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: '4px',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <LogOut size={14} />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
