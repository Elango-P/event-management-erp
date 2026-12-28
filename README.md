# EventFlow — Complete Event Management ERP System

A production-ready, full-stack **Event Management ERP** built as a modular monolith with **Next.js (App Router)**, **Express.js**, **TypeScript**, **Prisma ORM**, and **PostgreSQL**.

Manages the complete event lifecycle from client enquiry through budgeting, procurement, deliveries, participants, travel, local transportation, accommodation, tasks, expenses, invoicing, payments, documents, RBAC, and financial reporting.

## Architecture

```
event-erp/
├── docker-compose.yml         # PostgreSQL 16 + Express API + Next.js Frontend
├── backend/                   # Modular Monolith REST API (Node.js + Express + TS)
│   ├── prisma/
│   │   ├── schema.prisma      # Complete PostgreSQL schema (17 modules, 8 roles)
│   │   └── seed.ts            # Realistic INR seed data (ABC Annual Day ₹5L, etc.)
│   └── src/
│       ├── config/            # Zod env config, Prisma singleton, OpenAPI Swagger spec
│       ├── middleware/        # JWT Auth + Backend RBAC, Zod validation, Error handler
│       ├── services/          # Audit logging, AWS S3 / local storage, ExcelJS, PDFKit, Notifications
│       └── modules/           # auth, admin, companies, events, vendors, procurement,
│                              # deliveries, participants, travel, tasks, finance, documents, reports
└── frontend/                  # Next.js 14 App Router + Tailwind + Recharts + TanStack Query
    └── src/
        ├── app/               # Role-aware Dashboard, Companies, Events, 17-Tab Event Workspace,
        │                      # Vendors, Procurement, Deliveries, Participants & QR, Travel & Stay,
        │                      # Tasks Kanban, Finance, Documents, 18-Q Reports, Admin & Audit
        ├── components/        # AppShell, shadcn-style UI primitives, Providers
        └── lib/               # API client (JWT + refresh), INR utils, synchronized demo dataset
```

## Key Business & Integrity Rules Enforced

1. **Approved Budgets Never Auto-Overwrite** — `BudgetAllocation` stores `plannedBudget` and `approvedBudget` separately from committed POs, invoiced amounts, actual expenses, paid, and outstanding balances.
2. **Prevent Double Counting** — `Expense.vendorInvoiceId` is `@unique` in PostgreSQL; verifying a vendor invoice recognizes a single linked expense.
3. **Strict Delivery Reconciliation** — A Purchase Order is never marked `FULLY_DELIVERED` until all ordered line-item quantities are accounted for across deliveries.
4. **Authorized Payment Confirmation** — Receipts and vendor payments start in `PENDING` status and update invoice balances only after authorized confirmation.
5. **No Overlapping Vehicle Schedules** — Local transport assignment checks existing time windows for `vehicleReg` and rejects conflicts (`409 Conflict`).
6. **Global Participant Profiles & PII Protection** — One global `Participant` profile registers across multiple events without duplication; `VENDOR` role is strictly blocked from accessing participant PII, travel, or accommodation endpoints.
7. **All 18 Core Business Questions** — Dedicated endpoint `GET /api/v1/reports/event/:eventId/answers` and interactive `/reports` UI.

## Quick Start

### Option A: Docker Compose (Recommended)
```bash
docker compose up --build
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000/api/v1`
- Swagger OpenAPI Docs: `http://localhost:5000/api/docs`

### Option B: Local Development
```bash
# 1. Start PostgreSQL and configure .env files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

# 2. Install dependencies
npm run install:all

# 3. Push Prisma schema & seed realistic data
npm run db:generate
npm run db:push
npm run db:seed

# 4. Run backend & frontend
npm run dev:backend
npm run dev:frontend
```

## Demo Accounts (All 8 Roles)

Password for all seeded accounts: `Password@123`

| Role | Email |
| :--- | :--- |
| `SUPER_ADMIN` | `superadmin@eventflow.in` |
| `ADMIN` | `admin@eventflow.in` |
| `EVENT_MANAGER` | `manager@eventflow.in` |
| `PROCUREMENT_MANAGER` | `procurement@eventflow.in` |
| `ACCOUNTANT` | `accountant@eventflow.in` |
| `OPERATIONS_STAFF` | `ops@eventflow.in` |
| `CLIENT` | `client@abctech.in` |
| `VENDOR` | `vendor@stagecraft.in` |
