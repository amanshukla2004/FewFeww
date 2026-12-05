import React, { useState } from 'react';
import { Send, Bot, Sparkles, Clock, Target } from 'lucide-react';
import { useDashboardStore } from '../../store/useDashboardStore';

export const ChatView: React.FC = () => {
  const { chatMessages, sendChatMessage } = useDashboardStore();
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (input.trim()) {
      sendChatMessage(input);
      setInput('');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)', maxWidth: '860px', margin: '0 auto' }}>
      <div style={{ marginBottom: '16px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>FewFeww AI Companion</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          Conversational capture, instant 5-stage nudge initialization, and daily focus guidance.
        </p>
      </div>

      {/* Messages Scroll Area */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          paddingRight: '6px',
          marginBottom: '16px',
        }}
      >
        {chatMessages.map((msg) => (
          <div
            key={msg.id}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignSelf: msg.sender === 'User' ? 'flex-end' : 'flex-start',
              maxWidth: '80%',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                color: 'var(--text-muted)',
                marginBottom: '4px',
                alignSelf: msg.sender === 'User' ? 'flex-end' : 'flex-start',
              }}
            >
              {msg.sender} • {msg.timestamp}
            </div>

            {/* Normal Text */}
            {msg.type === 'text' && (
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: '12px',
                  background: msg.sender === 'User' ? 'var(--brand-accent)' : 'var(--bg-surface)',
                  color: msg.sender === 'User' ? '#fff' : 'var(--text-primary)',
                  border: msg.sender === 'User' ? 'none' : '1px solid var(--border-subtle)',
                  boxShadow: 'var(--shadow-sm)',
                  fontSize: '13.5px',
                  lineHeight: 1.5,
                }}
              >
                {msg.text}
              </div>
            )}

            {/* Smart Nudge Card */}
            {msg.type === 'nudge_card' && msg.content && (
              <div
                className="card"
                style={{
                  borderColor: 'rgba(37, 99, 235, 0.3)',
                  background: 'var(--bg-surface)',
                  padding: '16px 18px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <span className="badge badge-stage-1">Stage 1: Soft Ping</span>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{msg.content.time}</span>
                </div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  {msg.content.title}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {msg.content.note}
                </div>
              </div>
            )}

            {/* Morning Digest Card */}
            {msg.type === 'digest_card' && msg.content && (
              <div
                className="card"
                style={{
                  borderColor: 'rgba(16, 185, 129, 0.3)',
                  background: 'var(--bg-surface)',
                  padding: '16px 18px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <Sparkles size={16} color="var(--success)" />
                  <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--success)' }}>Daily Momentum Briefing</span>
                </div>
                <div style={{ fontSize: '13.5px', color: 'var(--text-primary)', marginBottom: '10px' }}>
                  {msg.content.greeting}
                </div>
                {msg.content.topFocus && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                    {msg.content.topFocus.map((item: string, i: number) => (
                      <div key={i}>{item}</div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Quick Prompts */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', overflowX: 'auto', paddingBottom: '4px' }}>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => sendChatMessage('Remind me to follow up with vendor regarding API agreement at 2pm')}
        >
          <Clock size={12} /> Remind at 2pm
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => sendChatMessage('Plan my day')}>
          <Target size={12} /> Plan my day
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => sendChatMessage('Add organic eggs to buy list')}>
          + Buy list
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => sendChatMessage('Log weight 72.1 kg')}>
          ⚖️ Log weight
        </button>
      </div>

      {/* Input Box */}
      <div className="card" style={{ padding: '8px 12px', display: 'flex', gap: '8px', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Message FewFeww (e.g. 'Remind me to check server logs tomorrow at 9am')..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          style={{
            flex: 1,
            border: 'none',
            background: 'transparent',
            outline: 'none',
            fontSize: '14px',
            color: 'var(--text-primary)',
          }}
        />
        <button className="btn btn-primary btn-sm" onClick={handleSend}>
          <Send size={14} />
        </button>
      </div>
    </div>
  );
};
