import React, { useState } from 'react';
import { Plus, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { useDashboardStore } from '../../store/useDashboardStore';

const CATEGORIES = ['All', 'Work', 'Personal', 'Buy list', 'Habits'];

export const TasksView: React.FC = () => {
  const { tasks, toggleTask, addTask, deleteTask } = useDashboardStore();
  const [selectedCat, setSelectedCat] = useState('All');
  const [newTitle, setNewTitle] = useState('');
  const [newCat, setNewCat] = useState('Work');

  const filteredTasks = selectedCat === 'All' ? tasks : tasks.filter((t) => t.category === selectedCat);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTitle.trim()) {
      addTask(newTitle, newCat);
      setNewTitle('');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>Categorized Tasks & To-Dos</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
            Lightweight capture and momentum tracking across work, personal, and shopping lists.
          </p>
        </div>
      </div>

      {/* Fast Capture Input */}
      <div className="card" style={{ padding: '12px 16px', marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Capture a fast to-do (press Enter to add)..."
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          style={{
            flex: 1,
            border: 'none',
            background: 'transparent',
            outline: 'none',
            fontSize: '14px',
            color: 'var(--text-primary)',
          }}
        />
        <select
          value={newCat}
          onChange={(e) => setNewCat(e.target.value)}
          style={{
            padding: '6px 12px',
            borderRadius: '6px',
            border: '1px solid var(--border-subtle)',
            background: 'var(--bg-surface-subtle)',
            color: 'var(--text-primary)',
            fontSize: '12px',
          }}
        >
          <option value="Work">Work</option>
          <option value="Personal">Personal</option>
          <option value="Buy list">Buy list</option>
          <option value="Habits">Habits</option>
        </select>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => {
            if (newTitle.trim()) {
              addTask(newTitle, newCat);
              setNewTitle('');
            }
          }}
        >
          <Plus size={14} /> Add
        </button>
      </div>

      {/* Category Pills */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '18px', flexWrap: 'wrap' }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={`btn btn-sm ${selectedCat === cat ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setSelectedCat(cat)}
          >
            {cat} ({cat === 'All' ? tasks.length : tasks.filter((t) => t.category === cat).length})
          </button>
        ))}
      </div>

      {/* Task List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {filteredTasks.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
            No tasks in this category yet.
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className="card"
              style={{
                padding: '12px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div
                style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', flex: 1 }}
                onClick={() => toggleTask(task.id)}
              >
                {task.completed ? (
                  <CheckCircle2 size={18} color="var(--success)" />
                ) : (
                  <Circle size={18} color="var(--text-muted)" />
                )}
                <span
                  style={{
                    fontSize: '14px',
                    fontWeight: task.completed ? 400 : 500,
                    textDecoration: task.completed ? 'line-through' : 'none',
                    color: task.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                  }}
                >
                  {task.title}
                </span>
                <span className="badge badge-stage-1" style={{ fontSize: '11px' }}>
                  {task.category}
                </span>
              </div>

              <button className="btn-ghost btn-sm" onClick={() => deleteTask(task.id)} title="Delete task">
                <Trash2 size={15} color="var(--text-muted)" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
