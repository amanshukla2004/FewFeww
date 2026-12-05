/**
 * Focus Sanctuary View (Flow Timer + Synthesized Web Audio Soundscape)
 */
import { ambientAudio } from '../audio-ambient.js';
import { showToast } from '../utils/formatters.js';

let timerInterval = null;
let secondsRemaining = 25 * 60;
let isTimerRunning = false;

export function renderFocusSanctuary(container) {
  function formatTime(totalSec) {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  container.innerHTML = `
    <div style="max-width: 640px; margin: 20px auto; text-align: center;">
      <div style="margin-bottom: 24px;">
        <span class="telemetry-pill" style="display: inline-flex; margin-bottom: 12px;">🎧 Deep Flow State</span>
        <h2 style="font-size: 28px; font-weight: 800; letter-spacing: -0.5px;">Focus Sanctuary</h2>
        <p style="font-size: 13px; color: var(--text-muted); margin-top: 6px;">
          Zero distractions. Synthesized binaural theta focus drone generated in real-time.
        </p>
      </div>

      <div class="bento-card" style="padding: 40px 20px;">
        <!-- Timer Readout -->
        <div style="font-size: 72px; font-weight: 800; font-family: var(--font-mono); letter-spacing: -2px; color: var(--text-main); line-height: 1; margin-bottom: 28px;" id="timer-display">
          ${formatTime(secondsRemaining)}
        </div>

        <!-- Controls -->
        <div style="display: flex; gap: 14px; justify-content: center; align-items: center; margin-bottom: 28px;">
          <button class="step-btn step-btn-primary" style="padding: 12px 28px; font-size: 14px;" id="btn-start-timer">
            ${isTimerRunning ? 'Pause Session' : 'Start Flow (25m)'}
          </button>
          <button class="step-btn" style="padding: 12px 20px; font-size: 14px;" id="btn-reset-timer">
            Reset
          </button>
        </div>

        <!-- Ambient Sound Generator Toggle -->
        <div style="max-width: 380px; margin: 0 auto; padding: 14px; border-radius: var(--radius-sm); background: rgba(99, 102, 241, 0.08); border: 1px solid rgba(99, 102, 241, 0.25); display: flex; align-items: center; justify-content: space-between;">
          <div style="text-align: left;">
            <div style="font-size: 13px; font-weight: 700;">Binaural Theta Drone</div>
            <div style="font-size: 11px; color: var(--text-dim);">Pure 3.9Hz wave generated in browser</div>
          </div>
          <button class="step-btn" id="btn-toggle-sanctuary-audio" style="background: var(--brand-primary); color: #fff; border-color: var(--brand-primary);">
            ${ambientAudio.isPlaying ? 'Mute' : 'Play Audio'}
          </button>
        </div>
      </div>
    </div>
  `;

  const timerDisplay = container.querySelector('#timer-display');
  const btnStart = container.querySelector('#btn-start-timer');
  const btnReset = container.querySelector('#btn-reset-timer');
  const btnAudio = container.querySelector('#btn-toggle-sanctuary-audio');

  btnStart.addEventListener('click', () => {
    if (isTimerRunning) {
      clearInterval(timerInterval);
      isTimerRunning = false;
      btnStart.textContent = 'Resume Flow';
    } else {
      isTimerRunning = true;
      btnStart.textContent = 'Pause Session';
      if (!ambientAudio.isPlaying) {
        ambientAudio.start();
        btnAudio.textContent = 'Mute';
      }
      timerInterval = setInterval(() => {
        if (secondsRemaining > 0) {
          secondsRemaining--;
          timerDisplay.textContent = formatTime(secondsRemaining);
        } else {
          clearInterval(timerInterval);
          isTimerRunning = false;
          showToast('🎉 Focus session completed! Take a 5 min break.', 'success');
          btnStart.textContent = 'Start Flow (25m)';
        }
      }, 1000);
    }
  });

  btnReset.addEventListener('click', () => {
    clearInterval(timerInterval);
    isTimerRunning = false;
    secondsRemaining = 25 * 60;
    timerDisplay.textContent = formatTime(secondsRemaining);
    btnStart.textContent = 'Start Flow (25m)';
  });

  btnAudio.addEventListener('click', () => {
    const isPlaying = ambientAudio.toggle();
    btnAudio.textContent = isPlaying ? 'Mute' : 'Play Audio';
    showToast(isPlaying ? 'Binaural drone started' : 'Audio stopped', 'info');
  });
}
