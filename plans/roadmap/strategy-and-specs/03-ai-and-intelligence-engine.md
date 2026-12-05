# FewFeww — Part 3: AI Intelligence Engine & Memory Graph

> **Document Part:** 3 of 8  
> **Scope:** End-to-end AI processing pipeline, Intent-to-Outcome engine, Personal Memory System graph, and specialized AI agents.  
> **Document Version:** 1.0 — Master Working Document  

---

## Section Navigation

- [9. AI PROCESSING PIPELINE](#9-ai-processing-pipeline)
- [10. INTENT-TO-OUTCOME ENGINE](#10-intent-to-outcome-engine)
- [11. PERSONAL MEMORY SYSTEM](#11-personal-memory-system)
- [13. SPECIALIZED AI AGENTS](#13-specialized-ai-agents)

---

# 9. AI PROCESSING PIPELINE

This is the technical heart of the product.

## 9.1 High-Level Architecture

```text
┌─────────────────────────────────────────────────────────────┐
│                        User Message                         │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                 WhatsApp Business Platform                  │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                      Webhook Receiver                       │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                     Message Validation                      │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                    Message Normalization                    │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│               Media Processing (if required)                │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                AI Intent & Entity Extraction                │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                Structured Output Validation                 │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                      Context Retrieval                      │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│               Business Logic / Action Router                │
└───┬───────────┬───────────┬───────────┬───────────┬─────────┘
    │           │           │           │           │
    ▼           ▼           ▼           ▼           ▼
┌───────┐   ┌───────┐   ┌───────┐   ┌───────┐   ┌───────┐
│ Save  │   │Create │   │Create │   │Update │   │Search │
│ Note  │   │ Task  │   │Remind │   │ Goal  │   │Memory │
└───┬───┘   └───┬───┘   └───┬───┘   └───┬───┘   └───┬───┘
    │           │           │           │           │
    └───────────┴─────┬─────┴───────────┴───────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                    Database Persistence                     │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                  Scheduler / Event System                   │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                      WhatsApp Response                      │
└─────────────────────────────────────────────────────────────┘
```

| Step | Stage | Primary Function |
|---|---|---|
| **01** | **User Message** | Inbound text, voice note, document, or screenshot sent by user |
| **02** | **WhatsApp Platform** | Official Meta Cloud API webhook transmission |
| **03** | **Webhook Receiver** | Signature verification & payload ingestion |
| **04** | **Message Validation** | Deduplication, user account resolution & rate limiting |
| **05** | **Message Normalization** | Standardization into uniform internal payload format |
| **06** | **Media Processing** | Whisper voice-to-text transcription / OCR for screenshots |
| **07** | **AI Understanding** | LLM extracts intent, entities, dates/times, and priority |
| **08** | **Output Validation** | Schema validation against strict JSON contract |
| **09** | **Context Retrieval** | Vector search & short-term memory graph lookup |
| **10** | **Action Router** | Routes to Note, Task, Reminder, Goal, or Clarification |
| **11** | **Database Persistence** | Transactional write to PostgreSQL |
| **12** | **Scheduler / Event** | BullMQ task queue & delay timer dispatching |
| **13** | **WhatsApp Response** | Conversational confirmation sent back to user |

## 9.2 Pipeline Stages

### Stage 1: Message Reception

Receive incoming messages using an official supported WhatsApp integration.

Capture:
- Message ID.
- Sender identifier.
- Timestamp.
- Message type.
- Text content.
- Media reference.
- Conversation metadata.

### Stage 2: Validation

Check:
- Webhook authenticity.
- Duplicate messages.
- Valid user account.
- Supported message type.
- Message processing status.

### Stage 3: Normalization

Convert incoming messages into a consistent internal representation.

Example:

```json
{
  "user_id": "internal-user-id",
  "message_id": "provider-message-id",
  "message_type": "text",
  "content": "Remind me to study Java tomorrow",
  "received_at": "ISO-8601"
}
```

This is an illustrative schema.

### Stage 4: AI Understanding

Extract:

- Intent.
- Entities.
- Date and time.
- Category.
- Priority.
- Context references.
- Required action.
- Confidence.

### Stage 5: Structured Output

The AI should produce validated structured output rather than directly executing arbitrary database operations.

Example:

```json
{
  "intent": "CREATE_REMINDER",
  "title": "Study Java",
  "scheduled_date": "resolved-date",
  "scheduled_time": null,
  "timezone": "user-timezone",
  "requires_clarification": true,
  "confidence": 0.95
}
```

### Stage 6: Context Retrieval

Retrieve relevant information from the user's existing memory.

Example:

A user says:
"Add another session for the same Java course."

The system should identify the existing course if the context is sufficiently clear.

### Stage 7: Action Routing

Route the validated intent to deterministic application services.

The LLM interprets. The application executes.

### Stage 8: Persistence

Save the operation transactionally.

### Stage 9: Confirmation

Return an appropriate response.

### Stage 10: Scheduling

Create background jobs for reminders and follow-ups.

---

# 10. INTENT-TO-OUTCOME ENGINE

This is the central proposed intelligence layer.

## 10.1 Intent Types

Initial intent catalogue:

- CREATE_TASK
- UPDATE_TASK
- COMPLETE_TASK
- DELETE_TASK
- CREATE_REMINDER
- UPDATE_REMINDER
- SAVE_NOTE
- SEARCH_MEMORY
- CREATE_GOAL
- UPDATE_GOAL
- ADD_SHOPPING_ITEM
- CREATE_HABIT
- LOG_HABIT_COMPLETION
- CREATE_EVENT
- SUMMARIZE_INFORMATION
- ASK_CLARIFICATION
- GENERAL_CONVERSATION

## 10.2 Execution Rules

1. Identify user intent.
2. Extract required entities.
3. Retrieve context when needed.
4. Validate the action.
5. Ask for missing critical details.
6. Execute through application services.
7. Persist the result.
8. Confirm the result.

## 10.3 Confidence Handling

Confidence thresholds should be experimentally calibrated.

For example:

- High confidence: proceed with reversible low-risk actions.
- Medium confidence: ask a clarification question.
- Low confidence: ask the user what they mean.

Never assume a date or deadline when ambiguity could cause a missed commitment.

---

# 11. PERSONAL MEMORY SYSTEM

The proposed concept is a Unified Life Intelligence Graph.

The purpose is to connect different pieces of personal information.

## 11.1 Memory Categories

### Short-Term Context
Recent conversation and temporary context.

### Long-Term Memory
Information the user expects the system to remember.

### Structured Memory
Tasks, events, goals, reminders and habits.

### Knowledge Memory
Documents, saved links and notes.

### Relationship Memory
Connections between goals, tasks, projects and resources.

## 11.2 Example

User saves:

"I want to learn Spring Boot."

Later:

"Save this Spring Security tutorial."

Later:

"Create a task to finish this tutorial."

FewFeww should connect:

Goal → Spring Boot Learning
Resource → Spring Security Tutorial
Task → Complete Tutorial

## 11.3 Retrieval Strategy

Potential retrieval layers:

1. Exact keyword search.
2. Metadata filtering.
3. Relational database queries.
4. Semantic vector search.
5. Context ranking.

A vector database should not be introduced merely because it is fashionable.

PostgreSQL full-text search and relational queries may be sufficient initially.

## 11.4 Memory Controls

Users must be able to:
- View stored information.
- Edit information.
- Delete information.
- Correct AI classifications.
- Clear conversation-derived memories.
- Control what the assistant remembers.

---

# 13. SPECIALIZED AI AGENTS

The proposed architecture may use specialized agents, but these should not become unnecessary independent LLM calls.

The initial implementation should favor modular services and a central orchestrator.

Potential agents:

| Agent | Responsibility |
|---|---|
| Capture Agent | Understand incoming information |
| Task Agent | Manage tasks |
| Reminder Agent | Interpret reminder requests |
| Memory Agent | Retrieve and organize information |
| Planning Agent | Break goals into plans |
| Habit Agent | Track routines |
| Focus Agent | Manage focus sessions |
| Analytics Agent | Generate productivity insights |
| Document Agent | Extract document information |
| Personal Assistant | Coordinate the experience |

## 13.1 Orchestration

```text
┌─────────────────────────────────────────────────────────────┐
│                    Central Orchestrator                     │
└──────────────────────────────┬──────────────────────────────┘
                               │
    ┌──────────────────────────┼──────────────────────────┐
    ▼                          ▼                          ▼
1. Intent               2. Context                 3. Agent / Service
   Classification          Retrieval                  Selection
    │                          │                          │
    └──────────────────────────┼──────────────────────────┘
                               │
    ┌──────────────────────────┴──────────────────────────┐
    ▼                                                     ▼
4. Execution                                       5. Result Validation
    │                                                     │
    └──────────────────────────┬──────────────────────────┘
                               │
                               ▼
                        6. User Response
```

| Order | Phase | Function |
|---|---|---|
| **1** | **Intent Classification** | Determine domain, intent, and entities from user input |
| **2** | **Context Retrieval** | Pull relevant user memory, recent history, and active goals |
| **3** | **Agent / Service Selection** | Dispatch to deterministic service or specialized AI agent |
| **4** | **Execution** | Execute action (create task, schedule reminder, log habit) |
| **5** | **Result Validation** | Verify data integrity and ensure no hallucinations |
| **6** | **User Response** | Send natural, concise response to user on WhatsApp |

Important distinction:

Not every feature needs an autonomous AI agent.

For deterministic actions such as saving a task or scheduling a reminder, normal application services are preferable.

---

## Navigation

[← Previous: Part 2](02-features-and-capabilities.md) | [Master Index](../file.md) | [Next: Part 4 →](04-apps-and-user-experience.md)
