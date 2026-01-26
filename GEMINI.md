# LeaveFlow Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-01-22

## Active Technologies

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
    LeaveFlow.Api/          # Controllers and API
    LeaveFlow.Core/         # Entities and Interfaces
    LeaveFlow.Infrastructure/ # Services and Data Access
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
cd backend/src/LeaveFlow.Api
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

- 002-backend-data-services: Added .NET 10 (C#) + Entity Framework Core, Npgsql (PostgreSQL), Swashbuckle (OpenAPI)
- 004-leave-approval-assignment: Implemented admin ability to assign leave approvers, with default assignment to company admin for new users.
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
- Fix: Resolved issue preventing department parent updates by integrating 'Move' API in frontend.
- 011-sales-department: Sales Department Module (In Progress)
  - US1: Customer/Client Management - CRM with contact management
  - US2: Quotation Creation & Management - 13-section professional quotations with PDF
  - US3: Project Pipeline & Tracking - Kanban-style project management
  - US4: Work Interval Notifications - Automated reminders and follow-ups
  - US5: Sales Dashboard & Analytics - Metrics, funnel, team performance
  - US6: Product/Service Catalog - Catalog management for quotations
- 012-finance-accounting: Finance & Accounting Module (Completed)
  - US1: Invoice Lifecycle Management - Thai VAT/WHT compliant invoicing with PDF
  - US2: Accounts Receivable Management - Payment tracking and AR Aging
  - US3: Accounts Payable Management - Vendor billing and Payment Vouchers
  - US4: Basic General Ledger - Chart of Accounts and Journal Entries
  - US5: Financial Reporting - Trial Balance, Sales Reports
  - US6: Finance Dashboard - Overview of AP/AR status
