import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildServer } from '../../server.js';
import { pool } from '../../core/db/pool.js';
import { userRepo } from '../../core/db/user.repo.js';
import { authService } from './auth.service.js';
import { FastifyInstance } from 'fastify';

describe('Security & Hardening Verification Suite', () => {
  let app: FastifyInstance;
  const testTgId = 9988776655;
  let testUserId: string;
  let validToken: string;

  beforeAll(async () => {
    try {
      const { user } = await userRepo.findOrCreate(testTgId, testTgId, 'SecTester', 'en');
      testUserId = user.id;
      validToken = authService.createJwtToken({
        id: testUserId,
        telegramUserId: String(testTgId),
        firstName: 'SecTester',
      });
    } catch {
      testUserId = '1';
      validToken = authService.createJwtToken({
        id: '1',
        telegramUserId: '9030304361',
        firstName: 'FallbackUser',
      });
    }
    app = buildServer();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
    await pool.end();
  });

  // ==========================================
  // 1. SECURITY HEADERS VERIFICATION
  // ==========================================
  describe('Defense-in-Depth Security Headers', () => {
    it('sets strict security headers on all responses', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/health',
      });

      expect(res.headers['x-content-type-options']).toBe('nosniff');
      expect(res.headers['x-frame-options']).toBe('DENY');
      expect(res.headers['strict-transport-security']).toContain('max-age=31536000');
      expect(res.headers['content-security-policy']).toBeDefined();
      expect(res.headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    });
  });

  // ==========================================
  // 2. CORS POLICY HARDENING
  // ==========================================
  describe('CORS Allowlist Enforcement', () => {
    it('allows trusted origin http://localhost:3000', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/health',
        headers: {
          origin: 'http://localhost:3000',
        },
      });

      expect(res.statusCode).toBe(200);
      expect(res.headers['access-control-allow-origin']).toBe('http://localhost:3000');
      expect(res.headers['access-control-allow-credentials']).toBe('true');
    });

    it('blocks or rejects untrusted cross-origin requests', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/health',
        headers: {
          origin: 'https://malicious-attacker-domain.com',
        },
      });

      // Untrusted origins must never have their origin echoed in access-control-allow-origin
      expect(res.headers['access-control-allow-origin']).not.toBe('https://malicious-attacker-domain.com');
    });
  });

  // ==========================================
  // 3. INPUT LENGTH BOUNDS & VALIDATION
  // ==========================================
  describe('Input Validation & Buffer Bloat Protection', () => {
    it('rejects empty reminder title with 400 INVALID_TITLE', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/dashboard/reminders',
        payload: { title: '   ' },
      });

      expect(res.statusCode).toBe(400);
      expect(res.json().error).toBe('INVALID_TITLE');
    });

    it('rejects oversized reminder title (>255 chars) with 400 TITLE_TOO_LONG', async () => {
      const longTitle = 'a'.repeat(256);
      const res = await app.inject({
        method: 'POST',
        url: '/api/dashboard/reminders',
        payload: { title: longTitle },
      });

      expect(res.statusCode).toBe(400);
      expect(res.json().error).toBe('TITLE_TOO_LONG');
    });

    it('rejects empty task title with 400 INVALID_TITLE', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/dashboard/tasks',
        payload: { title: '' },
      });

      expect(res.statusCode).toBe(400);
      expect(res.json().error).toBe('INVALID_TITLE');
    });

    it('rejects non-numeric habit value with 400 INVALID_VALUE', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/dashboard/habits/log',
        payload: {
          habitName: 'Weight',
          value: 'not-a-number' as any,
        },
      });

      expect(res.statusCode).toBe(400);
      expect(res.json().error).toBe('INVALID_VALUE');
    });

    it('rejects oversized chat messages (>2000 chars) with 400 MESSAGE_TOO_LONG', async () => {
      const hugeMessage = 'x'.repeat(2001);
      const res = await app.inject({
        method: 'POST',
        url: '/api/dashboard/chat',
        payload: { message: hugeMessage },
      });

      expect(res.statusCode).toBe(400);
      expect(res.json().error).toBe('MESSAGE_TOO_LONG');
    });
  });

  // ==========================================
  // 4. AUTH & IDOR MITIGATION
  // ==========================================
  describe('Authentication & Token Integrity', () => {
    it('rejects forged or tampered JWT bearer tokens with 401 UNAUTHORIZED', async () => {
      const forgedToken = validToken.slice(0, -6) + 'abcdef';
      const res = await app.inject({
        method: 'GET',
        url: '/api/dashboard/stats',
        headers: {
          authorization: `Bearer ${forgedToken}`,
        },
      });

      expect(res.statusCode).toBe(401);
      expect(res.json().error).toBe('UNAUTHORIZED');
    });

    it('accepts valid JWT and successfully returns authenticated user stats', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/dashboard/stats',
        headers: {
          authorization: `Bearer ${validToken}`,
        },
      });

      expect(res.statusCode).toBe(200);
      const data = res.json();
      expect(data.user).toBeDefined();
    });
  });

  // ==========================================
  // 5. WEBHOOK TIMING-ATTACK RESISTANCE
  // ==========================================
  describe('Webhook Timing-Safe Authentication', () => {
    it('rejects unauthorized webhook request with 403 Forbidden', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/telegram/webhook/wrong-path',
        headers: {
          'x-telegram-bot-api-secret-token': 'wrong_secret_token',
        },
        payload: { update_id: 12345 },
      });

      expect(res.statusCode).toBe(403);
    });
  });
});
