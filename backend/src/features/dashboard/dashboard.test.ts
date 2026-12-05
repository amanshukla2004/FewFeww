import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import { buildServer } from '../../server.js';
import { pool } from '../../core/db/pool.js';
import { userRepo } from '../../core/db/user.repo.js';
import { FastifyInstance } from 'fastify';

describe('Web Dashboard & Backend Integration (Step 28)', () => {
  let app: FastifyInstance;
  let testUserId: string;
  const testChatId = 7700667788;

  beforeEach(async () => {
    try {
      await pool.query('DELETE FROM habit_logs;');
      await pool.query('DELETE FROM habits;');
      await pool.query('DELETE FROM tasks;');
      await pool.query('DELETE FROM circles;');
      await pool.query('DELETE FROM users WHERE telegram_chat_id = $1;', [testChatId]);

      const { user } = await userRepo.findOrCreate(testChatId, testChatId, 'DashUser', 'en');
      testUserId = user.id;
    } catch (e) {
      // Fallback for environments where PostgreSQL is mocked or offline
      testUserId = '1';
    }

    app = buildServer();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('serves modern HTML dashboard page with 200 OK (GET /dashboard and /dashboard/)', async () => {
    const res = await app.inject({
      method: 'GET',
      url: `/dashboard?userId=${testUserId}`,
    });

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toContain('text/html');
    expect(res.body).toContain('FewFeww');
    expect(res.body).toContain('sidebar');
    expect(res.body).toContain('main-view');

    const resSlash = await app.inject({
      method: 'GET',
      url: '/dashboard/',
    });
    expect(resSlash.statusCode).toBe(200);
    expect(resSlash.headers['content-type']).toContain('text/html');
  });

  it('serves dashboard static CSS & JS assets with proper MIME types', async () => {
    const cssRes = await app.inject({
      method: 'GET',
      url: '/dashboard/css/main.css',
    });
    expect(cssRes.statusCode).toBe(200);
    expect(cssRes.headers['content-type']).toContain('text/css');

    const subCssRes = await app.inject({
      method: 'GET',
      url: '/dashboard/css/components/sidebar.css',
    });
    expect(subCssRes.statusCode).toBe(200);
    expect(subCssRes.headers['content-type']).toContain('text/css');

    const jsRes = await app.inject({
      method: 'GET',
      url: '/dashboard/js/store.js',
    });
    expect(jsRes.statusCode).toBe(200);
    expect(jsRes.headers['content-type']).toContain('javascript');

    const subJsRes = await app.inject({
      method: 'GET',
      url: '/dashboard/js/components/header.js',
    });
    expect(subJsRes.statusCode).toBe(200);
    expect(subJsRes.headers['content-type']).toContain('javascript');
  });

  it('returns unified JSON stats for dashboard (GET /api/dashboard/stats)', async () => {
    const res = await app.inject({
      method: 'GET',
      url: `/api/dashboard/stats?userId=${testUserId}`,
    });

    expect(res.statusCode).toBe(200);
    const data = JSON.parse(res.body);
    expect(data.user).toBeDefined();
    expect(data.user.name).toBeDefined();
    expect(data.reminders).toBeDefined();
    expect(data.tasks).toBeDefined();
    expect(data.habits).toBeDefined();
    expect(data.circles).toBeDefined();
    expect(data.onboardingChecklist).toBeDefined();
  });

  it('handles 5-stage reminder escalation (POST /api/dashboard/reminders/:id/escalate)', async () => {
    const res = await app.inject({
      method: 'POST',
      url: `/api/dashboard/reminders/rem_1/escalate?userId=${testUserId}`,
    });

    expect(res.statusCode).toBe(200);
    const data = JSON.parse(res.body);
    expect(data.success).toBe(true);
    expect(data.newStage).toBeGreaterThanOrEqual(2);
  });

  it('handles reminder snooze (POST /api/dashboard/reminders/:id/snooze)', async () => {
    const res = await app.inject({
      method: 'POST',
      url: `/api/dashboard/reminders/rem_1/snooze`,
      payload: { userId: testUserId, option: '1h' },
    });

    expect(res.statusCode).toBe(200);
    const data = JSON.parse(res.body);
    expect(data.success).toBe(true);
  });

  it('handles reminder completion (POST /api/dashboard/reminders/:id/complete)', async () => {
    const res = await app.inject({
      method: 'POST',
      url: `/api/dashboard/reminders/rem_1/complete?userId=${testUserId}`,
    });

    expect(res.statusCode).toBe(200);
    const data = JSON.parse(res.body);
    expect(data.success).toBe(true);
    expect(data.karmaAwarded).toBe(15);
  });

  it('handles reminder drop (POST /api/dashboard/reminders/:id/drop)', async () => {
    const res = await app.inject({
      method: 'POST',
      url: `/api/dashboard/reminders/rem_1/drop?userId=${testUserId}`,
    });

    expect(res.statusCode).toBe(200);
    const data = JSON.parse(res.body);
    expect(data.success).toBe(true);
  });

  it('handles chat interaction with AI companion (POST /api/dashboard/chat)', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/dashboard/chat',
      payload: {
        userId: testUserId,
        message: 'Remind me to submit project review at 5pm',
      },
    });

    expect(res.statusCode).toBe(200);
    const data = JSON.parse(res.body);
    expect(data.sender).toBe('FewFeww AI');
    expect(data.type).toBe('nudge_card');
    expect(data.content.title).toContain('submit project review');
    expect(data.content.stage).toBe(1);
  });

  it('handles morning digest in chat (POST /api/dashboard/chat)', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/dashboard/chat',
      payload: {
        userId: testUserId,
        message: 'Plan my day morning digest',
      },
    });

    expect(res.statusCode).toBe(200);
    const data = JSON.parse(res.body);
    expect(data.sender).toBe('FewFeww AI');
    expect(data.type).toBe('digest_card');
    expect(data.content.topFocus.length).toBeGreaterThanOrEqual(1);
  });

  it('exports user data archive under India DPDP Act 2023 (GET /api/dashboard/export)', async () => {
    const res = await app.inject({
      method: 'GET',
      url: `/api/dashboard/export?userId=${testUserId}`,
    });

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toContain('application/json');
    expect(res.headers['content-disposition']).toContain('attachment');
  });

  it('handles user data cascade delete under India DPDP Act 2023 (POST /api/dashboard/deleteme)', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/dashboard/deleteme',
      payload: { userId: testUserId },
    });

    expect(res.statusCode).toBe(200);
    const data = JSON.parse(res.body);
    expect(data.success).toBe(true);
  });

  it('handles task toggle action (POST /api/dashboard/tasks/:id/toggle)', async () => {
    const res = await app.inject({
      method: 'POST',
      url: `/api/dashboard/tasks/999/toggle?userId=${testUserId}`,
    });

    expect(res.statusCode).toBe(200);
    const data = JSON.parse(res.body);
    expect(data.success).toBe(true);
  });

  it('handles habit logging (POST /api/dashboard/habits/log)', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/dashboard/habits/log',
      payload: {
        userId: testUserId,
        habitName: 'Weight',
        value: 72.5,
        unit: 'kg',
      },
    });

    expect(res.statusCode).toBe(200);
    const data = JSON.parse(res.body);
    expect(data.success).toBe(true);
  });

  it('handles top3 focus updates and toggles', async () => {
    const updateRes = await app.inject({
      method: 'POST',
      url: '/api/dashboard/top3',
      payload: { userId: testUserId, items: ['Item 1', 'Item 2', 'Item 3'] },
    });
    expect(updateRes.statusCode).toBe(200);

    const toggleRes = await app.inject({
      method: 'POST',
      url: '/api/dashboard/top3/toggle',
      payload: { userId: testUserId, itemId: 'f1' },
    });
    expect(toggleRes.statusCode).toBe(200);
    const toggleData = JSON.parse(toggleRes.body);
    expect(toggleData.karmaAwarded).toBe(10);
  });
});
