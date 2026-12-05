import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildServer } from '../../server.js';
import { pool } from '../../core/db/pool.js';
import { userRepo } from '../../core/db/user.repo.js';

describe('Telegram OTP Auth Endpoints', () => {
  const app = buildServer();
  const testTgId = 888999111;
  let testUserId: string;

  beforeAll(async () => {
    // Ensure test user exists in Postgres
    try {
      const { user } = await userRepo.findOrCreate(testTgId, testTgId, 'AuthTestUser', 'en');
      testUserId = user.id;
    } catch {
      // Offline fallback
    }
  });

  afterAll(async () => {
    try {
      await pool.query('DELETE FROM login_otps WHERE user_id = $1', [testUserId]);
    } catch {
      // Ignored
    }
    await app.close();
    await pool.end();
  });

  it('POST /api/auth/request-otp generates a 6-digit OTP', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/request-otp',
      payload: {
        telegramUserId: testTgId,
        firstName: 'AuthTester',
      },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.success).toBe(true);
    expect(body.code).toBeDefined();
    expect(body.code).toMatch(/^\d{6}$/);
    expect(body.expiresAt).toBeDefined();
  });

  it('POST /api/auth/verify-otp rejects invalid formatting', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/verify-otp',
      payload: { code: '123' },
    });

    expect(res.statusCode).toBe(400);
    const body = res.json();
    expect(body.success).toBe(false);
    expect(body.error).toBe('INVALID_FORMAT');
  });

  it('POST /api/auth/verify-otp verifies valid OTP and returns JWT token', async () => {
    // 1. Request OTP
    const reqRes = await app.inject({
      method: 'POST',
      url: '/api/auth/request-otp',
      payload: {
        telegramUserId: testTgId,
        firstName: 'AuthTester',
      },
    });
    const otpCode = reqRes.json().code;

    // 2. Verify OTP
    const verifyRes = await app.inject({
      method: 'POST',
      url: '/api/auth/verify-otp',
      payload: { code: otpCode },
    });

    expect(verifyRes.statusCode).toBe(200);
    const body = verifyRes.json();
    expect(body.success).toBe(true);
    expect(body.token).toBeDefined();
    expect(body.token.split('.').length).toBe(3);
    expect(body.user).toBeDefined();

    // 3. Check /api/auth/me with the issued JWT
    const meRes = await app.inject({
      method: 'GET',
      url: '/api/auth/me',
      headers: {
        authorization: `Bearer ${body.token}`,
      },
    });

    expect(meRes.statusCode).toBe(200);
    const meBody = meRes.json();
    expect(meBody.success).toBe(true);
    expect(meBody.user.id).toBeDefined();

    // 4. Single-use check: Trying to verify the same code again should fail
    const replayRes = await app.inject({
      method: 'POST',
      url: '/api/auth/verify-otp',
      payload: { code: otpCode },
    });

    expect(replayRes.statusCode).toBe(400);
    expect(replayRes.json().success).toBe(false);
  });

  it('GET /api/auth/me rejects missing or invalid token', async () => {
    const noToken = await app.inject({
      method: 'GET',
      url: '/api/auth/me',
    });
    expect(noToken.statusCode).toBe(401);

    const badToken = await app.inject({
      method: 'GET',
      url: '/api/auth/me',
      headers: {
        authorization: 'Bearer invalid.token.payload',
      },
    });
    expect(badToken.statusCode).toBe(401);
  });
});
