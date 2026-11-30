# ADR-008: Dual Frontend Strategy and Fastify REST API Architecture

## Status
Accepted

## Date
2026-11-29

## Context
FewFeww required an interactive web interface for users who desire visual Kanban organization, time-blocked calendar views, habit streak heatmaps, and account management alongside their conversational Telegram interface.

During development, two distinct frontend implementations emerged:
1. `DASHBOARD-demo/`: A lightweight, zero-dependency, vanilla HTML5/CSS3/JavaScript prototype optimized for instant static loading without build tooling.
2. `dashboard-react/`: A production-ready React 18, Vite, TypeScript, and Zustand Single-Page Application (SPA) offering componentized views, strict typing, responsive navigation, and state persistence.

Key requirements:
- Maintain full parity between the backend domain logic and both web frontends.
- Ensure backend endpoints (`/api/dashboard/*`) serve structured JSON cleanly without coupling to any single frontend framework.
- Provide seamless developer experience (instant reload in dev) and fast production builds.

## Decision
1. Standardize the backend on a high-throughput **Fastify REST API**:
   - `/api/dashboard/stats`: Unified JSON aggregator providing user profile, active reminders, categorized tasks, habits, circles, notes, and onboarding state.
   - `/api/dashboard/*`: Action endpoints for toggling tasks, escalating/snoozing/dropping reminders, habit logging, circle invitations, AI companion chat, and DPDP exports.
   - `/api/auth/*`: OTP generation and JWT verification endpoints.
2. Maintain `dashboard-react/` as the primary production web application, built with Vite into optimized static assets.
3. Retain `DASHBOARD-demo/` as an ultra-fast, zero-build diagnostic preview served directly by Fastify at `/dashboard` for lightweight browser testing and low-bandwidth environments.

## Alternatives Considered

### Full-Stack Framework (Next.js / Remix)
- **Pros:** Unified React server-side rendering and API routes.
- **Cons:** Heavy runtime footprint, slower cold starts on low-resource VPS/containers, complex integration with the existing Node.js Telegram webhook pipeline and long-running PostgreSQL pollers (`reminder.worker.ts`).
- **Rejected:** Over-engineered for a project centered on a high-performance Telegram webhook gateway.

### Monolithic Server-Rendered HTML (EJS / Pug)
- **Pros:** Simple server architecture.
- **Cons:** Requires full page reloads on reminder interactions, sluggish UI feedback for task toggles, poor offline resilience.
- **Rejected:** Inferior user experience compared to an optimistic-UI React SPA.

## Consequences
- Fastify server remains lightweight and focused on fast I/O, webhook routing, and REST responses.
- React SPA leverages Zustand for local optimistic UI updates, keeping the user interface snappy while syncing mutations asynchronously to Fastify.
- Clean separation of concerns between presentation and backend domain services.
