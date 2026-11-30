import React, { useEffect } from 'react';
import { useDashboardStore } from './store/useDashboardStore';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Modals } from './components/Modals';
import { LoginModal } from './components/LoginModal';

// Views
import { DashboardOverview } from './views/DashboardOverview';
import { RemindersView } from './views/RemindersView';
import { TasksView } from './views/TasksView';
import { HabitsView } from './views/HabitsView';
import { CalendarView } from './views/CalendarView';
import { ChatView } from './views/ChatView';
import { NotesView } from './views/NotesView';
import { CirclesView } from './views/CirclesView';
import { SettingsView } from './views/SettingsView';
import { RoadmapView } from './views/RoadmapView';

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
