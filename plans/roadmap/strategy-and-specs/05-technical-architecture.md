# FewFeww — Part 5: Technical Architecture & Infrastructure

> **Document Part:** 5 of 8  
> **Scope:** Modular monolith design, WhatsApp Cloud API integration, backend services, database schema & vector storage, AI architecture, scheduling/BullMQ, and security.  
> **Document Version:** 1.0 — Master Working Document  

---

## Section Navigation

- [20. TECHNICAL ARCHITECTURE](#20-technical-architecture)
- [21. WHATSAPP INTEGRATION](#21-whatsapp-integration)
- [22. BACKEND ARCHITECTURE](#22-backend-architecture)
- [23. DATABASE DESIGN](#23-database-design)
- [24. AI ARCHITECTURE](#24-ai-architecture)
- [25. AUTOMATION AND SCHEDULING](#25-automation-and-scheduling)
- [26. SECURITY AND PRIVACY](#26-security-and-privacy)

---

# 20. TECHNICAL ARCHITECTURE

## 20.1 Architecture Direction

The previously proposed direction was a modular monolith.

Why:
- Minimal initial budget.
- Easier deployment.
- Lower infrastructure complexity.
- Faster MVP development.
- Clear separation of business domains.
- Easier future extraction into microservices.

Do not start with microservices unless real scaling or organizational requirements justify them.

## 20.2 Proposed Architecture

```text
┌────────────────────────────────────────────────────────────────────────┐
│                          Client Applications                           │
│              WhatsApp        •        Android        •       Web       │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                  API / Backend (Modular Monolith)                      │
│  Authentication       •  User Management       •  Message Processing   │
│  AI Orchestration     •  Personal Memory       •  Tasks & Reminders    │
│  Goals & Habits       •  Focus World           •  Analytics Service    │
└───────────────────┬────────────────────────────────┬───────────────────┘
                    │                                │
                    ▼                                ▼
┌─────────────────────────────────────┐  ┌───────────────────────────────┐
│             Data Layer              │  │      External Providers       │
│  • Relational Database (Postgres)   │  │  • WhatsApp Business Platform │
│  • File Storage (S3 / R2)           │  │  • LLM Provider               │
│  • Cache (when needed / Redis)      │  │  • Speech-to-Text Provider    │
│  • Background Job System (BullMQ)   │  │  • Notification Provider      │
└─────────────────────────────────────┘  └───────────────────────────────┘
```

| Architectural Layer | Core Modules & Responsibilities | Candidate Technologies |
|---|---|---|
| **Client Applications** | WhatsApp messaging, Android client with native overlay, Web dashboard | WhatsApp Cloud API, Jetpack Compose, React |
| **API / Backend** | Auth, user management, intent routing, memory graph, tasks, focus engine | Modular Monolith (Java Spring Boot / Node.js) |
| **Data Layer** | Relational data, vector embeddings, caching, background worker queues | PostgreSQL + pgvector, Redis, BullMQ |
| **External Providers** | Messaging delivery, LLM inference, voice transcription, mobile push notifications | Meta Cloud API, Gemini / OpenAI, Whisper, FCM |

## 20.3 Proposed Technology Options

| Layer | Candidate technology |
|---|---|
| Android | Kotlin + Jetpack Compose |
| Web | React |
| Backend | Java + Spring Boot |
| Authentication | Firebase Auth |
| Database | PostgreSQL or Firestore |
| File storage | Firebase Storage |
| Notifications | Firebase Cloud Messaging |
| AI | LLM API |
| Embeddings | Optional later |
| Background processing | Scheduled jobs / queue |
| Deployment | Low-cost managed hosting |

The final choice between PostgreSQL and Firestore needs a technical decision.

For a relationship-heavy personal information system, PostgreSQL is a strong candidate.

---

# 21. WHATSAPP INTEGRATION

## 21.1 Integration Approach

Use the official WhatsApp Business Platform or a supported provider.

Do not design the commercial product around unofficial WhatsApp automation.

## 21.2 Required Components

- Business account.
- WhatsApp phone number.
- API configuration.
- Webhook endpoint.
- Access credentials.
- Message templates where required.
- Delivery status handling.

## 21.3 Important Engineering Considerations

- Webhook signature verification.
- Idempotency.
- Duplicate message prevention.
- Retry handling.
- Message status tracking.
- Provider rate limits.
- Messaging policy compliance.
- Media download and retention.

## 21.4 Cost Consideration

WhatsApp pricing depends on applicable message categories, country, provider and current commercial terms.

It must be researched before final financial projections.

---

# 22. BACKEND ARCHITECTURE

Proposed backend modules:

1. Identity Module.
2. User Profile Module.
3. Conversation Module.
4. Message Ingestion Module.
5. AI Processing Module.
6. Intent Module.
7. Memory Module.
8. Task Module.
9. Reminder Module.
10. Goal Module.
11. Habit Module.
12. Focus Module.
13. Analytics Module.
14. Notification Module.
15. Integration Module.

## 22.1 Internal Event Examples

- MESSAGE_RECEIVED.
- MESSAGE_PROCESSED.
- TASK_CREATED.
- TASK_UPDATED.
- TASK_COMPLETED.
- REMINDER_SCHEDULED.
- REMINDER_TRIGGERED.
- HABIT_COMPLETED.
- FOCUS_SESSION_COMPLETED.

Use reliable event handling where background operations are involved.

## 22.2 Reliability Requirements

- Idempotent processing.
- Transactional persistence.
- Retry policies.
- Dead-letter handling when appropriate.
- Observability.
- Structured logging.
- Error reporting.

---

# 23. DATABASE DESIGN

This is an initial logical model, not a finalized physical schema.

## 23.1 Core Tables

### users

- id
- email
- phone_number
- timezone
- created_at
- updated_at

### conversations

- id
- user_id
- channel
- external_conversation_id
- created_at

### messages

- id
- user_id
- conversation_id
- external_message_id
- message_type
- content
- processing_status
- created_at

### tasks

- id
- user_id
- title
- description
- category
- priority
- status
- due_at
- completed_at
- created_at
- updated_at

### reminders

- id
- user_id
- task_id
- scheduled_at
- recurrence_rule
- status
- last_triggered_at
- created_at

### notes

- id
- user_id
- title
- content
- category
- source_message_id
- created_at
- updated_at

### goals

- id
- user_id
- title
- description
- target_date
- status
- created_at

### habits

- id
- user_id
- title
- frequency
- status
- created_at

### habit_logs

- id
- habit_id
- completion_date
- status
- created_at

### focus_sessions

- id
- user_id
- task_id
- duration
- started_at
- completed_at
- status

### memory_records

- id
- user_id
- memory_type
- content
- metadata
- source_id
- created_at

## 23.2 Future Tables

- documents
- saved_links
- shopping_lists
- shopping_items
- projects
- milestones
- achievements
- user_preferences
- notification_preferences
- integrations
- agent_execution_logs
- audit_logs
- social_connections
- shared_activities
- food_logs

## 23.3 Important Database Rules

- Every personal record must belong to an authorized user.
- Enforce ownership checks at the backend.
- Store timestamps consistently.
- Preserve source references where useful.
- Avoid unnecessary duplication.
- Index frequently queried fields.
- Define retention and deletion rules.

---

# 24. AI ARCHITECTURE

## 24.1 LLM Responsibilities

Use LLMs for:
- Intent recognition.
- Entity extraction.
- Text summarization.
- Context interpretation.
- Natural-language responses.
- Planning assistance.
- Document understanding.

Do not use LLMs for:
- Guaranteed date calculations.
- Reliable job scheduling.
- Transaction management.
- Authorization.
- Critical business rules.

These belong in deterministic application code.

## 24.2 Structured Output

Require schema-constrained outputs wherever supported.

Validate all AI-generated results before execution.

## 24.3 AI Cost Optimization

Potential strategies:

- Short prompts.
- Avoid repeated context.
- Retrieve only relevant memory.
- Cache suitable responses.
- Use smaller models for simple classification.
- Use stronger models for complex reasoning.
- Limit unnecessary agent handoffs.
- Track token usage per operation.

## 24.4 Human Confirmation

Require confirmation for:
- Ambiguous or destructive operations.
- External messages.
- Purchases.
- Sharing personal data.
- Important irreversible actions.

---

# 25. AUTOMATION AND SCHEDULING

The reminder system must be dependable even if the user does not open the application.

## 25.1 Scheduling

Use a persistent job system.

Do not depend on an in-memory timer.

## 25.2 Recurring Reminders

Examples:

- Every day at 8 AM.
- Every Monday.
- First day of every month.
- Every three months.

## 25.3 Timezone Management

Store timestamps consistently and retain the user's timezone.

Handle:
- Timezone changes.
- Daylight-saving changes where applicable.
- Recurrence rules.
- Missed executions.
- Retry behavior.

## 25.4 Notification Channels

Potential channels:
- WhatsApp.
- Android push notifications.
- Email.
- In-app notifications.

Channel availability and user permissions must be respected.

---

# 26. SECURITY AND PRIVACY

FewFeww may contain highly personal information.

Privacy must be part of the architecture from the beginning.

Requirements:

1. Secure authentication.
2. Authorization on every personal data request.
3. Encryption in transit.
4. Appropriate encryption at rest.
5. Secure secret management.
6. Minimal collection of personal data.
7. User-controlled memory.
8. Data export.
9. Data deletion.
10. Audit logging for sensitive operations.
11. Secure media storage.
12. Explicit consent for social sharing.
13. Clear AI data-processing disclosures.

Never treat private user information as a training dataset without appropriate authorization and consent.

---

## Navigation

[← Previous: Part 4](04-apps-and-user-experience.md) | [Master Index](../file.md) | [Next: Part 6 →](06-business-and-market-analysis.md)
