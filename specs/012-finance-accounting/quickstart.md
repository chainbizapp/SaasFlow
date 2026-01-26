# Quickstart: Finance & Accounting Module

**Feature**: 012-finance-accounting  
**Date**: 2026-01-23

---

## Prerequisites

- LeaveFlow development environment set up (see main README)
- .NET 10 SDK installed
- Node.js 20+ with npm
- PostgreSQL running
- Sales module (011) already implemented (for Customer entity)

---

## 1. Backend Setup

### 1.1 Create Entity Files

Create the following files in `backend/src/LeaveFlow.Core/Entities/Finance/`:

```bash
mkdir -p backend/src/LeaveFlow.Core/Entities/Finance
mkdir -p backend/src/LeaveFlow.Core/Interfaces/Finance
mkdir -p backend/src/LeaveFlow.Infrastructure/Services/Finance
mkdir -p backend/src/LeaveFlow.Api/Controllers/Finance
```

### 1.2 Add Enums

Create `backend/src/LeaveFlow.Core/Enums/FinanceEnums.cs`:

```csharp
namespace LeaveFlow.Core.Enums;

public enum AccountType
{
    Asset = 1,
    Liability = 2,
    Equity = 3,
    Revenue = 4,
    Expense = 5
}

public enum WhtType
{
    None = 0,
    Service3 = 3,
    Rent5 = 5
}

public enum VatMode
{
    Exclusive = 1,
    Inclusive = 2
}

public enum TaxInvoiceType
{
    Full = 1,
    Abbreviated = 2
}

public enum DocumentStatus
{
    Draft = 1,
    PendingApproval = 2,
    Approved = 3,
    Rejected = 4,
    Issued = 5,
    PartiallyPaid = 6,
    Paid = 7,
    Overdue = 8,
    Cancelled = 9
}

public enum PaymentMethod
{
    Cash = 1,
    BankTransfer = 2,
    Cheque = 3,
    CreditCard = 4
}

public enum JournalSourceType
{
    Manual = 0,
    Invoice = 1,
    Receipt = 2,
    Bill = 3,
    PaymentVoucher = 4
}

public enum ApprovalAction
{
    Submitted = 1,
    Approved = 2,
    Rejected = 3,
    Cancelled = 4
}

public enum FinanceDocumentType
{
    Invoice = 1,
    Receipt = 2,
    Bill = 3,
    PaymentVoucher = 4,
    JournalEntry = 5
}
```

### 1.3 Database Migration

After creating entities, generate migration:

```bash
cd backend/src/LeaveFlow.Api
dotnet ef migrations add AddFinanceModule --project ../LeaveFlow.Infrastructure
dotnet ef database update
```

### 1.4 Seed Default Chart of Accounts

Create a seeder in `LeaveFlow.Infrastructure/Data/Seeders/ChartOfAccountsSeeder.cs`:

```csharp
public static class ChartOfAccountsSeeder
{
    public static List<Account> GetDefaultAccounts(int companyId) => new()
    {
        new() { CompanyId = companyId, Code = "1000", Name = "Cash", NameTh = "เงินสด", AccountType = AccountType.Asset, IsSystemAccount = true },
        new() { CompanyId = companyId, Code = "1100", Name = "Bank", NameTh = "เงินฝากธนาคาร", AccountType = AccountType.Asset, IsSystemAccount = true },
        new() { CompanyId = companyId, Code = "1200", Name = "Accounts Receivable", NameTh = "ลูกหนี้การค้า", AccountType = AccountType.Asset, IsSystemAccount = true },
        new() { CompanyId = companyId, Code = "1300", Name = "VAT Input", NameTh = "ภาษีซื้อ", AccountType = AccountType.Asset, IsSystemAccount = true },
        new() { CompanyId = companyId, Code = "2000", Name = "Accounts Payable", NameTh = "เจ้าหนี้การค้า", AccountType = AccountType.Liability, IsSystemAccount = true },
        new() { CompanyId = companyId, Code = "2100", Name = "VAT Output", NameTh = "ภาษีขาย", AccountType = AccountType.Liability, IsSystemAccount = true },
        new() { CompanyId = companyId, Code = "2200", Name = "WHT Payable", NameTh = "ภาษีหัก ณ ที่จ่ายค้างจ่าย", AccountType = AccountType.Liability, IsSystemAccount = true },
        new() { CompanyId = companyId, Code = "3000", Name = "Retained Earnings", NameTh = "กำไรสะสม", AccountType = AccountType.Equity, IsSystemAccount = true },
        new() { CompanyId = companyId, Code = "4000", Name = "Sales Revenue", NameTh = "รายได้จากการขาย", AccountType = AccountType.Revenue, IsSystemAccount = true },
        new() { CompanyId = companyId, Code = "4100", Name = "Service Revenue", NameTh = "รายได้จากการบริการ", AccountType = AccountType.Revenue, IsSystemAccount = true },
        new() { CompanyId = companyId, Code = "5000", Name = "Cost of Goods Sold", NameTh = "ต้นทุนขาย", AccountType = AccountType.Expense, IsSystemAccount = true },
        new() { CompanyId = companyId, Code = "5100", Name = "Operating Expenses", NameTh = "ค่าใช้จ่ายในการดำเนินงาน", AccountType = AccountType.Expense, IsSystemAccount = true },
    };
}
```

---

## 2. Frontend Setup

### 2.1 Create Module Structure

```bash
cd frontend
mkdir -p src/app/features/finance/{vendors,accounts,invoices,bills,payments,payment-vouchers,journal-entries,reports,approvals,shared}
mkdir -p src/app/features/finance/shared/{services,components}
```

### 2.2 Create Feature Routes

Create `frontend/src/app/features/finance/finance.routes.ts`:

```typescript
import { Routes } from '@angular/router';

export const financeRoutes: Routes = [
  {
    path: '',
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { 
        path: 'vendors', 
        loadComponent: () => import('./vendors/vendor-list/vendor-list.component').then(m => m.VendorListComponent)
      },
      { 
        path: 'accounts', 
        loadComponent: () => import('./accounts/chart-of-accounts/chart-of-accounts.component').then(m => m.ChartOfAccountsComponent)
      },
      { 
        path: 'invoices', 
        loadComponent: () => import('./invoices/invoice-list/invoice-list.component').then(m => m.InvoiceListComponent)
      },
      { 
        path: 'invoices/new', 
        loadComponent: () => import('./invoices/invoice-form/invoice-form.component').then(m => m.InvoiceFormComponent)
      },
      { 
        path: 'invoices/:id', 
        loadComponent: () => import('./invoices/invoice-detail/invoice-detail.component').then(m => m.InvoiceDetailComponent)
      },
      { 
        path: 'bills', 
        loadComponent: () => import('./bills/bill-list/bill-list.component').then(m => m.BillListComponent)
      },
      { 
        path: 'payments', 
        loadComponent: () => import('./payments/payment-list/payment-list.component').then(m => m.PaymentListComponent)
      },
      { 
        path: 'payment-vouchers', 
        loadComponent: () => import('./payment-vouchers/voucher-list/voucher-list.component').then(m => m.VoucherListComponent)
      },
      { 
        path: 'journal-entries', 
        loadComponent: () => import('./journal-entries/entry-list/entry-list.component').then(m => m.EntryListComponent)
      },
      { 
        path: 'reports', 
        children: [
          { path: 'sales', loadComponent: () => import('./reports/sales-report/sales-report.component').then(m => m.SalesReportComponent) },
          { path: 'ar-aging', loadComponent: () => import('./reports/ar-aging-report/ar-aging-report.component').then(m => m.ArAgingReportComponent) },
          { path: 'ap-aging', loadComponent: () => import('./reports/ap-aging-report/ap-aging-report.component').then(m => m.ApAgingReportComponent) },
          { path: 'trial-balance', loadComponent: () => import('./reports/trial-balance/trial-balance.component').then(m => m.TrialBalanceComponent) },
        ]
      },
      { 
        path: 'approvals', 
        loadComponent: () => import('./approvals/pending-list/pending-list.component').then(m => m.PendingListComponent)
      },
    ]
  }
];
```

### 2.3 Register Routes in App

Add to `frontend/src/app/app.routes.ts`:

```typescript
{
  path: 'finance',
  loadChildren: () => import('./features/finance/finance.routes').then(m => m.financeRoutes),
  canActivate: [authGuard]
},
```

---

## 3. Key Services to Implement

### Backend Services (Priority Order)

1. **TaxCalculationService** - VAT/WHT calculation logic
2. **DocumentSequenceService** - Document number generation
3. **AccountService** - Chart of Accounts CRUD
4. **VendorService** - Vendor CRUD
5. **CustomerFinanceInfoService** - Extend Sales Customer
6. **FinanceInvoiceService** - Invoice lifecycle
7. **BillService** - Bill lifecycle
8. **JournalEntryService** - GL entries (manual + auto)
9. **ReceiptService** - Customer payment recording
10. **PaymentVoucherService** - Vendor payment processing
11. **ApprovalService** - Approval workflow
12. **FinanceReportService** - Report generation

### Frontend Services

1. **VendorService** - Vendor API calls
2. **AccountService** - Chart of Accounts API
3. **FinanceInvoiceService** - Invoice API
4. **BillService** - Bill API
5. **PaymentService** - Receipt API
6. **JournalEntryService** - Journal Entry API
7. **FinanceReportService** - Report API
8. **ApprovalService** - Approval API

---

## 4. Test Data Setup

### Create Test Vendor

```bash
curl -X POST http://localhost:5000/api/finance/vendors \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -d '{
    "companyName": "Test Vendor Co., Ltd.",
    "taxId": "0123456789012",
    "address": "123 Test Road, Bangkok",
    "defaultWhtType": "Service3",
    "paymentTermsDays": 30
  }'
```

### Create Test Invoice

```bash
curl -X POST http://localhost:5000/api/finance/invoices \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -d '{
    "customerId": 1,
    "invoiceDate": "2026-01-23",
    "dueDate": "2026-02-22",
    "vatMode": "Exclusive",
    "lineItems": [
      {
        "description": "Consulting Services",
        "quantity": 10,
        "unit": "hours",
        "unitPrice": 1000,
        "isVatable": true,
        "whtType": "Service3"
      }
    ]
  }'
```

---

## 5. Development Commands

```bash
# Backend
cd backend/src/LeaveFlow.Api
dotnet build
dotnet run

# Frontend
cd frontend
npm install
npm run dev

# Run all tests
cd backend
dotnet test

cd frontend
npm test
```

---

## 6. Verification Checklist

- [x] Migrations applied successfully
- [x] Default chart of accounts seeded
- [x] Vendor CRUD working
- [x] Invoice creation with VAT calculation
- [x] WHT calculation correct (3%/5%)
- [x] Document numbering (PREFIX-YYYY-NNNN)
- [x] Journal entries auto-generated
- [x] Approval workflow functioning
- [x] Tax Invoice PDF generation (TH/EN)
- [x] Reports generating correctly

---

## 7. API Documentation

After running the backend, access Swagger UI at:
```
http://localhost:5000/swagger
```

Finance endpoints are grouped under `/api/finance/*`
