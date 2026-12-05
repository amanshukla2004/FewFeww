import Fastify from 'fastify';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load .env from this folder, falling back to root .env
dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), '.env') });
dotenv.config();

const app = Fastify({ logger: true });

// In-memory call store for demonstration and review
export interface CallSession {
  callSid: string;
  taskTitle: string;
  userName: string;
  status: string;
  userResponse?: string;
  durationSec?: number;
  createdAt: Date;
}

export const activeCalls = new Map<string, CallSession>();

/**
 * 1. Health check & visual live log dashboard
 */
app.get('/', async (_req, reply) => {
  const callsArray = Array.from(activeCalls.values());
  const html = `<!DOCTYPE html>
<html>
<head>
  <title>FewFeww Voice Calling Demo</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    body { font-family: -apple-system, sans-serif; background: #0d1117; color: #c9d1d9; padding: 24px; max-width: 800px; margin: 0 auto; line-height: 1.6; }
    h1 { color: #58a6ff; }
    .card { background: #161b22; border: 1px solid #30363d; border-radius: 8px; padding: 16px; margin-bottom: 16px; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: 600; }
    .badge-done { background: #238636; color: #fff; }
    .badge-snooze { background: #d29922; color: #fff; }
    .badge-queued { background: #388bfd; color: #fff; }
    pre { background: #090c10; padding: 12px; border-radius: 6px; overflow-x: auto; color: #7ee787; }
  </style>
</head>
<body>
  <h1>⚡ FewFeww Automated Voice Calling Demo</h1>
  <div class="card">
    <p><b>Server Status:</b> Running on port <code>${process.env.PORT || 4000}</code></p>
    <p><b>Base Webhook URL:</b> <code>${process.env.BASE_URL || 'http://localhost:4000'}</code></p>
    <p><b>Total Calls Handled:</b> ${callsArray.length}</p>
  </div>

  <h2>Recent Call Sessions</h2>
  ${callsArray.length === 0 ? '<p style="color: #8b949e;">No calls placed yet. Run <code>npx tsx make-call.ts</code> to test!</p>' : ''}
  ${callsArray.map(c => `
    <div class="card">
      <div><b>Task:</b> ${c.taskTitle} (User: ${c.userName})</div>
      <div><b>Call SID:</b> <code>${c.callSid}</code></div>
      <div><b>Status:</b> ${c.status}</div>
      <div><b>User Action:</b> <span class="badge ${c.userResponse === 'DONE' ? 'badge-done' : c.userResponse === 'SNOOZED' ? 'badge-snooze' : 'badge-queued'}">${c.userResponse || 'Awaiting response'}</span></div>
      <div style="font-size: 12px; color: #8b949e; margin-top: 6px;">Triggered at: ${c.createdAt.toLocaleTimeString()}</div>
    </div>
  `).join('')}
</body>
</html>`;
  reply.type('text/html');
  return reply.send(html);
});

/**
 * 2. Twilio TwiML Webhook: Executes the moment the user picks up the call
 */
app.all('/twiml', async (req, reply) => {
  const query = req.query as { task?: string; user?: string; sid?: string };
  const taskTitle = query.task || 'Important Follow-Through Task';
  const userName = query.user || 'Raj';
  const callSid = query.sid || 'CALL_MANUAL';

  if (!activeCalls.has(callSid)) {
    activeCalls.set(callSid, {
      callSid,
      taskTitle,
      userName,
      status: 'IN_PROGRESS',
      createdAt: new Date(),
    });
  }

  const baseUrl = process.env.BASE_URL || 'http://localhost:4000';
  const gatherAction = `${baseUrl}/gather?sid=${encodeURIComponent(callSid)}&task=${encodeURIComponent(taskTitle)}`;

  // TwiML with dual speech and DTMF keypad recognition
  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Gather input="speech dtmf" numDigits="1" timeout="5" action="${gatherAction}" method="POST">
    <Say voice="Polly.Aditi" language="en-IN">
      Hi ${userName}, this is FewFeww. Your urgent task, ${taskTitle}, is due right now.
      Press 1 or say done to mark it complete.
      Press 2 or say snooze to delay for 30 minutes.
    </Say>
  </Gather>
  <Say voice="Polly.Aditi" language="en-IN">
    We did not receive any input. We will send a reminder to your chat. Goodbye!
  </Say>
</Response>`;

  reply.type('text/xml');
  return reply.send(twiml);
});

/**
 * 3. Twilio Gather Webhook: Captures what the user said or pressed
 */
app.all('/gather', async (req, reply) => {
  const query = req.query as { sid?: string; task?: string };
  const body = (req.body || {}) as Record<string, string>;
  const callSid = query.sid || body.CallSid || 'UNKNOWN';
  const taskTitle = query.task || 'your task';

  const digits = body.Digits || '';
  const speech = (body.SpeechResult || '').toLowerCase();

  console.log(`[Voice Demo] User input received for ${callSid}: Digits="${digits}", Speech="${speech}"`);

  let responseMessage = '';
  let actionTaken = 'NO_INPUT';

  if (digits === '1' || speech.includes('done') || speech.includes('complete') || speech.includes('finished')) {
    actionTaken = 'DONE';
    responseMessage = `Awesome! I have marked "${taskTitle}" as completed. Great job getting it done!`;
  } else if (digits === '2' || speech.includes('snooze') || speech.includes('delay') || speech.includes('later')) {
    actionTaken = 'SNOOZED';
    responseMessage = `Understood. I have snoozed "${taskTitle}" for 30 minutes. I will remind you again then!`;
  } else {
    actionTaken = 'UNKNOWN';
    responseMessage = `Sorry, I did not catch that. Please check your Telegram app for the update. Goodbye!`;
  }

  // Update session state
  const session = activeCalls.get(callSid);
  if (session) {
    session.userResponse = actionTaken;
    session.status = 'COMPLETED';
  }

  console.log(`[Voice Demo] Action executed: ${actionTaken} for task "${taskTitle}"`);

  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Aditi" language="en-IN">${responseMessage}</Say>
</Response>`;

  reply.type('text/xml');
  return reply.send(twiml);
});

/**
 * 4. Call Status Callback Webhook
 */
app.post('/status', async (req, reply) => {
  const body = req.body as { CallSid?: string; CallStatus?: string; CallDuration?: string };
  if (body.CallSid) {
    const session = activeCalls.get(body.CallSid);
    if (session) {
      session.status = (body.CallStatus || 'COMPLETED').toUpperCase();
      session.durationSec = parseInt(body.CallDuration || '0', 10);
    }
    console.log(`[Voice Demo] Call status update: ${body.CallSid} -> ${body.CallStatus} (${body.CallDuration || 0}s)`);
  }
  return reply.send({ ok: true });
});

// Start Server
const port = parseInt(process.env.PORT || '4000', 10);
app.listen({ port, host: '0.0.0.0' }, (err, address) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(`\n======================================================`);
  console.log(`🚀 Voice Calling Demo Server running at: ${address}`);
  console.log(`📊 View live call logs at: ${address}/`);
  console.log(`======================================================\n`);
});
