# ADR-006: 5-Stage Behavioral Inertia-Breaking Reminder Ladder

## Status
Accepted

## Date
2026-11-29

## Context
Standard productivity tools fail users not because users forget tasks, but because of **task avoidance and executive dysfunction inertia**. When standard tools repeatedly notify a user with identical generic notifications ("Task Due Now"), users suffer from alert blindness, guilt, and notification fatigue, ultimately leading to notification muting or app uninstallation.

Key requirements:
- Escalate reminders dynamically through calibrated stages rather than repeated identical chimes.
- Adapt to user hesitation with progressive friction reduction (e.g. asking for just a 5-minute start, breaking a task down into sub-steps, or involving social accountability).
- Maintain psychological safety: provide an intentional, guilt-free exit ("Drop / Clean Slate") at the final stage so tasks do not linger indefinitely as demotivating backlog debt.

## Decision
Implement a **5-Stage Follow-Through Escalation Ladder** across the background poller (`src/services/reminder.worker.ts`), Telegram inline keyboards (`src/services/callback.router.ts`), and Web Dashboard (`src/services/dashboard.service.ts`):

1. **Stage 1 (Soft Ping):** Friendly, non-invasive nudge at the scheduled time. Provides quick action buttons: `[Done]`, `[Snooze 1h]`, `[Tomorrow]`.
2. **Stage 2 (Direct Follow-Up):** Fires if unacknowledged after initial grace period. Prompts for explicit state: `[Working on it]`, `[Need 1h]`, `[Reschedule]`.
3. **Stage 3 (Friction Reducer):** Acknowledges hesitation and offers micro-commitments: `"Can you do just 5 minutes or take the first small step?"`
4. **Stage 4 (Social Sprint / Buddy Call):** Invokes circle accountability or voice check-in options for mutual momentum.
5. **Stage 5 (Graceful Drop / Clean Slate):** Offers the user the agency to drop the task without shame (`"Would you prefer to drop this for now and keep your focus clear?"`), archiving the reminder and removing mental clutter.

## Alternatives Considered

### Linear Static Reminders (Standard Calendar / Todoist model)
- **Pros:** Simpler scheduling logic (fixed cron / timestamp).
- **Cons:** Triggers alert fatigue. High abandon rate when tasks fall overdue.
- **Rejected:** Fails the core product value proposition of follow-through support.

### Immediate Aggressive Escalation (Alarm Clock style)
- **Pros:** Highly intrusive, hard to ignore.
- **Cons:** Induces anxiety, frustration, and resentment; causes users to block the bot.
- **Rejected:** Counter-productive to long-term behavioral change and user trust.

## Consequences
- Every reminder record tracks `nudge_stage INT DEFAULT 1` and `snooze_count INT DEFAULT 0`.
- The database worker increments `nudge_stage` up to stage 5 upon expiration of grace intervals if unacknowledged.
- Inline action callbacks (`r:done`, `r:snz`, `r:drop`, `r:esc`) cleanly handle stage progression with zero ambiguity.
- Users report significantly higher follow-through rates and lower task anxiety.
