# Tenet System 🏨

**Tenet** is a multi-tenant, AI-powered resort management platform designed specifically for Ethiopia's hospitality sector. It centralizes operations, guest experience, and revenue intelligence across a federated network of partner resorts into a single unified system.

## 🌟 Key Features

*   **🤖 AI System:**
    *   **Concierge Agent:** Personalized guest recommendations and upsell suggestions.
    *   **Revenue Optimizer:** Dynamic pricing models and demand forecasting.
    *   **Operations Advisor:** Intelligent staff scheduling and predictive maintenance alerts.
*   **🏦 Financial Integration:** Secure banking interfaces and credit line management.
*   **📅 Event Management:** Complete tools for handling resort events, conferences, and weddings.
*   **🛍️ External Merchant Services:** Integrated payment APIs for connecting guests with local shops and boutiques.
*   **🏢 Multi-Tenancy Engine:** Robust namespace-partitioned architecture allowing multiple resorts to operate securely on shared infrastructure.

## 🏗️ Architecture Stack

Tenet is built with a modern, scalable technology stack:

*   **Frontend:** React-based Single Page Application (SPA), providing role-based intuitive interfaces (Guest, Front Desk, Manager, Finance, Admin). Built with TypeScript and React.
*   **Backend:** Node.js (TypeScript) handling core business logic, API orchestration, and hotel multi-tenancy.
*   **Database:** PostgreSQL (with Row-Level Security and `pgvector` for AI semantic search) for primary data storage, backed by Redis for caching.
*   **AI Engine:** Modular LLM-driven components using structured context and system prompts tailored to each resort's specific needs.

## 📦 Project Structure

The repository is modularized with a clear separation of concerns.

```text
├── backend/                  # Server-side API and backend logic
│   ├── prisma/               # Database ORM schema and seed scripts
│   ├── src/
│   │   ├── controllers/      # Route handlers (AI, Finance, etc.)
│   │   ├── middleware/       # Custom Express middleware
│   │   ├── routes/           # API route definitions
│   │   ├── services/         # Core business logic and integrations
│   │   └── server.ts         # Main entry point for the backend
│   └── package.json
├── frontend/                 # Client-side user interface
│   ├── src/
│   │   ├── assets/           # Static assets, images, and visual resources
│   │   ├── components/       # Reusable UI components
│   │   ├── hooks/            # Custom React hooks
│   │   ├── pages/            # Page-level components (Dashboard, StaffSchedule, etc.)
│   │   ├── services/         # Frontend app services and API integrations
│   │   ├── App.tsx           # Primary React application component
│   │   └── main.tsx          # React DOM entry point
│   └── package.json
└── spec.md                   # Comprehensive technical specification
```

## 🚀 Getting Started

*(Further instructions on installation, environment variables, and Docker setup to be provided.)*

---

Designed to streamline administration and enhance guest tranquility.
