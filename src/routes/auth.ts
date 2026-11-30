import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { authService } from '../services/auth.service.js';
import { config } from '../config.js';

interface VerifyOtpBody {
  code: string;
  sessionRef?: string;
}

interface RequestOtpBody {
  telegramUserId: string | number;
  firstName?: string;
}

export async function authRoutes(app: FastifyInstance) {
  /**
   * POST /api/auth/verify-otp
   * Verifies the 6-digit OTP entered by the user on the web dashboard.
   */
  app.post(
    '/api/auth/verify-otp',
    {
      config: {
        rateLimit: {
          max: config.nodeEnv === 'test' ? 100 : 15,
          timeWindow: '1 minute',
        },
      },
    },
    async (request: FastifyRequest<{ Body: VerifyOtpBody }>, reply: FastifyReply) => {
      const { code, sessionRef } = request.body || {};

      if (!code || typeof code !== 'string') {
        return reply.code(400).send({
          success: false,
          error: 'MISSING_CODE',
          message: 'Please provide a valid 6-digit code.',
        });
      }

      const cleanCode = code.replace(/\s+/g, '').trim();
      if (!/^\d{6}$/.test(cleanCode)) {
        return reply.code(400).send({
          success: false,
          error: 'INVALID_FORMAT',
          message: 'The code must be exactly 6 digits.',
        });
      }

      const result = await authService.verifyOtp(cleanCode, sessionRef);

      if (!result.success) {
        if (result.error === 'MAX_ATTEMPTS_EXCEEDED') {
          return reply.code(429).send(result);
        }
        if (result.error === 'OTP_EXPIRED') {
          return reply.code(410).send(result);
        }
        return reply.code(400).send(result);
      }

      return reply.code(200).send({
        success: true,
        token: result.token,
        user: result.user,
        message: 'Successfully authenticated.',
      });
    }
  );

  /**
   * GET /api/auth/me
   * Returns current authenticated user details from the JWT bearer token.
   */
  app.get('/api/auth/me', async (request: FastifyRequest, reply: FastifyReply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.code(401).send({
        success: false,
        error: 'UNAUTHORIZED',
        message: 'Missing or malformed Authorization header.',
      });
    }

    const token = authHeader.substring(7).trim();
    const verification = authService.verifyJwtToken(token);

    if (!verification.valid || !verification.payload) {
      return reply.code(401).send({
        success: false,
        error: 'UNAUTHORIZED',
        message: verification.error || 'Invalid or expired token.',
      });
    }

    return reply.code(200).send({
      success: true,
      user: {
        id: String(verification.payload.sub),
        telegramUserId: String(verification.payload.tg_id),
        firstName: String(verification.payload.name || 'User'),
        handle: verification.payload.handle,
      },
    });
  });

  /**
   * POST /api/auth/request-otp
   * Helper endpoint for development, testing, and direct triggers.
   */
  app.post(
    '/api/auth/request-otp',
    {
      config: {
        rateLimit: {
          max: config.nodeEnv === 'test' ? 100 : 10,
          timeWindow: '1 minute',
        },
      },
    },
    async (request: FastifyRequest<{ Body: RequestOtpBody }>, reply: FastifyReply) => {
      const { telegramUserId, firstName } = request.body || {};

      if (!telegramUserId) {
        return reply.code(400).send({
          success: false,
          error: 'MISSING_TELEGRAM_ID',
          message: 'Telegram user ID is required.',
        });
      }

      const otp = await authService.generateOtpForTelegramUser(
        telegramUserId,
        firstName || 'Friend'
      );

      const isDevOrTest =
        config.nodeEnv === 'development' ||
        config.nodeEnv === 'test' ||
        process.env.NODE_ENV !== 'production';

      return reply.code(200).send({
        success: true,
        expiresAt: otp.expiresAt,
        isCooldown: otp.isCooldown,
        // In non-production, return the code for convenient automated testing
        ...(isDevOrTest ? { code: otp.code } : {}),
        message: otp.isCooldown
          ? 'Active code retrieved (cooldown in effect).'
          : 'New login code generated successfully.',
      });
    }
  );
}
