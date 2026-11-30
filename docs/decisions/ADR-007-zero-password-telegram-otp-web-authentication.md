# ADR-007: Zero-Password Telegram OTP Web Dashboard Authentication

## Status
Accepted

## Date
2026-11-29

## Context
FewFeww originated as a Telegram-native assistant where user identities are anchored to `telegram_user_id` and `telegram_chat_id`. As the platform expanded to a full web dashboard (React 18 + Fastify), users required a seamless, frictionless mechanism to access their personal workspace on the web without creating passwords, registering email addresses, or managing third-party OAuth providers (Google/GitHub/Apple) that disconnect their web account from their existing Telegram bot profile.

Key requirements:
- Zero friction: No email verification links, no passwords to remember or leak.
- Strict cryptographic security: Protection against brute-force guessing, token replay, session fixation, and unauthorized cross-user access (IDOR).
- Rate limiting and abuse prevention on the Telegram delivery channel.
- Complete alignment between Telegram bot user state and Web Dashboard state.

## Decision
Implement a **Zero-Password Telegram OTP Authentication Flow** using cryptographically secure one-time codes and native HMAC-SHA256 JWT tokens:

1. **OTP Request:** The user triggers `/login` (or `/start login` deep link or natural text) on Telegram `@FewFewwDevBot`.
2. **Crypto-Secure Generation:** The backend generates a 6-digit integer (`100000` to `999999`) using Node's `node:crypto.randomInt()`.
3. **Storage & TTL:** The code is hashed and stored in PostgreSQL (`login_otps`) with a strict 5-minute time-to-live (`expires_at = now() + interval '5 minutes'`).
4. **Rate-Limiting Cooldown:** A 30-second cooldown per Telegram user prevents spamming; re-requesting within 30s returns the current active code.
5. **Brute-Force Lockout:** Each code allows a maximum of 5 failed attempts (`attempts INT DEFAULT 0`). Upon the 5th failed attempt, the code is permanently invalidated.
6. **Atomic Single-Use:** Verification executes `UPDATE login_otps SET used = TRUE WHERE ... AND used = FALSE RETURNING user_id` in a single atomic transaction.
7. **JWT Token Issuance:** On verification, an HMAC-SHA256 signed JWT is issued with standard claims (`sub: user.id`, `tg_id: user.telegramUserId`, `exp: 7 days`). The Web SPA stores the token and includes `Authorization: Bearer <token>` on all API calls.

## Alternatives Considered

### Telegram Login Widget (OAuth JavaScript Embed)
- **Pros:** Standard Telegram web login button.
- **Cons:** Requires configuring domain hashes in `@BotFather`, fails on local development and dynamic staging domains, and opens pop-ups that are frequently blocked by privacy-focused browsers.
- **Rejected:** Fragile across varied environments and suboptimal UX on mobile browsers.

### Traditional Email + Password Authentication
- **Pros:** Familiar to general web users.
- **Cons:** Requires password hashing infrastructure, forgot-password email delivery pipelines, and introduces password reuse risks. Crucially, forces existing Telegram users to perform manual account-linking.
- **Rejected:** Incompatible with FewFeww's conversational Telegram-first ethos.

## Consequences
- No external authentication SaaS dependencies (Auth0, Clerk, Firebase) required ($0 added operational cost).
- Native Node.js `node:crypto` implementation avoids third-party library vulnerabilities.
- Strong security guarantees: 5-attempt brute-force protection, 5-minute expiry, atomic single-use consumption.
- Web dashboard API requests are authenticated and tied directly to the Telegram user record, eliminating IDOR vulnerabilities.
