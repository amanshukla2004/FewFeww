import { User } from '../../core/db/user.repo.js';
import { onboardingService } from './onboarding.service.js';
import { TelegramButton } from '../../core/clients/telegram.client.js';
import { morningDigest } from '../summaries/morning.digest.js';
import { privacyService } from '../privacy/privacy.service.js';
import { contactService } from '../circles/contact.service.js';
import { circleService } from '../circles/circle.service.js';
import { calendarService } from '../integrations/calendar.service.js';
import { momService } from '../multimodal/mom.service.js';
import { dailySummaryService } from '../summaries/daily.summary.service.js';
import { memoryService } from '../summaries/memory.service.js';
import { jobService } from '../jobs/job.service.js';
import { authService } from '../auth/auth.service.js';

export interface CommandResponse {
  text: string;
  keyboard?: TelegramButton[][];
}

export class CommandRouter {
  async handleCommand(user: User, commandText: string): Promise<CommandResponse> {
    const parts = commandText.trim().split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts[1] || '';

    // Handle Deep-Link Circle Joins: /start join_<token>
    if (cmd === '/start' && arg.startsWith('join_')) {
      const joinRes = await circleService.joinCircleByToken(arg, user);
      if (user.onboarding_state !== 'ACTIVE') {
        const obStep = await onboardingService.startOnboarding(user);
        return {
          text: `${joinRes.formattedText}\n\n${obStep.text}`,
          keyboard: obStep.keyboard,
        };
      }
      return { text: joinRes.formattedText };
    }

    // Handle Deep-Link Dashboard Login: /start login or /start web
    if (cmd === '/start' && (arg === 'login' || arg === 'web')) {
      const otp = await authService.generateOtpForTelegramUser(
        user.telegram_user_id,
        user.first_name || 'Friend'
      );
      const formattedCode = `${otp.code.slice(0, 3)} ${otp.code.slice(3)}`;
      return {
        text:
          `🔐 <b>FewFeww Web Dashboard Login</b>\n\n` +
          `Your single-use login code is:\n\n` +
          `👉 <code>${formattedCode}</code> 👈\n\n` +
          `⏱ Valid for <b>5 minutes</b>.\n` +
          `Enter this 6-digit code on the dashboard web page to sign in.\n\n` +
          `<i>⚠️ Never share this code with anyone.</i>`,
      };
    }

    // Handle /job_<id> shortcuts
    if (cmd.startsWith('/job_')) {
      const jobId = parseInt(cmd.replace('/job_', ''), 10);
      if (!isNaN(jobId)) {
        const job = await jobService.getJob(jobId, user.id);
        if (!job) {
          return { text: `🔍 <b>Job #${jobId} not found.</b>` };
        }
        const card = jobService.formatJobCard(job);
        const keyboard = card.buttons?.map((row) =>
          row.map((btn) => ({ text: btn.text, callback_data: btn.callbackData }))
        );
        return { text: card.text, keyboard };
      }
    }

    switch (cmd) {
      case '/start':
        if (user.onboarding_state !== 'ACTIVE') {
          return onboardingService.startOnboarding(user);
        }
        return {
          text:
            `👋 <b>Welcome back, ${user.first_name || 'friend'}!</b>\n\n` +
            `I'm active and tracking your tasks. Forward me a deadline message or type a task directly.\n\n` +
            `<b>Commands:</b>\n` +
            `• /login — Web dashboard login OTP\n` +
            `• /today — View today's priorities\n` +
            `• /list — View upcoming 7-day schedule\n` +
            `• /contacts — View contact directory\n` +
            `• /circles — View circles & invite links\n` +
            `• /settings — Timezone, default time & quiet hours\n` +
            `• /pause — Pause nudges temporarily\n` +
            `• /help — Cheatsheet and tips`,
        };

      case '/login': {
        const otp = await authService.generateOtpForTelegramUser(
          user.telegram_user_id,
          user.first_name || 'Friend'
        );
        const formattedCode = `${otp.code.slice(0, 3)} ${otp.code.slice(3)}`;
        return {
          text:
            `🔐 <b>FewFeww Web Dashboard Login</b>\n\n` +
            `Your single-use login code is:\n\n` +
            `👉 <code>${formattedCode}</code> 👈\n\n` +
            `⏱ Valid for <b>5 minutes</b>.\n` +
            `Enter this 6-digit code on the dashboard web page to sign in.\n\n` +
            `<i>⚠️ Never share this code with anyone.</i>`,
        };
      }

      case '/help':
        return {
          text:
            `📖 <b>FewFeww Cheatsheet & Tips</b>\n\n` +
            `<b>1. Natural Date Parsing:</b>\n` +
            `• <i>"Submit DBMS assignment by Friday 6pm"</i>\n` +
            `• <i>"Buy groceries kal subah"</i> (Hinglish supported)\n` +
            `• <i>"Call mom in 45 minutes"</i>\n\n` +
            `<b>2. Forwarding Announcements:</b>\n` +
            `Forward any WhatsApp or Telegram class announcement directly to me. I'll extract deadlines automatically.\n\n` +
            `<b>3. Follow-Through Nudges:</b>\n` +
            `When a reminder fires, use the inline buttons:\n` +
            `[Done] • [Snooze 1h] • [Tomorrow] • [Drop]\n\n` +
            `<b>Commands:</b>\n` +
            `/today • /list • /settings • /pause • /export • /deleteme`,
        };

      case '/language':
        return {
          text: `🌐 <b>Preferred Output Language</b>\n\nCurrent: <b>${user.output_language || 'English'}</b>\n\nI can understand messages in any language, and I will always respond in your chosen language below:`,
          keyboard: [
            [
              { text: '🇬🇧 English', callback_data: 'cfg:lang:English' },
              { text: '🇮🇳 हिन्दी (Hindi)', callback_data: 'cfg:lang:Hindi' },
            ],
            [
              { text: '🗣️ Hinglish', callback_data: 'cfg:lang:Hinglish' },
              { text: '🇪🇸 Español', callback_data: 'cfg:lang:Spanish' },
            ],
          ],
        };

      case '/contacts': {
        const res = await contactService.listContacts(user.id);
        return { text: res.formattedText };
      }

      case '/circles': {
        const res = await circleService.listUserCircles(user.id);
        return { text: res.formattedText };
      }

      case '/calendar': {
        const res = await calendarService.listEvents(user.id, user.timezone, 'WEEK');
        return { text: res.formattedText };
      }

      case '/mom': {
        const res = await momService.activateMomMode(user.id);
        return { text: res.text };
      }

      case '/memory': {
        const res = await memoryService.listMemories(user.id);
        return { text: res.formattedText };
      }

      case '/settings':
        return {
          text:
            `⚙️ <b>Your FewFeww Settings</b>\n\n` +
            `• <b>Language:</b> <code>${user.output_language || 'English'}</code>\n` +
            `• <b>Timezone:</b> <code>${user.timezone}</code>\n` +
            `• <b>Default Reminder Time:</b> <code>${user.default_reminder_time}</code>\n` +
            `• <b>Quiet Hours:</b> <code>${user.quiet_start} – ${user.quiet_end}</code>\n` +
            `• <b>Morning Plan:</b> ${user.morning_plan_enabled ? '✅ Enabled (08:30)' : '❌ Disabled'}\n` +
            `• <b>Follow-Through Nudges:</b> ${user.nudges_enabled ? '✅ Active' : '⏸ Paused'}\n\n` +
            `Tap below to update your preferences:`,
          keyboard: [
            [
              { text: '🗣️ Language', callback_data: 'cfg:lang_menu' },
              { text: '🌐 Timezone', callback_data: 'cfg:tz' },
            ],
            [
              { text: '⏰ Default Time', callback_data: 'cfg:time' },
              { text: '🌙 Quiet Hours', callback_data: 'cfg:quiet' },
            ],
            [
              { text: user.nudges_enabled ? '⏸ Pause Nudges' : '▶️ Resume Nudges', callback_data: 'cfg:toggle_nudge' },
            ],
          ],
        };

      case '/summary': {
        const text = await dailySummaryService.buildSummary(user, 'INSTANT');
        return { text };
      }

      case '/today': {
        const text = await morningDigest.buildTodaySummary(user);
        return { text };
      }

      case '/list': {
        const text = await morningDigest.buildUpcomingList(user);
        return { text };
      }

      case '/pause':
        return {
          text:
            `⏸ <b>Pause Proactive Nudges</b>\n\n` +
            `Need some quiet focus time? You can pause follow-up nudges. (Any explicit reminders you set will still fire).\n\n` +
            `Choose duration:`,
          keyboard: [
            [
              { text: '1 Day', callback_data: 'pause:1' },
              { text: '3 Days', callback_data: 'pause:3' },
              { text: 'Indefinitely', callback_data: 'pause:inf' },
            ],
          ],
        };

      case '/export': {
        await privacyService.exportAndSend(user, user.telegram_chat_id);
        return {
          text:
            `📦 <b>Data Export Complete</b>\n\n` +
            `Your complete account history, tasks, notes, and reminders have been uploaded as JSON and CSV files above.`,
        };
      }

      case '/deleteme':
        return {
          text:
            `⚠️ <b>Permanent Account Deletion</b>\n\n` +
            `Are you sure you want to permanently delete your account and all associated tasks, reminders, and history?\n\n` +
            `This action cannot be undone.`,
          keyboard: [
            [
              { text: '🚨 Yes, Delete Everything', callback_data: 'c:del_confirm' },
              { text: 'Cancel', callback_data: 'c:no' },
            ],
          ],
        };

      case '/job': {
        const rawContent = commandText.replace(/^\/job\s*/i, '').trim();
        // If arg is a numeric ID, show that job
        if (/^\d+$/.test(rawContent)) {
          const jobId = parseInt(rawContent, 10);
          const job = await jobService.getJob(jobId, user.id);
          if (!job) {
            return { text: `🔍 <b>Job #${jobId} not found.</b>` };
          }
          const card = jobService.formatJobCard(job);
          const keyboard = card.buttons?.map((row) =>
            row.map((btn) => ({ text: btn.text, callback_data: btn.callbackData }))
          );
          return { text: card.text, keyboard };
        }

        // If user supplied text after /job, save it immediately!
        if (rawContent.length > 0) {
          const { job, isDuplicate } = await jobService.saveJobImmediate({
            userId: user.id,
            rawText: rawContent,
            chatId: user.telegram_chat_id,
            timezone: user.timezone,
            defaultReminderTime: user.default_reminder_time,
          });

          if (isDuplicate) {
            const card = jobService.formatJobCard(job);
            const keyboard = card.buttons?.map((row) =>
              row.map((btn) => ({ text: btn.text, callback_data: btn.callbackData }))
            );
            return {
              text: `ℹ️ <b>Already saved as Job #${job.id}:</b>\n\n${card.text}`,
              keyboard,
            };
          }

          // Trigger asynchronous background extraction
          jobService.processExtractionAsync(job.id, user.id, user.telegram_chat_id, undefined, {
            timezone: user.timezone,
            defaultReminderTime: user.default_reminder_time,
          });

          return {
            text: `⏳ <b>Job #${job.id} saved, processing...</b>\n\nExtracting role, company, email, subject, instructions, and deadline in background.`,
          };
        }

        // Otherwise show /job cheatsheet
        return {
          text:
            `💼 <b>Quick Save Job</b>\n\n` +
            `Save job posts, form links, or emails in seconds:\n\n` +
            `• Paste or forward a job post directly\n` +
            `• <code>/job [pasted job post]</code>\n` +
            `• <code>/jobs</code> — View latest 5 jobs\n` +
            `• <code>/jobs todo</code> — View pending applications\n` +
            `• <code>/job [id]</code> — View details & original text\n` +
            `• <code>/applied [id]</code> — Mark as applied\n` +
            `• <code>/edit [id] [field] [value]</code> — Edit a field\n` +
            `• <code>/deletejob [id]</code> — Delete entry`,
        };
      }

      case '/jobs': {
        const isTodo = arg.toLowerCase() === 'todo' || arg.toLowerCase() === 'pending';
        const jobs = await jobService.listJobs(user.id, {
          status: isTodo ? 'to-apply' : undefined,
          limit: isTodo ? undefined : 5,
        });
        const title = isTodo ? 'Pending Job Applications (To-Apply)' : 'Latest Saved Jobs';
        const res = jobService.formatJobsList(jobs, title);
        const keyboard = res.buttons?.map((row) =>
          row.map((btn) => ({ text: btn.text, callback_data: btn.callbackData }))
        );
        return { text: res.text, keyboard };
      }

      case '/applied': {
        const jobId = parseInt(arg, 10);
        if (isNaN(jobId)) {
          return { text: `⚠️ Please specify a job ID: <code>/applied [id]</code>` };
        }
        const updated = await jobService.markApplied(jobId, user.id);
        if (!updated) {
          return { text: `🔍 <b>Job #${jobId} not found.</b>` };
        }
        return {
          text: `🎉 <b>Marked Job #${jobId} as APPLIED!</b>\nRole: <b>${updated.job_title || 'Job'}</b> at <b>${updated.company || 'Company'}</b>`,
        };
      }

      case '/edit': {
        const editParts = commandText.trim().split(/\s+/);
        const jobId = parseInt(editParts[1] || '', 10);
        const field = editParts[2] || '';
        const value = editParts.slice(3).join(' ');

        if (isNaN(jobId) || !field || !value) {
          return {
            text: `⚠️ Usage: <code>/edit [id] [field] [value]</code>\nExample: <code>/edit 12 subject Application - Frontend Dev</code>\n\nAllowed fields: <i>subject, email, instructions, role, company, deadline, link, status</i>`,
          };
        }

        try {
          const updated = await jobService.editField(jobId, user.id, field, value);
          if (!updated) {
            return { text: `🔍 <b>Job #${jobId} not found.</b>` };
          }
          const card = jobService.formatJobCard(updated);
          const keyboard = card.buttons?.map((row) =>
            row.map((btn) => ({ text: btn.text, callback_data: btn.callbackData }))
          );
          return {
            text: `✏️ <b>Job #${jobId} updated:</b>\n\n${card.text}`,
            keyboard,
          };
        } catch (err: any) {
          return { text: `⚠️ ${err.message}` };
        }
      }

      case '/deletejob': {
        const jobId = parseInt(arg, 10);
        if (isNaN(jobId)) {
          return { text: `⚠️ Please specify a job ID: <code>/deletejob [id]</code>` };
        }
        const deleted = await jobService.deleteJob(jobId, user.id);
        if (!deleted) {
          return { text: `🔍 <b>Job #${jobId} not found.</b>` };
        }
        return { text: `🗑️ <b>Job #${jobId} permanently deleted.</b>` };
      }

      case '/feedback':
        return {
          text:
            `💬 <b>Send Founder Feedback</b>\n\n` +
            `Type your suggestion, bug report, or idea, and it will be sent directly to our team!`,
        };

      default:
        return {
          text: `Unknown command <code>${cmd}</code>. Type /help to see available commands.`,
        };
    }
  }
}

export const commandRouter = new CommandRouter();
