/**
 * Offline Simulator: Tests the entire automated voice call flow
 * without needing real Twilio credentials or phone numbers!
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

async function simulate() {
  console.log(`\n======================================================`);
  console.log(`🧪 SIMULATING AUTOMATED VOICE CALL LOCALLY`);
  console.log(`======================================================\n`);

  const taskTitle = 'Finish Quarterly Financial Report';
  const userName = 'Raj';
  const simulatedSid = 'SIM_CALL_' + Math.floor(Math.random() * 100000);

  // 1. Step 1: User answers phone -> Twilio requests /twiml
  console.log(`1️⃣ [Phone Picked Up] Twilio requests TwiML XML from:`);
  console.log(`   GET ${BASE_URL}/twiml\n`);

  try {
    const twimlRes = await fetch(`${BASE_URL}/twiml?task=${encodeURIComponent(taskTitle)}&user=${encodeURIComponent(userName)}&sid=${simulatedSid}`);
    const twimlXml = await twimlRes.text();

    console.log(`📥 Received TwiML Instructions for Phone:`);
    console.log('----------------------------------------------------');
    console.log(twimlXml);
    console.log('----------------------------------------------------\n');

    // 2. Step 2: User speaks "Done" or presses "1"
    console.log(`2️⃣ [User Speaks] Simulating user saying: "Done, I finished it!"`);
    console.log(`   POST ${BASE_URL}/gather\n`);

    const gatherRes = await fetch(`${BASE_URL}/gather?sid=${simulatedSid}&task=${encodeURIComponent(taskTitle)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        Digits: '1',
        SpeechResult: 'Done, I finished it',
      }).toString(),
    });

    const responseXml = await gatherRes.text();

    console.log(`📥 Bot Spoken Response to User:`);
    console.log('----------------------------------------------------');
    console.log(responseXml);
    console.log('----------------------------------------------------\n');

    console.log(`✅ Simulation Complete! Open http://localhost:4000/ to view the recorded session.`);
  } catch (err: any) {
    console.error(`❌ Could not connect to demo server at ${BASE_URL}.`);
    console.error(`Did you start the server? Run: "npx tsx VOICE_CALLING-demo/server.ts"\n`);
  }
}

simulate();
