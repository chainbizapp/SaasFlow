# Implementation Plan: Sales Department Module

**Branch**: `011-sales-department` | **Date**: 2026-01-22 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/011-sales-department/spec.md`

## Summary

The Sales Department Module provides a comprehensive sales management system for SME businesses, enabling:
- **Customer/Client Management**: Centralized CRM with contact details, company info, and interaction history
- **Quotation Management**: Professional quotation creation with 13-section structure, PDF generation, and lifecycle tracking
- **Project Pipeline**: Kanban-style project tracking from quotation acceptance to completion
- **Notifications**: Automated reminders for follow-ups, expirations, and milestones
- **Dashboard & Analytics**: Sales metrics, funnel visualization, and team performance

The implementation leverages the existing LeaveFlow architecture (Angular frontend + .NET 10 backend + PostgreSQL) with a new Sales feature module.

## Technical Context

**Language/Version**: .NET 10 (C#) for Backend, Angular 18+ (TypeScript) for Frontend  
**Primary Dependencies**: 
- Backend: Entity Framework Core, Npgsql, Swashbuckle (OpenAPI), ClosedXML (Excel), QuestPDF (PDF Generation)
- Frontend: Angular Standalone Components, Signals, Reactive Forms, TailwindCSS
**Storage**: PostgreSQL (using EF Core migrations)  
**Testing**: xUnit (Backend), Vitest (Frontend)  
**Target Platform**: Web Application (Responsive design)  
**Project Type**: Web Application (Frontend + Backend)  
**Performance Goals**: 
- Customer search < 2 seconds for 10,000 records
- PDF generation < 5 seconds
- Dashboard load < 3 seconds
- 50 concurrent users per tenant
**Constraints**: 
- Multi-tenant data isolation
- Role-based access control (Sales Rep / Sales Manager / Admin)
- Existing authentication/authorization system integration
**Scale/Scope**: 
- 10,000+ customers per tenant
- 50,000+ quotations per tenant
- 100+ concurrent users across all tenants

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Pre-Phase 0 Check

| Principle                       | Status | Evidence                                                                      |
| ------------------------------- | ------ | ----------------------------------------------------------------------------- |
| **I. User-Centric Design**      | ✅ PASS | Modern Kanban pipeline, intuitive quotation builder, responsive design        |
| **II. Modern Technology Stack** | ✅ PASS | Angular frontend, .NET 10 backend, PostgreSQL storage                         |
| **III. Clean Architecture**     | ✅ PASS | Feature module structure, domain entities in Core, services in Infrastructure |
| **IV. Automation & Quality**    | ✅ PASS | Unit tests for business logic, API validation, linting enforced               |
| **V. Security & Privacy**       | ✅ PASS | Tenant isolation (FR-061), RBAC (FR-062), input validation                    |

**Gate Status**: ✅ PASSED - Proceed to Phase 0

### Post-Phase 1 Design Check

| Principle                       | Status | Evidence                                                                          |
| ------------------------------- | ------ | --------------------------------------------------------------------------------- |
| **I. User-Centric Design**      | ✅ PASS | Rich quotation form with 13 sections, drag-drop Kanban, dashboard analytics       |
| **II. Modern Technology Stack** | ✅ PASS | QuestPDF (C#), Angular CDK drag-drop, TypeScript models                           |
| **III. Clean Architecture**     | ✅ PASS | Entity definitions in Core, services separate from controllers, OpenAPI contracts |
| **IV. Automation & Quality**    | ✅ PASS | Test structure defined in quickstart, validation rules documented                 |
| **V. Security & Privacy**       | ✅ PASS | All entities have CompanyId for tenant isolation, IAuditableEntity for tracking   |

**Gate Status**: ✅ PASSED - Ready for task generation

## Project Structure

### Documentation (this feature)

```text
specs/011-sales-department/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (OpenAPI specs)
│   ├── customers-api.yaml
│   ├── quotations-api.yaml
│   ├── projects-api.yaml
│   ├── notifications-api.yaml
│   └── catalog-api.yaml
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── LeaveFlow.Api/
│   │   └── Controllers/
│   │       └── Sales/                    # NEW: Sales controllers
│   │           ├── CustomersController.cs
│   │           ├── QuotationsController.cs
│   │           ├── ProjectsController.cs
│   │           ├── NotificationsController.cs
│   │           └── CatalogController.cs
│   ├── LeaveFlow.Core/
│   │   └── Entities/
│   │       └── Sales/                    # NEW: Sales entities
│   │           ├── Customer.cs
│   │           ├── Quotation.cs
│   │           ├── QuotationLineItem.cs
│   │           ├── PaymentMilestone.cs
│   │           ├── Project.cs
│   │           ├── CatalogItem.cs
│   │           ├── SalesNotification.cs
│   │           └── FollowUpReminder.cs
│   └── LeaveFlow.Infrastructure/
│       └── Services/
│           └── Sales/                    # NEW: Sales services
│               ├── CustomerService.cs
│               ├── QuotationService.cs
│               ├── QuotationPdfService.cs
│               ├── ProjectService.cs
│               ├── NotificationService.cs
│               └── CatalogService.cs
└── tests/
    └── LeaveFlow.Tests/
        └── Sales/                        # NEW: Sales tests
            ├── CustomerServiceTests.cs
            ├── QuotationServiceTests.cs
            └── ProjectServiceTests.cs

frontend/
├── src/app/
│   ├── core/services/
│   │   └── sales/                        # NEW: Sales API services
│   │       ├── customer.service.ts
│   │       ├── quotation.service.ts
│   │       ├── project.service.ts
│   │       ├── notification.service.ts
│   │       └── catalog.service.ts
│   └── features/
│       └── sales/                        # NEW: Sales feature module
│           ├── sales.routes.ts
│           ├── customers/
│           │   ├── customer-list/
│           │   ├── customer-form/
│           │   └── customer-profile/
│           ├── quotations/
│           │   ├── quotation-list/
│           │   ├── quotation-form/
│           │   ├── quotation-preview/
│           │   └── line-item-editor/
│           ├── projects/
│           │   ├── project-pipeline/
│           │   ├── project-detail/
│           │   └── project-card/
│           ├── catalog/
│           │   ├── catalog-list/
│           │   └── catalog-form/
│           ├── notifications/
│           │   └── notification-center/
│           └── dashboard/
│               └── sales-dashboard/
└── tests/
    └── sales/
```

**Structure Decision**: Web Application structure following existing LeaveFlow patterns. New Sales module added as a parallel feature module alongside existing HR and Leave modules.

## Complexity Tracking

> No violations to justify - all patterns align with constitution.

## Phase 0: Research (Completed)

See [research.md](./research.md) for detailed findings.

Key decisions:
- **PDF Generation**: QuestPDF (fluent C# API, no external dependencies)
- **Number to Words**: Custom Thai/English implementation
- **Quotation Numbering**: Tenant-scoped sequence with year prefix
- **Kanban Implementation**: Angular CDK drag-drop with custom styling

## Phase 1: Design (Completed)

See:
- [data-model.md](./data-model.md) - Entity relationships and field definitions
- [contracts/](./contracts/) - OpenAPI specifications for all endpoints
- [quickstart.md](./quickstart.md) - Developer setup guide

## Next Steps

Run `/speckit.tasks` to generate the implementation task list.
