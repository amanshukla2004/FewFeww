import React from 'react';
import { CheckCircle2, Clock, Sparkles } from 'lucide-react';

const MILESTONES = [
  {
    phase: 'Phase 1: Core Foundation',
    status: 'SHIPPED',
    items: [
      'Telegram-First omni-channel private chat poller & webhook',
      'Deterministic 10-rule DateResolver (chrono-node + Luxon)',
      'PostgreSQL SKIP LOCKED zero-Redis persistent queue',
      'India DPDP Act 2023 /export & /deleteme cascade engine',
    ],
  },
  {
    phase: 'Phase 2: Universal Web Dashboard',
    status: 'SHIPPED',
    items: [
      'The Vital Few ("Today Top 3 Focus") planning banner',
      '5-Stage Nudge Ladder visual timeline & friction reducer subtasks',
      'Quantified weight & LeetCode time-series telemetry charts',
      'React + Fastify live REST API synchronization',
    ],
  },
  {
    phase: 'Phase 3: Omnichannel WhatsApp Gateway',
    status: 'IN PROGRESS',
    items: [
      'Official Meta Cloud API template approval',
      'Two-way WhatsApp interactive nudge buttons',
      'Circles accountability WhatsApp bridge',
    ],
  },
  {
    phase: 'Phase 4: Autonomous Voice Escalation',
    status: 'PLANNED',
    items: [
      'Twilio Outbound voice call emergency escalation',
      'Whisper live speech-to-text response parsing',
      'Global admin voice kill-switch safeguards',
    ],
  },
];

export const RoadmapView: React.FC = () => {
  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>Product Roadmap & Releases</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          Transparent evolution of FewFeww from Telegram companion to Universal Follow-Through Platform.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        {MILESTONES.map((m, idx) => (
          <div key={idx} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>{m.phase}</span>
              <span className={`badge ${m.status === 'SHIPPED' ? 'badge-green' : m.status === 'IN PROGRESS' ? 'badge-stage-2' : 'badge-stage-5'}`}>
                {m.status}
              </span>
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {m.items.map((item, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                  {m.status === 'SHIPPED' ? (
                    <CheckCircle2 size={16} color="var(--success)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  ) : (
                    <Clock size={16} color="var(--text-muted)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  )}
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};
