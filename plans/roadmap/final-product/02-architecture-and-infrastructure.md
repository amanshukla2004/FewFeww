# FewFeww Final Product — System Architecture & Distributed Infrastructure

## 1. High-Level Distributed Architecture

```text
┌────────────────────────────────────────────────────────────────────────┐
│                        GLOBAL EDGE & API GATEWAY                       │
│              Cloudflare Workers  •  Rate Limiting  •  DDoS Guard       │
│                                  │                                     │
│     ┌────────────────────────────┼─────────────────────────────┐       │
│     ▼                            ▼                             ▼       │
│  Telegram/WhatsApp Webhook    Web / Desktop Clients      Mobile Apps   │
│  (Signed Payload Handlers)    (Next.js / WebSocket)      (Android/iOS) │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ gRPC / Internal HTTPS
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│                     CORE APPLICATION SERVICE MESH                      │
│                                                                        │
│  ┌───────────────────────┐  ┌───────────────────────┐  ┌─────────────┐ │
│  │   Ingestion Service   │  │  AI Intelligence Hub  │  │Task Engine  │ │
│  │ (Audio/OCR/Webhooks)  │  │(Routing, Planners, LLM│  │& Reminders │ │
│  └───────────────────────┘  └───────────────────────┘  └─────────────┘ │
│  ┌───────────────────────┐  ┌───────────────────────┐  ┌─────────────┐ │
│  │ Memory Graph Service  │  │   Focus World Engine  │  │Notification │ │
│  │ (Vector & Knowledge)  │  │(Timers, Audio Streams)│  │ Dispatcher  │ │
│  └───────────────────────┘  └───────────────────────┘  └─────────────┘ │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ Event Bus (Redis Streams / Kafka)
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    DISTRIBUTED PERSISTENCE & QUEUES                    │
│                                                                        │
│  ┌─────────────────────────┐  ┌───────────────────────────┐  ┌───────┐ │
│  │  PostgreSQL (Primary)   │  │    Vector Search Engine   │  │ Redis │ │
│  │  • Multi-region Replica │  │    • pgvector / Qdrant    │  │Cache &│ │
│  │  • Strict Row-Level Sec │  │    • 1536-dim embeddings  │  │PubSub │ │
│  └─────────────────────────┘  └───────────────────────────┘  └───────┘ │
│  ┌─────────────────────────┐  ┌───────────────────────────┐  ┌───────┐ │
│  │  Object Storage (R2/S3) │  │  Distributed Delay Queue  │  │WebSock│ │
│  │  • Audio notes & images │  │  • BullMQ Pro / Temporal  │  │State  │ │
│  └─────────────────────────┘  └───────────────────────────┘  └───────┘ │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Multi-Modal Ingestion & AI Intelligence Layer

The final product replaces simple one-turn parsing with a **Two-Tier Adaptive AI Model**:

```text
Incoming Message
       │
       ▼
Tier 1: Fast Router (Gemini 2.0 Flash / DeepSeek V3)
  • Latency: < 250ms
  • Handles: 90% of routine tasks, quick reminders, queries, and note saves
       │
       ├──► If Simple: Deterministic execution & immediate DB commit
       │
       └──► If Complex (Goal Breakdown / Weekly Review / Multi-day Study Plan):
              ▼
            Tier 2: Deep Planning Model (Claude 3.5 Sonnet / Gemini Pro)
              • Breaks complex goals into phased milestones
              • Generates study tracks and schedule suggestions
              • Requires human confirmation before activating
```

### Media Ingestion Subsystems:
- **Audio:** Real-time streaming transcription via Whisper API with automatic punctuation and language detection (supporting English, Hindi, and Hinglish).
- **Images / Screenshots:** Vision models (Gemini Flash Vision) extract bill due dates, receipt totals, course titles, or event dates from user screenshots.
- **Web Links:** Headless scraper fetches page metadata, OpenGraph cards, and generates an automated 3-bullet summary stored in memory.

---

## 3. The Unified Life Intelligence Graph

The final product stores information in a hybrid relational-vector-graph schema:

```sql
-- Knowledge Nodes (Tasks, Notes, Links, Goals, People)
CREATE TABLE graph_nodes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    node_type VARCHAR(30) NOT NULL, -- TASK, NOTE, GOAL, RESOURCE, CONTACT
    title TEXT NOT NULL,
    raw_content TEXT,
    embedding VECTOR(1536), -- Semantic vector representation
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Semantic Relationships (Links between Nodes)
CREATE TABLE graph_edges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    source_node_id UUID NOT NULL REFERENCES graph_nodes(id) ON DELETE CASCADE,
    target_node_id UUID NOT NULL REFERENCES graph_nodes(id) ON DELETE CASCADE,
    relationship_type VARCHAR(50) NOT NULL, -- 'SUBTASK_OF', 'RESOURCE_FOR', 'BLOCKED_BY', 'ASSOCIATED_WITH'
    weight FLOAT DEFAULT 1.0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(source_node_id, target_node_id, relationship_type)
);

-- Fast Vector Similarity Index
CREATE INDEX idx_graph_nodes_vector ON graph_nodes USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
```

When a user asks: *"What do I need for my interview?"*, the system performs a **Hybrid RAG Query**:
1. Keyword search (`tsvector`) for literal matches.
2. Cosine similarity search (`embedding <=> query_vector`) for related concepts.
3. Graph traversal (`graph_edges`) to pull associated resources, subtasks, and contact notes.

---

## 4. Multi-Region Real-Time Synchronization

For the Web and Android apps, changes must reflect across all open devices instantaneously:
- **WebSocket Gateway:** Users connect to an edge-terminated WebSocket server.
- **Event Bus:** When a reminder is completed on WhatsApp, a `TASK_COMPLETED` event publishes to Redis Pub/Sub.
- **Live Patching:** The web app and mobile app receive the delta update in < 100ms and check off the item without a full page refresh.

---

## 5. Security, Privacy & Data Isolation

1. **Multi-Tenant Row-Level Security (RLS):** Every PostgreSQL table has RLS policies enforcing `auth.uid() = user_id`. No tenant can ever access another tenant's rows.
2. **PII Sanitization:** User phone numbers, email addresses, and personal identifiable information are hashed or encrypted using AES-256 before being passed to LLM inference providers.
3. **GDPR / India DPDP Compliance:**
   - One-click **"Export My Life OS Data"** (JSON/Markdown ZIP).
   - One-click **"Forget Me"** button permanently cascades and wipes all user records, embeddings, and audio archives.

