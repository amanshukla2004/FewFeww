import React, { useState, useRef, useEffect } from 'react';
import { X, ShieldCheck, Send, KeyRound, AlertCircle, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { useDashboardStore } from '../../store/useDashboardStore';

export const LoginModal: React.FC = () => {
  const { activeModal, closeModal, loginWithOtp, addToast } = useDashboardStore();

  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [devOtpLoading, setDevOtpLoading] = useState<boolean>(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (activeModal === 'telegram-login') {
      setDigits(['', '', '', '', '', '']);
      setErrorMsg(null);
      // Auto-focus first digit input after modal animation
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    }
  }, [activeModal]);

  if (activeModal !== 'telegram-login') return null;

  const handleDigitChange = (index: number, val: string) => {
    // Only accept numbers
    const clean = val.replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }

    // Handle single digit
    const char = clean.slice(-1);
    const next = [...digits];
    next[index] = char;
    setDigits(next);
    setErrorMsg(null);

    // Auto-advance to next input
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    } else {
      // If all 6 digits filled, auto-submit
      const fullCode = next.join('');
      if (fullCode.length === 6) {
        submitCode(fullCode);
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;

    const next = [...digits];
    for (let i = 0; i < 6; i++) {
      next[i] = pasted[i] || '';
    }
    setDigits(next);
    setErrorMsg(null);

    if (pasted.length === 6) {
      inputRefs.current[5]?.focus();
      submitCode(pasted);
    } else if (pasted.length > 0) {
      const focusIdx = Math.min(pasted.length, 5);
      inputRefs.current[focusIdx]?.focus();
    }
  };

  const submitCode = async (codeOverride?: string) => {
    const code = codeOverride || digits.join('');
    if (code.length !== 6) {
      setErrorMsg('Please enter all 6 digits of your one-time code.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await loginWithOtp(code);
      if (res.success) {
        addToast('🎉 Welcome back! Signed in via Telegram.', 'success');
        closeModal();
      } else {
        setErrorMsg(res.message || 'Verification failed. Please check the code.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Helper for instant local / demo testing
  const handleQuickDemoOtp = async () => {
    setDevOtpLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          telegramUserId: 9030304361,
          firstName: 'Aman Sharma',
        }),
      });
      const data = await res.json();
      if (data.code) {
        const split = data.code.split('');
        setDigits(split);
        addToast(`Demo Code ${data.code} fetched! Submitting...`, 'info');
        submitCode(data.code);
      } else {
        addToast(data.message || 'OTP triggered. Check Telegram.', 'info');
      }
    } catch {
      setErrorMsg('Could not fetch demo OTP. Make sure backend is running.');
    } finally {
      setDevOtpLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={closeModal} role="dialog" aria-modal="true">
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '460px', padding: '28px' }}
      >
        {/* Modal Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: 'rgba(34, 158, 217, 0.12)',
                color: '#229ED9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Send size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, margin: 0 }}>Log In with Telegram</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
                Zero-password, instant one-time login
              </p>
            </div>
          </div>
          <button className="btn-ghost" onClick={closeModal} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {/* Step-by-Step Instructions */}
        <div
          style={{
            background: 'var(--bg-surface-subtle)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '10px',
            padding: '14px 16px',
            marginBottom: '20px',
            fontSize: '13px',
            lineHeight: 1.6,
          }}
        >
          <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '6px' }}>
            How to get your 6-digit login code:
          </div>
          <ol style={{ paddingLeft: '18px', margin: 0, color: 'var(--text-secondary)' }}>
            <li>
              Open our Telegram bot{' '}
              <a
                href="https://t.me/FewFewwDevBot?start=login"
                target="_blank"
                rel="noreferrer"
                style={{ color: '#229ED9', fontWeight: 600, textDecoration: 'underline' }}
              >
                @FewFewwDevBot
              </a>
            </li>
            <li>
              Type <code style={{ background: 'var(--bg-surface)', padding: '2px 5px', borderRadius: '4px', fontSize: '12px' }}>/login</code> or{' '}
              <code style={{ background: 'var(--bg-surface)', padding: '2px 5px', borderRadius: '4px', fontSize: '12px' }}>loggin in the dashboard</code>
            </li>
            <li>Copy the 6-digit code sent by the bot and paste it below.</li>
          </ol>

          <a
            href="https://t.me/FewFewwDevBot?start=login"
            target="_blank"
            rel="noreferrer"
            className="btn"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              width: '100%',
              marginTop: '12px',
              padding: '9px 14px',
              background: '#229ED9',
              color: '#ffffff',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '13px',
              textDecoration: 'none',
              boxShadow: '0 2px 8px rgba(34, 158, 217, 0.25)',
            }}
          >
            <Send size={15} />
            <span>Open @FewFewwDevBot in Telegram</span>
          </a>
        </div>

        {/* OTP Input Segment */}
        <div style={{ marginBottom: '20px' }}>
          <label
            style={{
              display: 'block',
              fontSize: '12px',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              marginBottom: '10px',
              textAlign: 'center',
            }}
          >
            ENTER 6-DIGIT VERIFICATION CODE
          </label>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '8px',
            }}
            onPaste={handlePaste}
          >
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => (inputRefs.current[idx] = el)}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                value={digit}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                style={{
                  width: '46px',
                  height: '54px',
                  fontSize: '22px',
                  fontWeight: 700,
                  textAlign: 'center',
                  borderRadius: '10px',
                  border: digit ? '2px solid var(--brand-accent)' : '1px solid var(--border-strong)',
                  background: 'var(--bg-surface-subtle)',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  transition: 'all 0.15s ease',
                  boxShadow: digit ? '0 0 0 3px rgba(99, 102, 241, 0.15)' : 'none',
                }}
              />
            ))}
          </div>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              color: 'var(--danger)',
              padding: '10px 14px',
              borderRadius: '8px',
              fontSize: '13px',
              marginBottom: '16px',
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Submit Button */}
        <button
          className="btn btn-primary"
          onClick={() => submitCode()}
          disabled={loading || digits.join('').length !== 6}
          style={{
            width: '100%',
            padding: '12px',
            fontSize: '14px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
          }}
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Verifying Code...</span>
            </>
          ) : (
            <>
              <KeyRound size={16} />
              <span>Verify & Sign In</span>
            </>
          )}
        </button>

        {/* Dev / Quick Test helper button */}
        <div style={{ marginTop: '16px', textAlign: 'center' }}>
          <button
            type="button"
            className="btn-ghost"
            onClick={handleQuickDemoOtp}
            disabled={devOtpLoading || loading}
            style={{
              fontSize: '12px',
              color: 'var(--brand-accent)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
            }}
          >
            <Sparkles size={13} />
            <span>{devOtpLoading ? 'Generating demo code...' : 'Quick Demo: Fill with Test OTP'}</span>
          </button>
        </div>

        {/* Security Footer Notice */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            marginTop: '16px',
            fontSize: '11px',
            color: 'var(--text-muted)',
          }}
        >
          <ShieldCheck size={14} style={{ color: 'var(--success)' }} />
          <span>Single-use OTP • 5-min expiry • Rate-limit protected</span>
        </div>
      </div>
    </div>
  );
};
