# Tasks: Finance & Accounting Module

**Input**: Design documents from `/specs/012-finance-accounting/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/ ✅

**Tests**: Not explicitly requested - implementation tasks only.

**Organization**: Tasks are grouped by user story from spec.md to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `backend/src/LeaveFlow.Api/`, `backend/src/LeaveFlow.Core/`, `backend/src/LeaveFlow.Infrastructure/`
- **Frontend**: `frontend/src/app/features/finance/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and finance module structure

- [x] T001 Create finance module directory structure per implementation plan in `backend/src/LeaveFlow.Core/Entities/Finance/`
- [x] T002 [P] Create finance interfaces directory in `backend/src/LeaveFlow.Core/Interfaces/Finance/`
- [x] T003 [P] Create finance services directory in `backend/src/LeaveFlow.Infrastructure/Services/Finance/`
- [x] T004 [P] Create finance controllers directory in `backend/src/LeaveFlow.Api/Controllers/Finance/`
- [x] T005 Create FinanceEnums.cs with all enums (AccountType, WhtType, VatMode, DocumentStatus, PaymentMethod, JournalSourceType, ApprovalAction, FinanceDocumentType) in `backend/src/LeaveFlow.Core/Enums/FinanceEnums.cs`
- [x] T006 Create frontend finance module structure in `frontend/src/app/features/finance/`
- [x] T007 [P] Create finance routes file in `frontend/src/app/features/finance/finance.routes.ts`
- [x] T008 Register finance routes in main app routes in `frontend/src/app/app.routes.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### 2.1 Backend Core Entities

- [x] T009 Create Account entity (Chart of Accounts) in `backend/src/LeaveFlow.Core/Entities/Finance/Account.cs`
- [x] T010 [P] Create DocumentSequence entity for document numbering in `backend/src/LeaveFlow.Core/Entities/Finance/DocumentSequence.cs`
- [x] T011 [P] Create ApprovalLog entity for audit trail in `backend/src/LeaveFlow.Core/Entities/Finance/ApprovalLog.cs`
- [x] T012 [P] Create AccountingPeriod entity for period close in `backend/src/LeaveFlow.Core/Entities/Finance/AccountingPeriod.cs`

### 2.2 Backend Core Services

- [x] T013 Create IDocumentSequenceService interface in `backend/src/LeaveFlow.Core/Interfaces/Finance/IDocumentSequenceService.cs`
- [x] T014 Implement DocumentSequenceService (document number generation with PREFIX-YYYY-NNNN format) in `backend/src/LeaveFlow.Infrastructure/Services/Finance/DocumentSequenceService.cs`
- [x] T015 [P] Create ITaxCalculationService interface in `backend/src/LeaveFlow.Core/Interfaces/Finance/ITaxCalculationService.cs`
- [x] T016 Implement TaxCalculationService (VAT 7% inclusive/exclusive, WHT 3%/5% calculations) in `backend/src/LeaveFlow.Infrastructure/Services/Finance/TaxCalculationService.cs`

### 2.3 Database Migration

- [x] T017 Register all finance entities in ApplicationDbContext in `backend/src/LeaveFlow.Infrastructure/Data/ApplicationDbContext.cs`
- [x] T018 Create EF Core migration for finance module schema in `backend/src/LeaveFlow.Infrastructure/Data/Migrations/`
- [x] T019 Create ChartOfAccountsSeeder for default Thai SME accounts in `backend/src/LeaveFlow.Infrastructure/Data/Seeders/ChartOfAccountsSeeder.cs`
- [x] T020 Run database migration and verify schema creation

### 2.4 Frontend Shared Components

- [x] T021 Create finance shared services folder in `frontend/src/app/features/finance/shared/services/`
- [x] T022 [P] Create line-item-editor component (reusable for invoices/bills) in `frontend/src/app/features/finance/shared/components/line-item-editor/`
- [x] T023 [P] Create document-status-badge component in `frontend/src/app/features/finance/shared/components/document-status-badge/`
- [x] T024 [P] Create tax-calculator component in `frontend/src/app/features/finance/shared/components/tax-calculator/`

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Invoice Lifecycle Management (Priority: P1) 🎯 MVP

**Goal**: Create invoices with Thai VAT/WHT compliance, generate Tax Invoice PDFs, record payments and issues receipts

**Independent Test**: Create invoice → Submit for approval → Record payment → Generate receipt PDF

### 3.1 Backend - Entities

- [x] T025 [P] [US1] Create FinanceInvoice entity in `backend/src/LeaveFlow.Core/Entities/Finance/FinanceInvoice.cs`
- [x] T026 [P] [US1] Create FinanceInvoiceLineItem entity in `backend/src/LeaveFlow.Core/Entities/Finance/FinanceInvoiceLineItem.cs`
- [x] T027 [P] [US1] Create Receipt entity in `backend/src/LeaveFlow.Core/Entities/Finance/Receipt.cs`
- [x] T028 [P] [US1] Create ReceiptAllocation entity (maps receipt to invoices) in `backend/src/LeaveFlow.Core/Entities/Finance/ReceiptAllocation.cs`

### 3.2 Backend - Interfaces

- [x] T029 [P] [US1] Create IFinanceInvoiceService interface in `backend/src/LeaveFlow.Core/Interfaces/Finance/IFinanceInvoiceService.cs`
- [x] T030 [P] [US1] Create IReceiptService interface in `backend/src/LeaveFlow.Core/Interfaces/Finance/IReceiptService.cs`
- [x] T031 [P] [US1] Create IFinancePdfService interface in `backend/src/LeaveFlow.Core/Interfaces/Finance/IFinancePdfService.cs`

### 3.3 Backend - Services

- [x] T032 [US1] Implement FinanceInvoiceService (CRUD, VAT/WHT calculation, status workflow) in `backend/src/LeaveFlow.Infrastructure/Services/Finance/FinanceInvoiceService.cs`
- [x] T033 [US1] Implement ReceiptService (payment recording, invoice allocation, status update) in `backend/src/LeaveFlow.Infrastructure/Services/Finance/ReceiptService.cs`
- [x] T034 [US1] Implement FinancePdfService (QuestPDF for Tax Invoice TH/EN, Full and Abbreviated formats) in `backend/src/LeaveFlow.Infrastructure/Services/Finance/FinancePdfService.cs`

### 3.4 Backend - Controllers

- [x] T035 [US1] Implement FinanceInvoicesController (CRUD, submit, cancel, PDF endpoints) in `backend/src/LeaveFlow.Api/Controllers/Finance/FinanceInvoicesController.cs`
- [x] T036 [US1] Implement ReceiptsController (create, list, PDF endpoints) in `backend/src/LeaveFlow.Api/Controllers/Finance/ReceiptsController.cs`

### 3.5 Backend - Database Update

- [x] T037 [US1] Add Invoice and Receipt entities to DbContext and create migration

### 3.6 Frontend - Services

- [x] T038 [US1] Create finance-invoice.service.ts in `frontend/src/app/features/finance/shared/services/finance-invoice.service.ts`
- [x] T039 [P] [US1] Create receipt.service.ts in `frontend/src/app/features/finance/shared/services/receipt.service.ts`

### 3.7 Frontend - Invoice Components

- [x] T040 [US1] Create invoice-list component in `frontend/src/app/features/finance/invoices/invoice-list/invoice-list.component.ts`
- [x] T041 [US1] Create invoice-form component (with line items, VAT mode, tax calculation) in `frontend/src/app/features/finance/invoices/invoice-form/invoice-form.component.ts`
- [x] T042 [US1] Create invoice-detail component (view, status, actions) in `frontend/src/app/features/finance/invoices/invoice-detail/invoice-detail.component.ts`
- [ ] T043 [US1] Create invoice-pdf-preview component in `frontend/src/app/features/finance/invoices/invoice-pdf-preview/invoice-pdf-preview.component.ts`

### 3.8 Frontend - Payment Components

- [x] T044 [US1] Create payment-list component in `frontend/src/app/features/finance/payments/payment-list/payment-list.component.ts`
- [x] T045 [US1] Create payment-form component (allocate to invoices) in `frontend/src/app/features/finance/payments/payment-form/payment-form.component.ts`
- [x] T046 [US1] Create receipt-detail component in `frontend/src/app/features/finance/payments/receipt-detail/receipt-detail.component.ts`

**Checkpoint**: Invoice lifecycle fully functional - create, approve, pay, generate PDF

---

## Phase 4: User Story 2 - Accounts Receivable Management (Priority: P1)

**Goal**: Extend Sales Customer for Finance, manage AR, generate AR Aging Report

**Independent Test**: Add finance info to customer → View customer invoices → Generate AR Aging

### 4.1 Backend - Entities

- [x] T047 [US2] Create CustomerFinanceInfo entity (extends Sales.Customer) in `backend/src/LeaveFlow.Core/Entities/Finance/CustomerFinanceInfo.cs`

### 4.2 Backend - Services

- [x] T048 [US2] Create ICustomerFinanceInfoService interface in `backend/src/LeaveFlow.Core/Interfaces/Finance/ICustomerFinanceInfoService.cs`
- [x] T049 [US2] Implement CustomerFinanceInfoService (CRUD, link to Sales.Customer) in `backend/src/LeaveFlow.Infrastructure/Services/Finance/CustomerFinanceInfoService.cs`

### 4.3 Backend - Controllers

- [x] T050 [US2] Extend Sales CustomersController with finance info endpoints OR create CustomerFinanceController in `backend/src/LeaveFlow.Api/Controllers/Finance/CustomerFinanceController.cs`

### 4.4 Backend - Reports

- [x] T051 [US2] Create IFinanceReportService interface in `backend/src/LeaveFlow.Core/Interfaces/Finance/IFinanceReportService.cs`
- [x] T052 [US2] Implement AR Aging Report logic in FinanceReportService in `backend/src/LeaveFlow.Infrastructure/Services/Finance/FinanceReportService.cs`
- [x] T053 [US2] Implement FinanceReportsController with AR Aging endpoint in `backend/src/LeaveFlow.Api/Controllers/Finance/FinanceReportsController.cs`
- [x] T054 [US2] Create finance-report.service.ts in `frontend/src/app/features/finance/shared/services/finance-report.service.ts`
- [x] T055 [US2] Create ar-aging-report component in `frontend/src/app/features/finance/reports/ar-aging-report/ar-aging-report.component.ts`
- [x] T056 [US2] Add customer finance info section to Sales customer detail (or create dedicated component)

**Checkpoint**: Customer finance data and AR Aging report working

---

## Phase 5: User Story 3 - Accounts Payable Management (Priority: P2)

**Goal**: Manage vendors, record bills, create payment vouchers with WHT tracking

**Independent Test**: Create vendor → Enter bill → Create payment voucher → Generate AP Aging

### 5.1 Backend - Entities

- [x] T057 [P] [US3] Create Vendor entity in `backend/src/LeaveFlow.Core/Entities/Finance/Vendor.cs`
- [x] T058 [P] [US3] Create Bill entity in `backend/src/LeaveFlow.Core/Entities/Finance/Bill.cs`
- [x] T059 [P] [US3] Create BillLineItem entity in `backend/src/LeaveFlow.Core/Entities/Finance/BillLineItem.cs`
- [x] T060 [P] [US3] Create PaymentVoucher entity in `backend/src/LeaveFlow.Core/Entities/Finance/PaymentVoucher.cs`
- [x] T061 [P] [US3] Create PaymentVoucherAllocation entity in `backend/src/LeaveFlow.Core/Entities/Finance/PaymentVoucherAllocation.cs`

### 5.2 Backend - Interfaces

- [x] T062 [P] [US3] Create IVendorService interface in `backend/src/LeaveFlow.Core/Interfaces/Finance/IVendorService.cs`
- [x] T063 [P] [US3] Create IBillService interface in `backend/src/LeaveFlow.Core/Interfaces/Finance/IBillService.cs`
- [x] T064 [P] [US3] Create IPaymentVoucherService interface in `backend/src/LeaveFlow.Core/Interfaces/Finance/IPaymentVoucherService.cs`

### 5.3 Backend - Services

- [x] T065 [US3] Implement VendorService (CRUD with WHT defaults) in `backend/src/LeaveFlow.Infrastructure/Services/Finance/VendorService.cs`
- [x] T066 [US3] Implement BillService (CRUD, WHT calculation) in `backend/src/LeaveFlow.Infrastructure/Services/Finance/BillService.cs`
- [x] T067 [US3] Implement PaymentVoucherService (create, allocate to bills, calculate net payment) in `backend/src/LeaveFlow.Infrastructure/Services/Finance/PaymentVoucherService.cs`

### 5.4 Backend - Controllers

- [x] T068 [US3] Implement VendorsController in `backend/src/LeaveFlow.Api/Controllers/Finance/VendorsController.cs`
- [x] T069 [US3] Implement BillsController in `backend/src/LeaveFlow.Api/Controllers/Finance/BillsController.cs`
- [x] T070 [US3] Implement PaymentVouchersController in `backend/src/LeaveFlow.Api/Controllers/Finance/PaymentVouchersController.cs`

### 5.5 Backend - Database Update

- [x] T071 [US3] Add Vendor, Bill, PaymentVoucher entities to DbContext and create migration

### 5.6 Backend - Reports

- [x] T072 [US3] Add AP Aging Report logic to FinanceReportService in `backend/src/LeaveFlow.Infrastructure/Services/Finance/FinanceReportService.cs`
- [x] T073 [US3] Add AP Aging endpoint to FinanceReportsController

### 5.7 Frontend - Services

- [x] T074 [US3] Create vendor.service.ts in `frontend/src/app/features/finance/shared/services/vendor.service.ts`
- [x] T075 [P] [US3] Create bill.service.ts in `frontend/src/app/features/finance/shared/services/bill.service.ts`
- [x] T076 [P] [US3] Create payment-voucher.service.ts in `frontend/src/app/features/finance/shared/services/payment-voucher.service.ts`

### 5.8 Frontend - Vendor Components

- [x] T077 [US3] Create vendor-list component in `frontend/src/app/features/finance/vendors/vendor-list/vendor-list.component.ts`
- [x] T078 [US3] Create vendor-form component in `frontend/src/app/features/finance/vendors/vendor-form/vendor-form.component.ts`
- [x] T079 [US3] Create vendor-detail component in `frontend/src/app/features/finance/vendors/vendor-detail/vendor-detail.component.ts`

### 5.9 Frontend - Bill Components

- [x] T080 [US3] Create bill-list component in `frontend/src/app/features/finance/bills/bill-list/bill-list.component.ts`
- [x] T081 [US3] Create bill-form component in `frontend/src/app/features/finance/bills/bill-form/bill-form.component.ts`
- [x] T082 [US3] Create bill-detail component in `frontend/src/app/features/finance/bills/bill-detail/bill-detail.component.ts`
- [x] T083 [US3] Create voucher-list component in `frontend/src/app/features/finance/payment-vouchers/voucher-list/voucher-list.component.ts`
- [x] T084 [US3] Create voucher-form component in `frontend/src/app/features/finance/payment-vouchers/voucher-form/voucher-form.component.ts`
- [x] T085 [US3] Create voucher-detail component in `frontend/src/app/features/finance/payment-vouchers/voucher-detail/voucher-detail.component.ts`

### 5.11 Frontend - AP Report

- [x] T086 [US3] Create ap-aging-report component in `frontend/src/app/features/finance/reports/ap-aging-report/ap-aging-report.component.ts`

**Checkpoint**: Full AP workflow functional - vendors, bills, payments, aging report

---

## Phase 6: User Story 4 - Basic General Ledger (Priority: P2)

**Goal**: Manage chart of accounts, create journal entries (manual + auto-generated), generate trial balance, period close

**Independent Test**: Setup accounts → Create manual JE → View trial balance → Close period

### 6.1 Backend - Entities

- [x] T087 [P] [US4] Create JournalEntry entity in `backend/src/LeaveFlow.Core/Entities/Finance/JournalEntry.cs`
- [x] T088 [P] [US4] Create JournalEntryLine entity in `backend/src/LeaveFlow.Core/Entities/Finance/JournalEntryLine.cs`

### 6.2 Backend - Interfaces

- [x] T089 [P] [US4] Create IAccountService interface in `backend/src/LeaveFlow.Core/Interfaces/Finance/IAccountService.cs`
- [x] T090 [P] [US4] Create IJournalEntryService interface in `backend/src/LeaveFlow.Core/Interfaces/Finance/IJournalEntryService.cs`
- [x] T091 [P] [US4] Create IAccountingPeriodService interface in `backend/src/LeaveFlow.Core/Interfaces/Finance/IAccountingPeriodService.cs`

### 6.3 Backend - Services

- [x] T092 [US4] Implement AccountService (CRUD, hierarchy, system accounts) in `backend/src/LeaveFlow.Infrastructure/Services/Finance/AccountService.cs`
- [x] T093 [US4] Implement JournalEntryService (manual create, auto-generate, balance validation) in `backend/src/LeaveFlow.Infrastructure/Services/Finance/JournalEntryService.cs`
- [x] T094 [US4] Implement AccountingPeriodService (list, close, reopen) in `backend/src/LeaveFlow.Infrastructure/Services/Finance/AccountingPeriodService.cs`

### 6.4 Backend - Auto-Generation Integration

- [x] T095 [US4] Integrate JournalEntryService with FinanceInvoiceService (auto-generate AR/Revenue entries on approval)
- [x] T096 [US4] Integrate JournalEntryService with ReceiptService (auto-generate Cash/AR entries on payment)
- [x] T097 [US4] Integrate JournalEntryService with BillService (auto-generate Expense/AP entries)
- [x] T098 [US4] Integrate JournalEntryService with PaymentVoucherService (auto-generate AP/Cash/WHT entries)

### 6.5 Backend - Controllers

- [x] T099 [US4] Implement AccountsController (CRUD, hierarchy view) in `backend/src/LeaveFlow.Api/Controllers/Finance/AccountsController.cs`
- [x] T100 [US4] Implement JournalEntriesController in `backend/src/LeaveFlow.Api/Controllers/Finance/JournalEntriesController.cs`
- [x] T101 [US4] Implement PeriodsController (list, close, reopen) in `backend/src/LeaveFlow.Api/Controllers/Finance/PeriodsController.cs`

### 6.6 Backend - Reports

- [x] T102 [US4] Add Trial Balance Report logic to FinanceReportService
- [x] T103 [US4] Add Trial Balance endpoint to FinanceReportsController

### 6.7 Frontend - Services

- [x] T104 [US4] Create account.service.ts in `frontend/src/app/features/finance/shared/services/account.service.ts`
- [x] T105 [P] [US4] Create journal-entry.service.ts in `frontend/src/app/features/finance/shared/services/journal-entry.service.ts`
- [x] T106 [P] [US4] Create accounting-period.service.ts in `frontend/src/app/features/finance/shared/services/accounting-period.service.ts`

### 6.8 Frontend - Account Components

- [x] T107 [US4] Create chart-of-accounts component (tree view) in `frontend/src/app/features/finance/accounts/chart-of-accounts/chart-of-accounts.component.ts`
- [x] T108 [US4] Create account-form component in `frontend/src/app/features/finance/accounts/account-form/account-form.component.ts`

### 6.9 Frontend - Journal Entry Components

- [x] T109 [US4] Create entry-list component in `frontend/src/app/features/finance/journal-entries/entry-list/entry-list.component.ts`
- [x] T110 [US4] Create entry-form component (debit/credit lines with balance validation) in `frontend/src/app/features/finance/journal-entries/entry-form/entry-form.component.ts`
- [x] T111 [US4] Create entry-detail component in `frontend/src/app/features/finance/journal-entries/entry-detail/entry-detail.component.ts`

### 6.10 Frontend - Trial Balance Report

- [x] T112 [US4] Create trial-balance component in `frontend/src/app/features/finance/reports/trial-balance/trial-balance.component.ts`

**Checkpoint**: GL functional - accounts, journal entries, trial balance, period management

---

## Phase 7: User Story 5 - Financial Reports (Priority: P2)

**Goal**: Generate Sales by Period report with export to Excel/PDF

**Independent Test**: Run Sales report with date range → Export to Excel → Export to PDF

### 7.1 Backend - Report Enhancements

- [x] T113 [US5] Add Sales by Period Report logic to FinanceReportService in `backend/src/LeaveFlow.Infrastructure/Services/Finance/FinanceReportService.cs`
- [x] T114 [US5] Add Sales by Period endpoint to FinanceReportsController

### 7.2 Backend - Export Services

- [x] T115 [US5] Implement Excel export for reports (ClosedXML) in `backend/src/LeaveFlow.Infrastructure/Services/Finance/ReportExportService.cs`
- [x] T116 [US5] Implement PDF export for reports (QuestPDF) - add to FinancePdfService

### 7.3 Frontend - Sales Report

- [x] T117 [US5] Create sales-report component with date range filter and grouping in `frontend/src/app/features/finance/reports/sales-report/sales-report.component.ts`
- [x] T118 [US5] Add export buttons (Excel, PDF) to all report components

**Checkpoint**: All reports available with export options

---

## Phase 8: User Story 6 - Approval Workflow (Priority: P3)

**Goal**: 1-level approval for invoices and payment vouchers with audit trail

**Independent Test**: Submit invoice → Approve/Reject → View audit trail

### 8.1 Backend - Services

- [x] T119 [US6] Create IApprovalService interface in `backend/src/LeaveFlow.Core/Interfaces/Finance/IApprovalService.cs`
- [x] T120 [US6] Implement ApprovalService (submit, approve, reject, audit log) in `backend/src/LeaveFlow.Infrastructure/Services/Finance/ApprovalService.cs`

### 8.2 Backend - Integration

- [x] T121 [US6] Integrate approval workflow into FinanceInvoiceService (submit, approve/reject transitions)
- [x] T122 [US6] Integrate approval workflow into PaymentVoucherService (submit, approve/reject transitions)
- [x] T123 [US6] Add email notification on approval request (use existing email service)

### 8.3 Backend - Controllers

- [x] T124 [US6] Implement FinanceApprovalsController (pending list, approve, reject, audit log) in `backend/src/LeaveFlow.Api/Controllers/Finance/FinanceApprovalsController.cs`

### 8.4 Frontend - Services

- [x] T125 [US6] Create approval.service.ts in `frontend/src/app/features/finance/shared/services/approval.service.ts`

### 8.5 Frontend - Components

- [x] T126 [US6] Create pending-list component in `frontend/src/app/features/finance/approvals/pending-list/pending-list.component.ts`
- [x] T127 [US6] Create approval-detail component (view doc, approve/reject actions) - Reused existing detail components
- [x] T128 [P] [US6] Create approval-actions component (reusable approve/reject buttons) in `frontend/src/app/features/finance/shared/components/approval-actions/approval-actions.component.ts`
- [x] T129 [US6] Add approval status and audit trail to invoice-detail and voucher-detail components

**Checkpoint**: Approval workflow complete with full audit trail

---

## Phase 9: User Story 7 - Multi-Company Management (Priority: P3)

**Goal**: Multiple companies per tenant with separate financial data and document sequences

**Independent Test**: Create second company → Switch context → Verify data isolation

### 9.1 Backend - Company Context

- [x] T130 [US7] Create ICurrentCompanyAccessor interface in `backend/src/LeaveFlow.Core/Interfaces/Finance/ICurrentCompanyAccessor.cs`
- [x] T131 [US7] Implement CurrentCompanyAccessor (read from JWT/session) in `backend/src/LeaveFlow.Infrastructure/Services/Finance/CurrentCompanyAccessor.cs`

### 9.2 Backend - Global Query Filters

- [x] T132 [US7] Add CompanyId global query filters to all finance entities in ApplicationDbContext
- [x] T133 [US7] Update all finance services to use ICurrentCompanyAccessor for company context

### 9.3 Backend - Company Management

- [x] T134 [US7] Add company list endpoint for current tenant in CompanyController
- [x] T135 [US7] Add company switching endpoint (updates JWT or session)

### 9.4 Frontend - Company Switcher

- [x] T136 [US7] Create company-switcher component in `frontend/src/app/features/finance/shared/components/company-switcher/company-switcher.component.ts`
- [x] T137 [US7] Add company switcher to finance module layout/header
- [x] T138 [US7] Update all finance services to include company context in API calls

**Checkpoint**: Multi-company fully functional with data isolation

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T139 [P] Add finance module to main navigation menu in `frontend/src/app/core/navigation/`
- [x] T140 [P] Add finance dashboard summary component in `frontend/src/app/features/finance/dashboard/`
- [x] T141 Add role-based access control for finance routes (FinanceAdmin, Accountant, Approver, Viewer)
- [x] T142 [P] Add error handling and loading states to all finance components
- [x] T143 [P] Add form validation to all finance forms (invoices, bills, vendors, accounts)
- [ ] T144 Code cleanup and refactoring
- [ ] T145 Run quickstart.md validation - verify all features work as documented
- [x] T146 Update GEMINI.md with final finance module structure

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-9)**: All depend on Foundational phase completion
  - Can then proceed in parallel (if staffed) or sequentially by priority
- **Polish (Phase 10)**: Depends on core user stories being complete

### User Story Dependencies

| Story                | Priority | Dependencies                                   | Can Run In Parallel With |
| -------------------- | -------- | ---------------------------------------------- | ------------------------ |
| US1 - Invoicing      | P1       | Foundation only                                | US2 (after T037)         |
| US2 - AR Management  | P1       | Foundation + Invoice entities                  | US1 (late stages)        |
| US3 - AP Management  | P2       | Foundation only                                | US1, US2                 |
| US4 - General Ledger | P2       | Foundation, needs US1/US3 for auto-integration | Partial                  |
| US5 - Reports        | P2       | US1, US2, US3, US4 (needs data)                | -                        |
| US6 - Approvals      | P3       | US1, US3 (needs invoices/vouchers)             | -                        |
| US7 - Multi-Company  | P3       | Foundation, all services                       | -                        |

### Within Each User Story

- Entities [P] can run in parallel
- Interfaces [P] can run in parallel
- Services depend on entities
- Controllers depend on services
- Frontend services depend on backend controllers
- Frontend components depend on frontend services

---

## Parallel Execution Examples

### Phase 2 (Foundational) - All [P] tasks can run in parallel:

```
Task: T009 Create Account entity
Task: T010 Create DocumentSequence entity
Task: T011 Create ApprovalLog entity
Task: T012 Create AccountingPeriod entity
```

### Phase 3 (US1) - Entity creation in parallel:

```
Task: T025 Create FinanceInvoice entity
Task: T026 Create FinanceInvoiceLineItem entity
Task: T027 Create Receipt entity
Task: T028 Create ReceiptAllocation entity
```

### Phase 5 (US3) - All AP entities in parallel:

```
Task: T057 Create Vendor entity
Task: T058 Create Bill entity
Task: T059 Create BillLineItem entity
Task: T060 Create PaymentVoucher entity
Task: T061 Create PaymentVoucherAllocation entity
```

---

## Implementation Strategy

### MVP First (User Story 1 + 2 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1 (Invoicing)
4. Complete Phase 4: User Story 2 (AR Management)
5. **STOP and VALIDATE**: Test invoice creation, payment recording, AR aging
6. Deploy/demo if ready - THIS IS MVP!

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. Add US1 (Invoicing) → Test independently → **MVP Invoicing**
3. Add US2 (AR) → Test independently → **MVP AR**
4. Add US3 (AP) → Test independently → **Full AR/AP**
5. Add US4 (GL) → Test independently → **With GL**
6. Add US5 (Reports) → Test independently → **With Reports**
7. Add US6 (Approvals) → Test independently → **With Workflow**
8. Add US7 (Multi-Company) → Test independently → **Full Feature**

### Parallel Team Strategy

With multiple developers after Foundational is complete:

- **Developer A**: User Stories 1 + 2 (AR flow)
- **Developer B**: User Stories 3 (AP flow)
- **Developer C**: User Story 4 (GL) - starts after entities from A/B

---

## Summary

| Category                 | Count |
| ------------------------ | ----- |
| **Total Tasks**          | 146   |
| **Phase 1 (Setup)**      | 8     |
| **Phase 2 (Foundation)** | 16    |
| **US1 (Invoicing)**      | 22    |
| **US2 (AR)**             | 10    |
| **US3 (AP)**             | 30    |
| **US4 (GL)**             | 26    |
| **US5 (Reports)**        | 6     |
| **US6 (Approvals)**      | 11    |
| **US7 (Multi-Company)**  | 9     |
| **Phase 10 (Polish)**    | 8     |

### Parallel Opportunities

- 40+ tasks marked [P] can run in parallel with other [P] tasks in same phase
- All user stories can run in parallel after Foundation (Phase 2) completes

### MVP Scope

**Minimum Viable Product**: Phases 1-4 (Setup + Foundation + US1 + US2)
- ~56 tasks to functional invoice/AR system
- Estimated: 2-3 sprints for single developer

---

## Notes

- [P] tasks = different files, no dependencies within phase
- [USx] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
