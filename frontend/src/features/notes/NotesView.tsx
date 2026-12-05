import React, { useState } from 'react';
import { Plus, Search, Tag } from 'lucide-react';
import { useDashboardStore } from '../../store/useDashboardStore';

export const NotesView: React.FC = () => {
  const { notes, addNote } = useDashboardStore();
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const allTags = Array.from(new Set(notes.flatMap((n) => n.tags)));

  const filteredNotes = notes.filter((n) => {
    const matchesSearch =
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase());
    const matchesTag = selectedTag ? n.tags.includes(selectedTag) : true;
    return matchesSearch && matchesTag;
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>Notes Workspace</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Searchable notes, quick insights, and knowledge snippets.
          </p>
        </div>
      </div>

      {/* Quick Add Note Card */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Note title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ width: '100%', padding: '8px 0', border: 'none', background: 'transparent', outline: 'none', fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}
        />
        <textarea
          rows={2}
          placeholder="Capture your thought or snippet..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          style={{ width: '100%', padding: '8px 0', border: 'none', background: 'transparent', outline: 'none', fontSize: '13px', color: 'var(--text-secondary)', resize: 'vertical' }}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              if (title.trim()) {
                addNote(title, content, ['#quick-note']);
                setTitle('');
                setContent('');
              }
            }}
          >
            <Plus size={14} /> Save Note
          </button>
        </div>
      </div>

      {/* Search & Tags */}
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
          <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-surface)', color: 'var(--text-primary)', fontSize: '13px' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <button
            className={`btn btn-sm ${selectedTag === null ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setSelectedTag(null)}
          >
            All
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              className={`btn btn-sm ${selectedTag === tag ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Notes Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
        {filteredNotes.map((note) => (
          <div key={note.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                {note.title}
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                {note.content}
              </p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px', paddingTop: '10px', borderTop: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                {note.tags.map((t) => (
                  <span key={t} className="badge badge-stage-1" style={{ fontSize: '10.5px' }}>
                    {t}
                  </span>
                ))}
              </div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{note.updatedAt}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
