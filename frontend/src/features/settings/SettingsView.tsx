import React from 'react';
import { Download, Trash2, Shield, User, Globe, Moon } from 'lucide-react';
import { useDashboardStore } from '../../store/useDashboardStore';

export const SettingsView: React.FC = () => {
  const { user, userId, setUserId, exportData, purgeData, theme, toggleTheme } = useDashboardStore();

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
          Settings & DPDP Compliance
        </h2>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          Manage your personal profile, notification schedule, and legal data privacy rights.
        </p>
      </div>

      {/* User Identity & Account Switcher */}
      <div className="card">
        <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <User size={18} /> Account Profile & Multi-User Switcher
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Full Name</label>
            <div style={{ padding: '8px 12px', borderRadius: '6px', background: 'var(--bg-surface-subtle)', marginTop: '4px', fontSize: '13.5px', fontWeight: 600 }}>
              {user.name}
            </div>
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Telegram Handle</label>
            <div style={{ padding: '8px 12px', borderRadius: '6px', background: 'var(--bg-surface-subtle)', marginTop: '4px', fontSize: '13.5px' }}>
              {user.handle}
            </div>
          </div>
        </div>

        {/* Account Switcher Pill */}
        <div style={{ paddingTop: '12px', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 600 }}>Active Database User ID</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Current connected profile: <b>#{userId}</b></div>
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button className={`btn btn-sm ${userId === '1' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setUserId('1')}>
              User #1
            </button>
            <button className={`btn btn-sm ${userId === '2' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setUserId('2')}>
              User #2
            </button>
            <button className={`btn btn-sm ${userId === 'usr_8921' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setUserId('usr_8921')}>
              Demo Account
            </button>
          </div>
        </div>
      </div>

      {/* India DPDP Act 2023 Sovereignty Box */}
      <div className="card" style={{ borderLeft: '4px solid var(--brand-accent)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <Shield size={20} color="var(--brand-accent)" />
          <h3 style={{ fontSize: '15px', fontWeight: 700 }}>India DPDP Act 2023 — Data Sovereignty</h3>
        </div>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '18px' }}>
          In strict compliance with the Digital Personal Data Protection Act (DPDP) 2023, you hold absolute rights to export every piece of stored data or request an immediate, irreversible cryptographic purge of your account.
        </p>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" onClick={exportData}>
            <Download size={15} />
            <span>Export Full Archive (/export)</span>
          </button>
          <button
            className="btn btn-secondary"
            style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.3)' }}
            onClick={() => {
              if (window.confirm('Are you sure you want to permanently delete your account and all associated reminders under DPDP 2023?')) {
                purgeData();
              }
            }}
          >
            <Trash2 size={15} />
            <span>Right to be Forgotten (/deleteme)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
