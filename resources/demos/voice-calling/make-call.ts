import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), '.env') });
dotenv.config();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_PHONE_NUMBER;
const toNumber = process.argv[2] || process.env.TEST_USER_PHONE;
const taskTitle = process.argv[3] || 'Submit Q3 Tax Report';
const userName = process.argv[4] || 'Friend';
const baseUrl = process.env.BASE_URL;

async function makeCall() {
  if (!accountSid || !authToken || !fromNumber) {
    console.error('\n❌ ERROR: Missing Twilio credentials!');
    console.log('Please fill in TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER in VOICE_CALLING-demo/.env\n');
    process.exit(1);
  }

  if (!toNumber || toNumber.includes('XXXXXXXXXX')) {
    console.error('\n❌ ERROR: Missing target phone number!');
    console.log('Usage: npx tsx make-call.ts <phone_number> "<task_title>" "<user_name>"');
    console.log('Example: npx tsx make-call.ts +919876543210 "Pay Electricity Bill" "Raj"\n');
    process.exit(1);
  }

  if (!baseUrl || baseUrl.includes('localhost')) {
    console.warn('\n⚠️ WARNING: BASE_URL is set to localhost!');
    console.warn('Twilio cannot make HTTP calls to your local machine unless you use a tunnel (e.g. ngrok).');
    console.warn('Start ngrok: "npx ngrok http 4000" and copy the https:// URL into BASE_URL in .env\n');
  }

  console.log(`\n📞 Initiating automated voice call...`);
  console.log(`   To:        ${toNumber}`);
  console.log(`   From:      ${fromNumber}`);
  console.log(`   Task:      "${taskTitle}"`);
  console.log(`   User:      ${userName}`);
  console.log(`   Webhook:   ${baseUrl}/twiml\n`);

  const authHeader = 'Basic ' + Buffer.from(`${accountSid}:${authToken}`).toString('base64');
  const twimlUrl = `${baseUrl}/twiml?task=${encodeURIComponent(taskTitle)}&user=${encodeURIComponent(userName)}`;

  const params = new URLSearchParams({
    To: toNumber,
    From: fromNumber,
    Url: twimlUrl,
  });

  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Calls.json`, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    const data = await res.json() as any;

    if (!res.ok) {
      console.error('❌ Twilio API Error:');
      console.error(JSON.stringify(data, null, 2));
      process.exit(1);
    }

    console.log('✅ Call Dispatched Successfully!');
    console.log(`   Call SID:   ${data.sid}`);
    console.log(`   Status:     ${data.status}`);
    console.log(`\n📱 Your phone should ring in a few seconds! Answer it and try:`);
    console.log(`   - Press 1 or say "Done"`);
    console.log(`   - Press 2 or say "Snooze"`);
    console.log(`\nCheck the live dashboard at: http://localhost:4000/\n`);
  } catch (err) {
    console.error('❌ Network / Request Error:', err);
  }
}

makeCall();
