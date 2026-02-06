# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SaasFlow is a multi-tenant SaaS platform covering HR, Sales, Finance, and Task Management. It uses a .NET 10 backend with Angular 21 frontend, backed by PostgreSQL.

## Commands

### Development (all-in-one)
```bash
./start-dev.sh  # Starts Docker (PostgreSQL), backend (port 5229), frontend (port 4200)
```

### Backend
```bash
# Build
dotnet build backend/SaasFlow.sln

# Run API server
dotnet run --project backend/src/SaasFlow.Api/SaasFlow.Api.csproj

# Run tests
dotnet test backend/SaasFlow.sln

# Add EF Core migration
dotnet ef migrations add <MigrationName> --project backend/src/SaasFlow.Infrastructure --startup-project backend/src/SaasFlow.Api

# Apply migrations
dotnet ef database update --project backend/src/SaasFlow.Infrastructure --startup-project backend/src/SaasFlow.Api
```

### Frontend
```bash
cd frontend
npm start       # Dev server on port 4200
npm run build   # Production build
npm test        # Vitest unit tests
npm run lint    # ESLint
```

### Database
```bash
# Start PostgreSQL (port 5433 on host, maps to 5432 in container)
cd backend && docker compose up -d
```

## Architecture

### Backend (`backend/src/`)

Layered architecture with three main projects:

- **SaasFlow.Api** — ASP.NET Core host. Controllers, Program.cs (JWT auth, CORS, rate limiting, Serilog). Runs on port 5229.
- **SaasFlow.Core** — Domain layer. Entities, DTOs, Interfaces (service contracts), Enums.
- **SaasFlow.Infrastructure** — Data access and business logic. EF Core `AppDbContext`, Services, Migrations, Auth (JWT + BCrypt).

Additional projects (partial modular monolith migration in progress):
- **BuildingBlocks.Core / BuildingBlocks.Infrastructure** — Shared kernel abstractions.
- **Modules/Identity.Core, Modules/Leave.Core** — Extracted domain modules.

**Data flow:** Controller → Service (injected via DI) → AppDbContext (EF Core) → PostgreSQL

**Key libraries:** EF Core + Npgsql, QuestPDF (PDF generation), ClosedXML (Excel export), Mapster (DTO mapping), MailKit (email), Serilog (logging).

### Frontend (`frontend/src/app/`)

Angular 21 with standalone components:

- **core/** — Singleton services, guards (Auth/Admin), interceptors (JWT token, error handling), models, enums, pipes.
- **features/** — Lazy-loaded feature areas: `identity/`, `hr/`, `finance/`, `sales/`, `tasks/`, `dashboard/`, `leave/`, `reports/`.
- **shared/** — Reusable UI components.
- **layout/** — Main layout shell and sidebar navigation.

**Key libraries:** RxJS, Tailwind CSS, Angular CDK, @ngx-translate/core (i18n with en/th locales stored in `src/assets/i18n/`).

**Routing:** Lazy-loaded feature routes in `app.routes.ts`. Each feature has its own `*.routes.ts` file.

**API base URL:** Configured in `src/environments/environment.ts` → `http://localhost:5229/api`

### Multi-Tenancy

Column-based multi-tenancy using `CompanyId` on entities. A refactoring plan exists (`REFACTOR_PLAN.md`) to standardize on `TenantId` with global query filters, but the current codebase still uses `CompanyId`.

### Database

PostgreSQL 17 via Docker (see `backend/docker-compose.yml`). Port 5433 on host. EF Core migrations are in `SaasFlow.Infrastructure/Data/Migrations/`.

## Domain Modules

| Domain | Backend Controllers | Frontend Features |
|--------|-------------------|-------------------|
| **HR** | Employees, Departments, Attendance, WorkSchedules, LeaveRequests, HrRequests, DocumentRequirements | `features/hr/` |
| **Finance** | FinanceInvoices, Receipts, Accounts, Bills, Vendors, PaymentVouchers, JournalEntries | `features/finance/` |
| **Sales** | Projects, Customers, Quotations, Catalog, Notifications | `features/sales/` |
| **Tasks** | Tasks, DailyUpdates | `features/tasks/` |
| **Auth** | Auth, Users, Company, Invitations | `features/identity/` |

## Code Conventions

- Backend: .NET 10 with nullable reference types enabled, implicit usings, async/await throughout.
- Frontend: Angular standalone components, Reactive Forms, Prettier configured (100 char width, single quotes, angular HTML parser).
- i18n: All user-facing strings should use `@ngx-translate`. Locale stored in localStorage key `user-locale`.

## Feature Specifications

Detailed feature specs live in `/specs/` (001 through 016), useful for understanding requirements and planned behavior for each module.
