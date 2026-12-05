# 📞 VOICE_CALLING-demo — Self-Contained Voice Agent Test Bench

This folder is a **standalone, self-contained demonstration** of the Option 1 interactive automated calling agent. It lets you test real outbound calls to your mobile phone or run local simulations without modifying the main FewFeww production application.

---

## 📁 Files in This Folder

* **`server.ts`**: Standalone Fastify server running on port `4000` with the TwiML webhook endpoints and a live visual dashboard.
* **`make-call.ts`**: CLI script to trigger a real outbound phone call via Twilio.
* **`simulate-call.ts`**: Offline test runner that simulates a full phone call cycle (answering, speech/DTMF inputs, and bot responses) without needing Twilio credentials.
* **`.env.example`**: Example configuration file for Twilio credentials.

---

## 🚀 Quick Setup (3 Minutes)

### Step 1: Copy Configuration
```bash
cp VOICE_CALLING-demo/.env.example VOICE_CALLING-demo/.env
```
Fill in your credentials in `VOICE_CALLING-demo/.env`:
```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
TEST_USER_PHONE=+91XXXXXXXXXX
PORT=4000
```

### Step 2: Start the Demo Server
In terminal 1:
```bash
npx tsx VOICE_CALLING-demo/server.ts
```
* Open your browser at: **`http://localhost:4000/`** to view the live call session dashboard.

### Step 3 (For Real Phone Calls): Start a Webhook Tunnel
In terminal 2, start a tunnel so Twilio can reach your machine:
```bash
npx ngrok http 4000
```
Copy the generated `https://xxxx.ngrok-free.app` URL and update `BASE_URL` in `VOICE_CALLING-demo/.env`:
```env
BASE_URL=https://xxxx.ngrok-free.app
```

---

## 📱 How to Run Tests

### Option A: Make a Real Phone Call (Your phone will ring!)
In terminal 3:
```bash
npx tsx VOICE_CALLING-demo/make-call.ts +919876543210 "File Quarterly Taxes" "Raj"
```
1. Your phone rings.
2. Answer the call: Twilio speaks in clear Indian-accent English (`Polly.Aditi`).
3. Press **1** or say **"Done"** -> The bot confirms task completion and logs it.
4. Press **2** or say **"Snooze"** -> The bot delays and confirms a 30-minute snooze.
5. Check `http://localhost:4000/` to see the live session recorded.

---

### Option B: Offline Local Simulator (Zero Twilio credentials needed)
If you don't have Twilio credentials yet, run the simulator:
```bash
npx tsx VOICE_CALLING-demo/simulate-call.ts
```
It sends test payloads to `localhost:4000/twiml` and `/gather`, printing the full XML dialogue and updating the dashboard!
