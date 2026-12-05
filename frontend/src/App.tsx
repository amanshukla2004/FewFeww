import React, { useEffect } from 'react';
import { useDashboardStore } from './store/useDashboardStore';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Modals } from './components/Modals';
import { LoginModal } from './features/auth/LoginModal';

// Views
import { DashboardOverview } from './features/overview/DashboardOverview';
import { RemindersView } from './features/reminders/RemindersView';
import { TasksView } from './features/tasks/TasksView';
import { HabitsView } from './features/habits/HabitsView';
import { CalendarView } from './features/calendar/CalendarView';
import { ChatView } from './features/chat/ChatView';
import { NotesView } from './features/notes/NotesView';
import { CirclesView } from './features/circles/CirclesView';
import { SettingsView } from './features/settings/SettingsView';
import { RoadmapView } from './features/roadmap/RoadmapView';

export const App: React.FC = () => {
  const { activeView, theme, syncFromBackend, checkAuthSession, toasts } = useDashboardStore();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    checkAuthSession();
    syncFromBackend();
  }, []);

  return (
    <div className="app-container">
      <Sidebar />

      <div className="main-content">
        <Header />

        <main className="view-content-wrapper" role="main">
          {activeView === 'dashboard' && <DashboardOverview />}
          {activeView === 'reminders' && <RemindersView />}
          {activeView === 'todos' && <TasksView />}
          {activeView === 'habits' && <HabitsView />}
          {activeView === 'calendar' && <CalendarView />}
          {activeView === 'chat' && <ChatView />}
          {activeView === 'notes' && <NotesView />}
          {activeView === 'circles' && <CirclesView />}
          {activeView === 'settings' && <SettingsView />}
          {activeView === 'roadmap' && <RoadmapView />}
        </main>
      </div>

      <Modals />
      <LoginModal />

      {/* Toast Notification Container */}
      <div className="toast-container" aria-live="assertive">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast">
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
