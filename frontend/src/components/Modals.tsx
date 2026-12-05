import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';

export const Modals: React.FC = () => {
  const { activeModal, closeModal, updateTop3, addReminder, addTask, logHabit, createCircle, addNote } =
    useDashboardStore();

  const [top1, setTop1] = useState('Deliver system design architecture spec');
  const [top2, setTop2] = useState('Solve daily LeetCode medium problem & log review');
  const [top3, setTop3] = useState('Send weekly sprint update to founders circle');

  const [remTitle, setRemTitle] = useState('');
  const [remDue, setRemDue] = useState('Today, 05:00 PM');
  const [remCategory, setRemCategory] = useState('Work');

  const [taskTitle, setTaskTitle] = useState('');
  const [taskCat, setTaskCat] = useState('Work');

  const [habitVal, setHabitVal] = useState('72.5');
  const [habitName, setHabitName] = useState('Weight');

  const [circName, setCircName] = useState('');
  const [circDesc, setCircDesc] = useState('');

  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  if (!activeModal) return null;

  return (
    <div className="modal-overlay" onClick={closeModal} role="dialog" aria-modal="true">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Plan Day Modal */}
        {activeModal === 'plan-day' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>🎯 The Vital Few — Plan Your Day</h3>
              <button className="btn-ghost" onClick={closeModal}><X size={18} /></button>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '18px' }}>
              Select the top 3 high-impact outcomes that truly move the needle today.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Focus 1 (Highest Impact)</label>
                <input
                  type="text"
                  value={top1}
                  onChange={(e) => setTop1(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-surface-subtle)', color: 'var(--text-primary)', marginTop: '4px' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Focus 2</label>
                <input
                  type="text"
                  value={top2}
                  onChange={(e) => setTop2(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-surface-subtle)', color: 'var(--text-primary)', marginTop: '4px' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Focus 3</label>
                <input
                  type="text"
                  value={top3}
                  onChange={(e) => setTop3(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-surface-subtle)', color: 'var(--text-primary)', marginTop: '4px' }}
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '22px' }}>
              <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  updateTop3(top1, top2, top3);
                  closeModal();
                }}
              >
                Commit Focus
              </button>
            </div>
          </div>
        )}

        {/* Add Reminder Modal */}
        {activeModal === 'add-reminder' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>🔔 Schedule 5-Stage Reminder</h3>
              <button className="btn-ghost" onClick={closeModal}><X size={18} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>What needs follow-through?</label>
                <input
                  type="text"
                  placeholder="e.g. Submit quarterly investor tax declaration"
                  value={remTitle}
                  onChange={(e) => setRemTitle(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-surface-subtle)', color: 'var(--text-primary)', marginTop: '4px' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Due Time</label>
                  <input
                    type="text"
                    value={remDue}
                    onChange={(e) => setRemDue(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-surface-subtle)', color: 'var(--text-primary)', marginTop: '4px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Category</label>
                  <select
                    value={remCategory}
                    onChange={(e) => setRemCategory(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-surface-subtle)', color: 'var(--text-primary)', marginTop: '4px' }}
                  >
                    <option value="Work">Work</option>
                    <option value="Personal">Personal</option>
                    <option value="Habits">Habits</option>
                  </select>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '22px' }}>
              <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  addReminder(remTitle, remDue, remCategory);
                  setRemTitle('');
                  closeModal();
                }}
              >
                Schedule Ladder
              </button>
            </div>
          </div>
        )}

        {/* Add Task Modal */}
        {activeModal === 'add-task' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>✅ Add To-Do Item</h3>
              <button className="btn-ghost" onClick={closeModal}><X size={18} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="text"
                placeholder="What task would you like to capture?"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-surface-subtle)', color: 'var(--text-primary)' }}
              />
              <select
                value={taskCat}
                onChange={(e) => setTaskCat(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-surface-subtle)', color: 'var(--text-primary)' }}
              >
                <option value="Work">Work</option>
                <option value="Personal">Personal</option>
                <option value="Buy list">Buy list</option>
                <option value="Habits">Habits</option>
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
              <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  addTask(taskTitle, taskCat);
                  setTaskTitle('');
                  closeModal();
                }}
              >
                Add Task
              </button>
            </div>
          </div>
        )}

        {/* Log Habit Modal */}
        {activeModal === 'log-habit' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>📈 Log Habit Metric</h3>
              <button className="btn-ghost" onClick={closeModal}><X size={18} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Metric / Habit</label>
                <select
                  value={habitName}
                  onChange={(e) => setHabitName(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-surface-subtle)', color: 'var(--text-primary)', marginTop: '4px' }}
                >
                  <option value="Weight">Weight (kg)</option>
                  <option value="LeetCode">LeetCode (problems)</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Numeric Value</label>
                <input
                  type="number"
                  step="0.1"
                  value={habitVal}
                  onChange={(e) => setHabitVal(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-surface-subtle)', color: 'var(--text-primary)', marginTop: '4px' }}
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
              <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  logHabit(habitName, parseFloat(habitVal) || 1);
                  closeModal();
                }}
              >
                Log Entry
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
