import dotenv from 'dotenv';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from current working directory or repository root (../../.env)
dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const isProduction = process.env.NODE_ENV === 'production';

// In production, JWT_SECRET is strictly mandatory with minimum 32 characters
let resolvedJwtSecret = process.env.JWT_SECRET;
if (!resolvedJwtSecret) {
  if (isProduction) {
    throw new Error('FATAL: JWT_SECRET environment variable is mandatory in production (min 32 characters).');
  }
  // Generate a non-predictable ephemeral secret for local dev/test if unset
  resolvedJwtSecret = crypto.randomBytes(32).toString('hex');
} else if (resolvedJwtSecret.length < 32 && isProduction) {
  throw new Error('FATAL: JWT_SECRET must be at least 32 characters in production.');
}

export interface AppConfig {
  port: number;
  nodeEnv: string;
  appBaseUrl: string;
  databaseUrl: string;
  jwtSecret: string;
  whatsappVerifyToken: string;
  allowedOrigins: string[];
  telegram: {
    botToken: string;
    botUsername: string;
    webhookSecret: string;
    webhookPath: string;
  };
  llm: {
    provider: string;
    groqApiKey: string;
    model: string;
  };
  defaults: {
    timezone: string;
    reminderTime: string;
    leadMinutes: number;
    quietStart: string;
    quietEnd: string;
  };
  adminChatId?: number;
  allowedTelegramUserIds: string[];
}

export const config: AppConfig = {
  port: parseInt(process.env.PORT || '8080', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  appBaseUrl: process.env.APP_BASE_URL || 'http://localhost:8080',
  databaseUrl: process.env.DATABASE_URL || 'postgresql://fewfeww:devpassword@localhost:5432/fewfeww',
  jwtSecret: resolvedJwtSecret,
  whatsappVerifyToken: process.env.WHATSAPP_VERIFY_TOKEN || 'fewfeww_wa_verify_secret',
  allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:3000,http://127.0.0.1:3000')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN || '',
    botUsername: process.env.TELEGRAM_BOT_USERNAME || 'FewFewwDevBot',
    webhookSecret: process.env.TELEGRAM_WEBHOOK_SECRET || '',
    webhookPath: process.env.TELEGRAM_WEBHOOK_PATH || 'webhook-dev-fewfeww',
  },
  llm: {
    provider: process.env.LLM_PROVIDER || 'groq',
    groqApiKey: process.env.GROQ_API_KEY || '',
    model: process.env.LLM_MODEL || 'openai/gpt-oss-120b',
  },
  defaults: {
    timezone: process.env.DEFAULT_TIMEZONE || 'Asia/Kolkata',
    reminderTime: process.env.DEFAULT_REMINDER_TIME || '09:00',
    leadMinutes: parseInt(process.env.DEFAULT_LEAD_MINUTES || '60', 10),
    quietStart: process.env.QUIET_START || '22:00',
    quietEnd: process.env.QUIET_END || '07:00',
  },
  adminChatId: process.env.ADMIN_CHAT_ID ? parseInt(process.env.ADMIN_CHAT_ID, 10) : undefined,
  allowedTelegramUserIds: (process.env.ALLOWED_TELEGRAM_USER_IDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
};
