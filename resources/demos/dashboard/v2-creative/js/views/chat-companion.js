/**
 * Telegram & WhatsApp Ingestion Preview & Conversational Simulator
 */
import { showToast } from '../utils/formatters.js';

export function renderChatCompanion(container) {
  container.innerHTML = `
    <div style="max-width: 720px; margin: 0 auto;">
      <div style="margin-bottom: 24px;">
        <h2 style="font-size: 22px; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 6px;">
          💬 Conversational Ingestion Simulator
        </h2>
        <p style="font-size: 13px; color: var(--text-muted);">
          Experience how FewFeww interacts inside Telegram and WhatsApp with zero-friction capture and 1-tap callback cards.
        </p>
      </div>

      <div class="bento-card" style="padding: 0; overflow: hidden;">
        <!-- Chat Channel Header -->
        <div style="padding: 16px 20px; background: rgba(0,0,0,0.2); border-bottom: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: space-between;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 32px; height: 32px; border-radius: 50%; background: var(--grad-brand); display: flex; align-items: center; justify-content: center; font-size: 15px;">⚡</div>
            <div>
              <div style="font-size: 14px; font-weight: 700;">FewFeww Assistant</div>
              <div style="font-size: 11px; color: var(--brand-emerald);">● Online (Webhook healthy)</div>
            </div>
          </div>
          <span class="telemetry-pill">Telegram & WhatsApp</span>
        </div>

        <!-- Chat Stream -->
        <div style="padding: 24px 20px; display: flex; flex-direction: column; gap: 16px; min-height: 320px; max-height: 420px; overflow-y: auto;" id="chat-stream">
          <!-- Inbound User Message -->
          <div style="align-self: flex-end; max-width: 80%; background: var(--brand-primary); color: #fff; padding: 12px 16px; border-radius: 16px 16px 4px 16px; font-size: 13px;">
            remind me to review the distributed sharding RFC tomorrow morning 10am
          </div>

          <!-- Bot Reply with Kinetic Card -->
          <div style="align-self: flex-start; max-width: 85%; background: var(--bg-elevated); border: 1px solid var(--border-subtle); border-radius: 16px 16px 16px 4px; padding: 16px; font-size: 13px;">
            <div style="margin-bottom: 8px;">
              ✅ <b>Reminder Scheduled</b> for tomorrow at <b>10:00 AM</b>.
            </div>
            <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 12px;">
              I'll track this on your 5-Stage Nudge Ladder. If you get caught up, I'll follow up politely.
            </div>
            <div style="display: flex; gap: 8px;">
              <button class="step-btn step-btn-primary" onclick="alert('Marked Done!')">✓ Done</button>
              <button class="step-btn" onclick="alert('Snoozed 1 hour!')">💤 Snooze 1h</button>
              <button class="step-btn" onclick="alert('Rescheduled to Tomorrow!')">📅 Tomorrow</button>
            </div>
          </div>
        </div>

        <!-- Input Bar -->
        <div style="padding: 16px 20px; border-top: 1px solid var(--border-subtle); background: rgba(0,0,0,0.15); display: flex; gap: 12px; align-items: center;">
          <input type="text" id="chat-sim-input" placeholder="Try typing: 'buy almond milk at 6pm' or forward a message..." style="flex: 1; padding: 10px 16px; border-radius: var(--radius-full); background: var(--bg-card); border: 1px solid var(--border-subtle); color: var(--text-main); font-family: inherit; font-size: 13px; outline: none;" />
          <button class="step-btn step-btn-primary" id="btn-chat-sim-send" style="padding: 10px 18px; border-radius: var(--radius-full);">Send</button>
        </div>
      </div>
    </div>
  `;

  const input = container.querySelector('#chat-sim-input');
  const btnSend = container.querySelector('#btn-chat-sim-send');
  const stream = container.querySelector('#chat-stream');

  function sendMessage() {
    const text = input.value.trim();
    if (!text) return;

    // Append user message
    const userBubble = document.createElement('div');
    userBubble.style.cssText = 'align-self: flex-end; max-width: 80%; background: var(--brand-primary); color: #fff; padding: 12px 16px; border-radius: 16px 16px 4px 16px; font-size: 13px;';
    userBubble.textContent = text;
    stream.appendChild(userBubble);
    input.value = '';

    stream.scrollTop = stream.scrollHeight;

    // Simulate bot thinking and reply
    setTimeout(() => {
      const botCard = document.createElement('div');
      botCard.style.cssText = 'align-self: flex-start; max-width: 85%; background: var(--bg-elevated); border: 1px solid var(--border-subtle); border-radius: 16px 16px 16px 4px; padding: 16px; font-size: 13px;';
      botCard.innerHTML = `
        <div style="margin-bottom: 6px;">⚡ <b>Understood:</b> "${text}"</div>
        <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 10px;">
          Deterministic DateResolver extracted: <b>Today at 18:00 UTC</b>. Added to Follow-Through Ladder.
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="step-btn step-btn-primary" onclick="alert('Done!')">✓ Done</button>
          <button class="step-btn" onclick="alert('Snoozed 1 hour!')">💤 Snooze 1h</button>
        </div>
      `;
      stream.appendChild(botCard);
      stream.scrollTop = stream.scrollHeight;
      showToast('Processed by Groq tool calling + DateResolver', 'info');
    }, 600);
  }

  btnSend.addEventListener('click', sendMessage);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
  });
}
