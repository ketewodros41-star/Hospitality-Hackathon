# Tenet System — Technical Specification
**Version:** 1.0.0  
**Status:** Draft  
**Authors:** Engineering Team  
**Last Updated:** 2026-04-02

---

## 1. Executive Summary

Tenet is a multi-tenant, AI-powered resort management platform designed for Ethiopia's hospitality sector. It centralizes hotel operations, guest experience, and revenue intelligence across a federated network of partner resorts — beginning with Kuriftu Resort — through a single secure backend system. The platform exposes hotel-specific interfaces, integrates an AI reasoning engine, connects to banking infrastructure, and supports external merchant partnerships via online payment rails.

---

## 2. Problem Statement

Ethiopian resort operators face fragmented tooling: staff scheduling is manual, guest personalization is absent, revenue pricing is static, and external spend by guests remains disconnected from the resort ecosystem. Tenet unifies these touchpoints under one intelligent platform.

---

## 3. Goals & Non-Goals

### Goals
- Provide a unified operations dashboard for resort staff and management
- Deliver personalized AI-driven concierge and recommendation services to guests
- Enable dynamic pricing, demand forecasting, and revenue analytics
- Integrate hotel banking information and credit lines securely
- Connect external merchant services (shops, boutiques, antique stores) via payment APIs
- Support multi-hotel onboarding under a shared Tenet infrastructure

### Non-Goals (v1.0)
- Full property management system (PMS) replacement
- Direct OTA (Online Travel Agency) integration
- Guest-facing mobile application (planned v2.0)
- Real-time IoT room automation (planned v2.0)

---

## 4. System Architecture

### 4.1 High-Level Components

```
Client → Web Application (Interface) → Tenet API Gateway
                                             ↕
                                       Backend Logic Layer
                                      ↙        ↓        ↘
                               AI System   Hotel Bank   Hotel Event
                                           Info Module   Planner
                                             ↕
                                       Hotel Interfaces
                                      ↙    ↓    ↘
                               Kuriftu  Hotel B  Hotel C
```

### 4.2 Component Descriptions

#### API Gateway
- Single ingress point for all client traffic
- Handles authentication (JWT + OAuth 2.0), rate limiting, and request routing
- Protocol enforcement layer ensuring downstream services never receive malformed or unauthorized payloads
- Connects to external merchant services and the bank credit line via outbound adapters

#### Backend Logic Layer
- Core business logic: reservations, staff scheduling, inventory, event management
- Orchestrates calls between the AI System, Hotel Bank Info Module, and Hotel Event Planner
- Enforces multi-tenancy isolation: each hotel's data is namespace-partitioned
- Exposes internal REST + gRPC APIs to Hotel Interfaces

#### AI System
- Modular AI engine with three sub-systems:
  - **Concierge Agent** — personalized recommendations, guest query resolution, upsell suggestions
  - **Revenue Optimizer** — dynamic pricing models, demand forecasting, occupancy analysis
  - **Operations Advisor** — staff scheduling optimization, predictive maintenance alerts, inventory anomaly detection
- Communicates bidirectionally with Backend Logic Layer
- Uses structured context (guest profile, booking history, seasonal data) passed per request

#### Hotel Bank Info Module
- Stores and manages hotel-level financial data: account identifiers, transaction summaries, reconciliation records
- Connects to external Bank Credit Line API for credit utilization and settlement
- No raw banking credentials stored; uses tokenized references only
- Access is role-gated (finance role required)

#### Hotel Event Planner
- Manages resort events: conferences, weddings, cultural programs
- Supports capacity management, resource allocation, and vendor coordination
- Integrates with the AI System for demand-based event recommendations

#### Hotel Interfaces (Adapter Layer)
- Hotel-specific API adapters that translate Tenet's internal data model to each resort's existing systems
- Kuriftu Resort is the reference implementation
- Each hotel registers via onboarding flow and receives a scoped API key + webhook endpoint

#### Web Application (Client Interface)
- React-based SPA with role-based views: Guest, Front Desk, Manager, Finance, Admin
- Communicates exclusively with the API Gateway
- No direct database or service access from the frontend

#### External Merchant Services
- Third-party shops (clothing, antiques, boutiques) integrated via outbound payment API calls
- Guests can initiate external purchases that are billed to their resort account
- Tenet holds no PCI-sensitive data; payment tokens are passed through to merchant APIs

---

## 5. Data Architecture

### 5.1 Core Entities

**Hotel** — `id`, `name`, `region`, `onboarded_at`, `status`, `api_key_hash`, `bank_token_ref`

**Guest** — `id`, `hotel_id`, `name`, `contact`, `preferences_json`, `loyalty_tier`, `created_at`

**Reservation** — `id`, `guest_id`, `hotel_id`, `room_id`, `check_in`, `check_out`, `status`, `pricing_snapshot_json`

**Room** — `id`, `hotel_id`, `type`, `floor`, `status`, `amenities_json`, `base_rate`

**Event** — `id`, `hotel_id`, `type`, `name`, `capacity`, `start_at`, `end_at`, `resources_json`

**Transaction** — `id`, `guest_id`, `hotel_id`, `amount`, `currency`, `source` (internal/merchant), `status`, `created_at`

**StaffSchedule** — `id`, `hotel_id`, `staff_id`, `role`, `shift_start`, `shift_end`, `ai_generated`

**AIInteraction** — `id`, `hotel_id`, `guest_id`, `session_id`, `prompt_hash`, `response_summary`, `tokens_used`, `created_at`

### 5.2 Multi-Tenancy Strategy
- All tables include `hotel_id` as a partition key
- Row-level security (RLS) enforced at the database layer (PostgreSQL RLS policies)
- Application layer enforces hotel scope on every authenticated session

### 5.3 Database
- **Primary store:** PostgreSQL 15 (relational, RLS, JSONB for flexible fields)
- **Cache:** Redis (session state, AI response caching, rate limit counters)
- **Analytics store:** ClickHouse or BigQuery (revenue reporting, demand forecasting inputs)
- **Vector store:** pgvector extension (AI semantic search over guest history and preferences)

---

## 6. AI System Design

### 6.1 Concierge Agent
- Input: guest profile, current reservation context, local events, weather, guest query
- Output: ranked recommendations (activities, dining, external merchants), answer to guest question
- Model: hosted LLM (Claude API or equivalent) with a structured system prompt per hotel
- Guardrails: content filtering, response length limits, no PII in prompt context

### 6.2 Revenue Optimizer
- Input: historical occupancy (rolling 90-day), competitor rate feeds (if available), events calendar, demand signals
- Output: recommended room rate per room type per day, confidence score
- Approach: hybrid rule-based + ML regression model; v1 uses rule-based with tunable parameters
- Retrain cadence: weekly batch job

### 6.3 Operations Advisor
- Input: staff roster, historical traffic by hour/day, maintenance logs, inventory levels
- Output: optimized shift schedule, maintenance alerts (threshold-based), low-stock warnings
- Approach: constraint satisfaction for scheduling; threshold rules for maintenance/inventory in v1

### 6.4 AI Isolation
- Each hotel's AI context is scoped by `hotel_id`; no cross-hotel context leakage
- AI interactions are logged (prompt hash, not raw prompt) for audit and billing
- Rate limiting per hotel per day on AI calls

---

## 7. API Design

### 7.1 Conventions
- REST over HTTPS; JSON request/response bodies
- Base URL: `https://api.tenet.io/v1`
- Authentication: Bearer JWT in `Authorization` header
- All timestamps in ISO 8601 UTC
- Pagination: cursor-based (`?after=<cursor>&limit=<n>`)

### 7.2 Key Endpoint Groups

**Auth**
- `POST /auth/login` — issue JWT
- `POST /auth/refresh` — refresh token
- `POST /auth/logout`

**Hotels**
- `GET /hotels` — list (admin only)
- `POST /hotels` — onboard new hotel
- `GET /hotels/{hotel_id}`
- `PATCH /hotels/{hotel_id}`

**Guests**
- `GET /hotels/{hotel_id}/guests`
- `POST /hotels/{hotel_id}/guests`
- `GET /hotels/{hotel_id}/guests/{guest_id}`
- `PATCH /hotels/{hotel_id}/guests/{guest_id}`

**Reservations**
- `GET /hotels/{hotel_id}/reservations`
- `POST /hotels/{hotel_id}/reservations`
- `PATCH /hotels/{hotel_id}/reservations/{reservation_id}`
- `DELETE /hotels/{hotel_id}/reservations/{reservation_id}`

**AI**
- `POST /hotels/{hotel_id}/ai/concierge` — guest query, returns recommendation
- `GET /hotels/{hotel_id}/ai/pricing` — dynamic rate recommendations
- `GET /hotels/{hotel_id}/ai/schedule` — staff schedule recommendation

**Events**
- `GET /hotels/{hotel_id}/events`
- `POST /hotels/{hotel_id}/events`
- `PATCH /hotels/{hotel_id}/events/{event_id}`

**Merchants**
- `GET /merchants` — list registered external merchants
- `POST /merchants/{merchant_id}/charge` — initiate guest charge to external merchant

**Finance** (role: finance only)
- `GET /hotels/{hotel_id}/finance/summary`
- `GET /hotels/{hotel_id}/finance/transactions`
- `GET /hotels/{hotel_id}/finance/credit-line`

---

## 8. Security Architecture

### 8.1 Authentication & Authorization
- OAuth 2.0 + JWT; tokens expire in 1 hour, refresh tokens in 7 days
- Role-based access control (RBAC): `guest`, `front_desk`, `manager`, `finance`, `admin`
- All role checks enforced server-side; frontend role checks are UX-only

### 8.2 Secrets & Credentials
- No raw banking credentials stored; hotel bank accounts are referenced via tokenized IDs
- External merchant API keys stored in a secrets manager (AWS Secrets Manager or HashiCorp Vault)
- Hotel API keys stored as bcrypt hashes; original key displayed once at onboarding

### 8.3 Transport Security
- TLS 1.3 enforced on all external endpoints
- Internal service-to-service communication via mTLS within the private VPC

### 8.4 Data Privacy
- Guest PII (name, contact) encrypted at rest (AES-256)
- AI prompts never include raw PII; guest identifiers are anonymized references
- Audit log for all finance and AI actions (immutable append-only log)

### 8.5 Input Validation
- All API inputs validated against JSON Schema before reaching business logic
- SQL injection protection via parameterized queries (no raw SQL string interpolation)
- Rate limiting: 100 req/min per authenticated user, 10 req/min on AI endpoints

---

## 9. Infrastructure & Deployment

### 9.1 Target Environment
- Cloud: AWS (primary) or equivalent
- Compute: containerized services (Docker + Kubernetes or ECS)
- Region: closest available to Ethiopia (af-south-1 Cape Town or eu-west-1 as fallback)

### 9.2 Services
- **API Gateway:** AWS API Gateway or Kong
- **Backend Services:** Node.js (TypeScript) or Python (FastAPI) — team decision
- **Database:** AWS RDS (PostgreSQL 15)
- **Cache:** AWS ElastiCache (Redis)
- **AI Model Calls:** Anthropic API (or Azure OpenAI), called from backend only
- **Storage:** S3 for documents, event assets
- **CI/CD:** GitHub Actions → staging → production (blue/green deployment)

### 9.3 Environments
- `development` — local Docker Compose
- `staging` — mirrors production, seeded with anonymized data
- `production` — multi-AZ, auto-scaling

---

## 10. Integrations

| Integration | Type | Direction | Notes |
|---|---|---|---|
| Bank Credit Line | REST API | Outbound | Tokenized; finance role only |
| External Merchants | REST API | Outbound | Payment initiation, receipt retrieval |
| Hotel Existing Systems | Webhook + REST | Bidirectional | Per-hotel adapter |
| AI Model Provider | REST API | Outbound | Backend-only; no client-side AI calls |
| Email / SMS Notifications | SMTP / Twilio | Outbound | Booking confirmations, alerts |

---

## 11. Non-Functional Requirements

| Requirement | Target |
|---|---|
| API response time (p95) | < 300ms (non-AI endpoints) |
| AI endpoint response time (p95) | < 4s |
| System availability | 99.5% monthly uptime |
| Data retention | 5 years (financial), 2 years (AI logs), 90 days (cache) |
| Concurrent hotels supported (v1) | Up to 10 |
| Concurrent guests per hotel | Up to 500 |
| Max API payload size | 1 MB |

---

## 12. Phased Delivery Plan

### Phase 1 — Foundation (Weeks 1–6)
- Auth system, multi-tenant hotel onboarding
- Guest and reservation CRUD
- Web app scaffold with role-based views
- PostgreSQL schema, RLS policies

### Phase 2 — AI & Operations (Weeks 7–12)
- Concierge AI agent (chat interface for front desk)
- Staff scheduling optimizer
- Inventory and maintenance alert system
- Hotel Event Planner module

### Phase 3 — Revenue & Finance (Weeks 13–18)
- Dynamic pricing engine (v1: rule-based)
- Finance dashboard, transaction history
- Bank credit line integration
- Revenue analytics (ClickHouse reporting)

### Phase 4 — External Ecosystem (Weeks 19–24)
- External merchant payment integration
- Multi-hotel interface adapters (Kuriftu + 2 additional)
- Customer segmentation and marketing automation hooks
- Load testing, security audit, production hardening

---

## 13. Open Questions

1. Which AI model provider is preferred — Anthropic, Azure OpenAI, or self-hosted? (impacts data residency)
2. Do partner hotels have existing PMS systems that need adapter work, or are they greenfield?
3. What is the required language support? (Amharic UI strings required for v1?)
4. Is the bank credit line integration with a specific Ethiopian bank — CBE, Awash, Dashen? Each has different API capabilities.
5. What is the guest-facing touchpoint in v1 — a kiosk, a QR-code web form, or purely staff-operated?

---

## 14. Glossary

- **Tenet** — the platform name; the central system that all hotels connect to
- **Hotel Interface** — a per-hotel adapter translating between Tenet's data model and the hotel's local systems
- **AI System** — the collection of AI sub-agents (concierge, revenue, operations) running within the Tenet backend
- **External Merchant** — a third-party business (shop, boutique) connected via Tenet's payment API
- **Bank Credit Line** — a hotel's external banking facility accessed via tokenized API integration
- **Multi-tenancy** — the architecture pattern where a single Tenet deployment serves multiple hotels with full data isolation