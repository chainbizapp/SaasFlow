# SaasFlow Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-01-22

## Active Technologies
- .NET 10 (C#), Angular 18+ + Entity Framework Core, Npgsql, Serilog, Angular CDK (DragDrop) (013-task-tracking)
- PostgreSQL (Data), Local Filesystem (Evidence) (013-task-tracking)
- .NET 10 (Backend), Angular 18+ (Frontend) + Entity Framework Core, Npgsql, Serilog, Angular CDK (DragDrop for Boards/Checklists) (016-hr-employee-lifecycle)
- PostgreSQL (Data), Local Filesystem (Evidence/Documents) (016-hr-employee-lifecycle)

- .NET 10 (C#) + Entity Framework Core, Npgsql (PostgreSQL), Swashbuckle (OpenAPI) (002-backend-data-services)
- Serilog (Console + File Logging) for Backend
- Angular 18+ with Standalone Components, Signals, and Reactive Forms
- ClosedXML for Excel report generation
- QuestPDF for PDF generation (011-sales-department)
- Angular CDK Drag-Drop for Kanban (011-sales-department)

## Project Structure

```text
backend/
  src/
    SaasFlow.Api/          # Controllers and API
    SaasFlow.Core/         # Entities and Interfaces
    SaasFlow.Infrastructure/ # Services and Data Access
frontend/
  src/app/
    core/services/          # API services
    features/
      hr/                   # HR Module
        employees/          # Employee management
        departments/        # Department management
        schedules/          # Work schedule management
        attendance/         # Attendance tracking
        requests/           # OT/WFH requests
      sales/                # Sales Module (011-sales-department)
        customers/          # Customer/Client management
        quotations/         # Quotation creation and management
        projects/           # Project pipeline tracking
        catalog/            # Product/Service catalog
        notifications/      # Sales notifications
        dashboard/          # Sales dashboard and analytics
      finance/              # Finance Module (012-finance-accounting)
        invoices/           # AR Invoicing
        receipts/           # AR Receipts
        vendors/            # Vendor management
        bills/              # AP Billing
        payment-vouchers/   # AP Payments
        accounts/           # Chart of Accounts (GL)
        journal-entries/    # GL Journal Entries
        reports/            # Financial reporting
```

## Commands

```bash
# Backend
cd backend/src/SaasFlow.Api
dotnet build
dotnet run

# Frontend
cd frontend
npm install
npm run dev
```

## Code Style

- .NET 10 (C#): Follow standard conventions
- Angular: Use standalone components with signals for state management

## Recent Changes
- 017-project-management: Implemented Project Management module with hierarchical tasks, progress rollups, and drag-and-drop reordering.
- 016-hr-employee-lifecycle: Added .NET 10 (Backend), Angular 18+ (Frontend) + Entity Framework Core, Npgsql, Serilog, Angular CDK (DragDrop for Boards/Checklists)
- 013-task-tracking: Added .NET 10 (C#), Angular 18+ + Entity Framework Core, Npgsql, Serilog, Angular CDK (DragDrop)

### Module Features

#### HR Management (016)
- US1: Employee Onboarding - Create new employees with documents
- US2: Employee Profile Management - View/update employee details
- US3: Employment Details Tracking - Manage employment history
- US4: Organization Chart - Visual org tree visualization
- US5: Employee Offboarding - Process employee departures
- US6: Self-Service Attendance - Employee check-in/check-out
- US7: HR Attendance Management - HR admin attendance controls
- US8: Overtime Request & Approval - OT request workflow
- US9: Work Schedule Management - Define and assign schedules
- US10: WFH Request & Tracking - Remote work requests

#### Sales Management (011)
- US1: Customer/Client Management - CRM with contact management
- US2: Quotation Creation & Management - 13-section professional quotations with PDF
- US3: Project Pipeline & Tracking - Kanban-style project management
- US4: Work Interval Notifications - Automated reminders and follow-ups
- US5: Sales Dashboard & Analytics - Metrics, funnel, team performance
- US6: Product/Service Catalog - Catalog management for quotations

#### Finance & Accounting (012)
- US1: Invoice Lifecycle Management - Thai VAT/WHT compliant invoicing with PDF
- US2: Accounts Receivable Management - Payment tracking and AR Aging
- US3: Accounts Payable Management - Vendor billing and Payment Vouchers
- US4: Basic General Ledger - Chart of Accounts and Journal Entries
- US5: Financial Reporting - Trial Balance, Sales Reports
- US6: Finance Dashboard - Overview of AP/AR status

#### Project Management (017)
- US1: Project Configuration - Create and manage projects with timelines.
- US2: Task Hierarchy - 3-level tree structure for tasks and subtasks.
- US3: Drag & Drop Reordering - Intuitive task sequencing and re-parenting.
- US4: Progress Rollup - Automatic calculation from leaf tasks to project total.
- US5: Task Details - Inline status editing and slide-over detail panels.
- US6: Virtual Scrolling - High-performance rendering for 50+ tasks.
