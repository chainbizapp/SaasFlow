# Implementation Plan: Finance & Accounting Department

**Branch**: `012-finance-accounting` | **Date**: 2026-01-23 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/012-finance-accounting/spec.md`

---

## Summary

This implementation plan covers the MVP Finance & Accounting module for LeaveFlow SaaS, providing:
- **Invoicing**: Quotation → Invoice → Receipt workflow with Thai tax compliance (VAT 7%, WHT 3%/5%)
- **AR**: Extends existing Sales Customer with finance fields, payment tracking, aging reports
- **AP**: Vendor master, bill entry, payment vouchers with WHT tracking
- **GL**: Chart of accounts, manual/auto journal entries, trial balance, period close
- **Reports**: Sales by period, AR aging, AP aging, trial balance (Excel/PDF export)
- **Approval**: 1-level approval for invoices and payment vouchers with audit trail
- **Multi-Company**: Company switcher, isolated financial data per company

The module integrates with the existing Sales module (shared Customer entity) and uses the existing LeaveFlow authentication and tenant infrastructure.

---

## Technical Context

**Language/Version**: .NET 10 (C#) + Angular 18  
**Primary Dependencies**: Entity Framework Core, Npgsql, QuestPDF (PDF generation), ClosedXML (Excel export)  
**Storage**: PostgreSQL  
**Testing**: xUnit (Backend), Jasmine/Karma (Frontend)  
**Target Platform**: Web SaaS (Multi-tenant)  
**Project Type**: Web application (frontend + backend)  
**Performance Goals**: Reports generate < 5 seconds for 10,000 transactions  
**Constraints**: Thai tax compliance (VAT 7%, WHT 3%/5%), bilingual documents (TH/EN)  
**Scale/Scope**: 3+ companies per tenant, 10,000+ transactions

---

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle                       | Status | Notes                                                                          |
| ------------------------------- | ------ | ------------------------------------------------------------------------------ |
| **I. User-Centric Design**      | ✅ PASS | Modern finance UI with forms, data tables, real-time calculations, PDF preview |
| **II. Modern Technology Stack** | ✅ PASS | Angular frontend, .NET 10 backend, PostgreSQL - matches constitution           |
| **III. Clean Architecture**     | ✅ PASS | Feature module structure, Core/Infrastructure separation, service layer        |
| **IV. Automation & Quality**    | ✅ PASS | Unit tests for calculations (VAT, WHT, aging), integration tests for workflows |
| **V. Security & Privacy**       | ✅ PASS | Role-based access (5 roles), company isolation, audit trail, input validation  |

**Gate Result**: ✅ PASS - Proceed to Phase 0

---

## Project Structure

### Documentation (this feature)

```text
specs/012-finance-accounting/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (OpenAPI specs)
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── LeaveFlow.Api/
│   │   └── Controllers/
│   │       └── Finance/
│   │           ├── VendorsController.cs
│   │           ├── AccountsController.cs
│   │           ├── FinanceInvoicesController.cs
│   │           ├── BillsController.cs
│   │           ├── PaymentVouchersController.cs
│   │           ├── JournalEntriesController.cs
│   │           ├── FinanceReportsController.cs
│   │           └── FinanceApprovalsController.cs
│   │
│   ├── LeaveFlow.Core/
│   │   ├── Entities/
│   │   │   └── Finance/
│   │   │       ├── Vendor.cs
│   │   │       ├── Account.cs
│   │   │       ├── FinanceInvoice.cs
│   │   │       ├── FinanceInvoiceLineItem.cs
│   │   │       ├── Receipt.cs
│   │   │       ├── Bill.cs
│   │   │       ├── BillLineItem.cs
│   │   │       ├── PaymentVoucher.cs
│   │   │       ├── JournalEntry.cs
│   │   │       ├── JournalEntryLine.cs
│   │   │       ├── AccountingPeriod.cs
│   │   │       ├── DocumentSequence.cs
│   │   │       ├── CustomerFinanceInfo.cs (extends Sales.Customer)
│   │   │       └── ApprovalLog.cs
│   │   ├── Interfaces/
│   │   │   └── Finance/
│   │   │       ├── IVendorService.cs
│   │   │       ├── IAccountService.cs
│   │   │       ├── IFinanceInvoiceService.cs
│   │   │       ├── IBillService.cs
│   │   │       ├── IPaymentVoucherService.cs
│   │   │       ├── IJournalEntryService.cs
│   │   │       ├── IFinanceReportService.cs
│   │   │       └── IApprovalService.cs
│   │   └── Enums/
│   │       └── FinanceEnums.cs
│   │
│   └── LeaveFlow.Infrastructure/
│       ├── Data/
│       │   └── Migrations/
│       │       └── [Finance migrations]
│       └── Services/
│           └── Finance/
│               ├── VendorService.cs
│               ├── AccountService.cs
│               ├── FinanceInvoiceService.cs
│               ├── BillService.cs
│               ├── PaymentVoucherService.cs
│               ├── JournalEntryService.cs
│               ├── FinanceReportService.cs
│               ├── ApprovalService.cs
│               ├── TaxCalculationService.cs
│               └── FinancePdfService.cs

frontend/
└── src/app/
    └── features/
        └── finance/
            ├── finance.routes.ts
            ├── vendors/
            │   ├── vendor-list/
            │   ├── vendor-form/
            │   └── vendor-detail/
            ├── accounts/
            │   ├── chart-of-accounts/
            │   └── account-form/
            ├── invoices/
            │   ├── invoice-list/
            │   ├── invoice-form/
            │   ├── invoice-detail/
            │   └── invoice-pdf-preview/
            ├── bills/
            │   ├── bill-list/
            │   ├── bill-form/
            │   └── bill-detail/
            ├── payments/
            │   ├── payment-list/
            │   ├── payment-form/
            │   └── receipt-detail/
            ├── payment-vouchers/
            │   ├── voucher-list/
            │   ├── voucher-form/
            │   └── voucher-detail/
            ├── journal-entries/
            │   ├── entry-list/
            │   ├── entry-form/
            │   └── entry-detail/
            ├── reports/
            │   ├── sales-report/
            │   ├── ar-aging-report/
            │   ├── ap-aging-report/
            │   └── trial-balance/
            ├── approvals/
            │   ├── pending-list/
            │   └── approval-detail/
            └── shared/
                ├── services/
                │   ├── vendor.service.ts
                │   ├── account.service.ts
                │   ├── finance-invoice.service.ts
                │   ├── bill.service.ts
                │   ├── payment.service.ts
                │   ├── journal-entry.service.ts
                │   ├── finance-report.service.ts
                │   └── approval.service.ts
                └── components/
                    ├── line-item-editor/
                    ├── tax-calculator/
                    ├── document-status-badge/
                    └── approval-actions/
```

**Structure Decision**: Web application with Angular frontend and .NET 10 backend following existing LeaveFlow architecture. Finance module placed under `features/finance` (frontend) and `Controllers/Finance`, `Entities/Finance`, `Services/Finance` (backend) to maintain separation from existing modules.

---

## Complexity Tracking

> No constitution violations requiring justification.

---

## Module Dependencies

```text
┌─────────────────────────────────────────────────────────────┐
│                     LeaveFlow Platform                       │
├─────────────────────────────────────────────────────────────┤
│  Identity Module          │  Sales Module (011)              │
│  ├── Authentication       │  ├── Customer (SHARED)           │
│  ├── Authorization        │  ├── Quotation (ref only)        │
│  └── User/Company         │  └── Project                     │
├───────────────────────────┼──────────────────────────────────┤
│                    Finance Module (012)                      │
│  ├── Vendor Master                                           │
│  ├── CustomerFinanceInfo (extends Sales.Customer)            │
│  ├── Chart of Accounts                                       │
│  ├── Invoicing (Invoice, Receipt)                            │
│  ├── AP (Bill, PaymentVoucher)                               │
│  ├── GL (JournalEntry, AccountingPeriod)                     │
│  ├── Reports                                                 │
│  └── Approval Workflow                                       │
└─────────────────────────────────────────────────────────────┘
```

---

## Key Implementation Notes

### 1. Customer Integration with Sales Module

The `Sales.Customer` entity already exists. Finance extends it using a separate `CustomerFinanceInfo` entity with a 1:1 relationship:

```csharp
// CustomerFinanceInfo.cs - Extension for Sales.Customer
public class CustomerFinanceInfo
{
    public int Id { get; set; }
    public int CustomerId { get; set; }  // FK to Sales.Customer
    
    // Finance-specific fields
    public int PaymentTermsDays { get; set; } = 30;
    public decimal CreditLimit { get; set; }
    public int? DefaultRevenueAccountId { get; set; }
    
    // Navigation
    public Customer Customer { get; set; } = null!;
    public Account? DefaultRevenueAccount { get; set; }
}
```

### 2. Document Numbering

Format: `PREFIX-YYYY-NNNN` (e.g., `INV-2026-0001`)
- Separate sequence per document type per company per year
- Reset annually
- `DocumentSequence` entity tracks current numbers

### 3. VAT Calculation Modes

```csharp
public enum VatMode
{
    Exclusive,  // VAT added on top: Total = Subtotal + (Subtotal * 0.07)
    Inclusive   // VAT included: VAT = Total - (Total / 1.07)
}
```

### 4. Journal Entry Auto-Generation

| Transaction               | Debit              | Credit              |
| ------------------------- | ------------------ | ------------------- |
| Invoice Approved          | AR (Customer)      | Revenue, VAT Output |
| Customer Payment Received | Cash/Bank          | AR (Customer)       |
| Bill Recorded             | Expense, VAT Input | AP (Vendor)         |
| Payment Voucher Paid      | AP (Vendor), WHT   | Cash/Bank           |

### 5. Approval Workflow

```text
Draft → [Submit] → Pending Approval → [Approve] → Approved → [Issue] → Issued
                                    ↘ [Reject] → Rejected → [Revise] → Draft
```

---

## Next Steps

1. **Phase 0**: Generate `research.md` with technology decisions
2. **Phase 1**: Generate `data-model.md`, `contracts/`, `quickstart.md`
3. **Phase 2**: Run `/speckit.tasks` to generate implementation tasks
