import Fastify from 'fastify';
import sensible from '@fastify/sensible';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { config } from './config.js';
import { healthRoutes } from './features/system/health.routes.js';
import { webhookRoutes } from './features/messaging/webhook.routes.js';
import { whatsappRoutes } from './features/messaging/whatsapp.routes.js';
import { dashboardRoutes } from './features/dashboard/dashboard.routes.js';
import { landingRoutes } from './features/system/landing.routes.js';
import { authRoutes } from './features/auth/auth.routes.js';

export function buildServer() {
  const app = Fastify({
    logger: {
      level: config.nodeEnv === 'development' ? 'info' : 'warn',
    },
    trustProxy: true,
  });

  app.register(sensible);

  // Volumetric Rate Limiter (DDoS and Flooding Protection)
  app.register(rateLimit, {
    max: config.nodeEnv === 'test' ? 1000 : 120,
    timeWindow: '1 minute',
    allowList: (req) => req.url === '/health',
  });

  // Strict CORS Policy
  const allowedOriginsSet = new Set(config.allowedOrigins);
  if (config.appBaseUrl) {
    try {
      allowedOriginsSet.add(new URL(config.appBaseUrl).origin);
    } catch {
      allowedOriginsSet.add(config.appBaseUrl);
    }
  }

  app.register(cors, {
    origin: (origin, cb) => {
      // Allow requests with no origin (mobile apps, webhooks, server-to-server, curl)
      if (!origin) return cb(null, true);
      // Allow explicitly configured origins or localhost dev ports
      if (
        allowedOriginsSet.has(origin) ||
        origin.startsWith('http://localhost:') ||
        origin.startsWith('http://127.0.0.1:')
      ) {
        return cb(null, true);
      }
      return cb(new Error('Cross-Origin Request Blocked by FewFeww Security Policy'), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  });

  // Security Headers (CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy)
  app.addHook('onSend', async (_request, reply) => {
    reply.header('X-Content-Type-Options', 'nosniff');
    reply.header('X-Frame-Options', 'DENY');
    reply.header('Referrer-Policy', 'strict-origin-when-cross-origin');
    reply.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    reply.header(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self';"
    );
  });

  // Register Core Health Route
  app.register(healthRoutes);

  // Register Telegram Webhook Route
  app.register(webhookRoutes);

  // Register WhatsApp Webhook Gateway Route
  app.register(whatsappRoutes);

  // Register Interactive Web Dashboard Route
  app.register(dashboardRoutes);

  // Register Auth & Telegram OTP Login Routes
  app.register(authRoutes);

  // Register Landing Website & Transparent Pricing Page
  app.register(landingRoutes);

  return app;
}
