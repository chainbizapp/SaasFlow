# Data Model: Finance & Accounting Module

**Feature**: 012-finance-accounting  
**Date**: 2026-01-23  
**Database**: PostgreSQL

---

## Entity Relationship Diagram (Conceptual)

```text
┌──────────────────────────────────────────────────────────────────────────────────┐
│                                   Finance Module                                  │
├──────────────────────────────────────────────────────────────────────────────────┤
│                                                                                   │
│  ┌─────────────┐         ┌──────────────────┐         ┌─────────────┐            │
│  │   Company   │◄────────┤     Account      │         │   Vendor    │            │
│  │  (existing) │         │  (Chart of Accts)│         │             │            │
│  └──────┬──────┘         └────────┬─────────┘         └──────┬──────┘            │
│         │                         │                          │                    │
│         │                         │ (default accounts)       │                    │
│         ▼                         ▼                          ▼                    │
│  ┌──────────────┐         ┌──────────────┐           ┌──────────────┐            │
│  │   Customer   │◄────────┤CustomerFinance│           │     Bill     │            │
│  │   (Sales)    │         │    Info      │           │              │            │
│  └──────┬───────┘         └──────────────┘           └──────┬───────┘            │
│         │                                                    │                    │
│         ▼                                                    ▼                    │
│  ┌──────────────┐         ┌──────────────┐           ┌──────────────┐            │
│  │   Invoice    │────────►│  JournalEntry │◄──────────│PaymentVoucher│            │
│  │              │         │   (auto/man) │           │              │            │
│  └──────┬───────┘         └──────────────┘           └──────────────┘            │
│         │                                                                         │
│         ▼                                                                         │
│  ┌──────────────┐                                                                │
│  │   Receipt    │                                                                │
│  │  (Payment)   │                                                                │
│  └──────────────┘                                                                │
│                                                                                   │
└──────────────────────────────────────────────────────────────────────────────────┘
```

---

## Entities

### 1. Account (Chart of Accounts)

| Field           | Type        | Nullable | Description                                |
| --------------- | ----------- | -------- | ------------------------------------------ |
| Id              | int         | No       | Primary key                                |
| CompanyId       | int         | No       | FK to Company                              |
| Code            | string(20)  | No       | Account code (e.g., "1100", "4100")        |
| Name            | string(200) | No       | Account name                               |
| NameTh          | string(200) | Yes      | Thai name                                  |
| AccountType     | enum        | No       | Asset, Liability, Equity, Revenue, Expense |
| ParentId        | int         | Yes      | FK to parent Account (for hierarchy)       |
| IsActive        | bool        | No       | Soft deactivation                          |
| IsSystemAccount | bool        | No       | Protected from deletion                    |
| CreatedAt       | datetime    | No       | Audit                                      |
| UpdatedAt       | datetime    | Yes      | Audit                                      |

**Indexes**: (CompanyId, Code) UNIQUE, (CompanyId, AccountType)

**Validation Rules**:
- Code must be unique within company
- Cannot delete if used in transactions
- Parent must be same AccountType

---

### 2. CustomerFinanceInfo (Extends Sales.Customer)

| Field                   | Type          | Nullable | Description                   |
| ----------------------- | ------------- | -------- | ----------------------------- |
| Id                      | int           | No       | Primary key                   |
| CustomerId              | int           | No       | FK to Sales.Customer (UNIQUE) |
| PaymentTermsDays        | int           | No       | Default 30                    |
| CreditLimit             | decimal(18,2) | Yes      | Optional credit limit         |
| DefaultRevenueAccountId | int           | Yes      | FK to Account                 |
| CreatedAt               | datetime      | No       | Audit                         |
| UpdatedAt               | datetime      | Yes      | Audit                         |

**Indexes**: (CustomerId) UNIQUE

---

### 3. Vendor

| Field                   | Type        | Nullable | Description                |
| ----------------------- | ----------- | -------- | -------------------------- |
| Id                      | int         | No       | Primary key                |
| CompanyId               | int         | No       | FK to Company              |
| VendorCode              | string(20)  | Yes      | Optional vendor code       |
| CompanyName             | string(200) | No       | Vendor company name        |
| TaxId                   | string(20)  | Yes      | Tax identification number  |
| BranchNumber            | string(10)  | Yes      | Branch number (00000 = HQ) |
| Address                 | string(500) | No       | Full address               |
| ContactName             | string(100) | Yes      | Contact person             |
| ContactPhone            | string(20)  | Yes      | Phone                      |
| ContactEmail            | string(255) | Yes      | Email                      |
| BankName                | string(100) | Yes      | Bank name for payments     |
| BankAccountNumber       | string(50)  | Yes      | Account number             |
| BankAccountName         | string(100) | Yes      | Account holder name        |
| DefaultWhtType          | enum        | No       | None, Service3, Rent5      |
| PaymentTermsDays        | int         | No       | Default 30                 |
| DefaultExpenseAccountId | int         | Yes      | FK to Account              |
| IsActive                | bool        | No       | Soft deactivation          |
| IsDeleted               | bool        | No       | Soft delete                |
| DeletedAt               | datetime    | Yes      | Soft delete                |
| CreatedById             | int         | No       | FK to User                 |
| CreatedAt               | datetime    | No       | Audit                      |
| UpdatedById             | int         | Yes      | FK to User                 |
| UpdatedAt               | datetime    | Yes      | Audit                      |

**Indexes**: (CompanyId, VendorCode) UNIQUE WHERE VendorCode IS NOT NULL, (CompanyId, TaxId)

---

### 4. DocumentSequence

| Field        | Type       | Nullable | Description                                          |
| ------------ | ---------- | -------- | ---------------------------------------------------- |
| Id           | int        | No       | Primary key                                          |
| CompanyId    | int        | No       | FK to Company                                        |
| DocumentType | enum       | No       | Invoice, Receipt, Bill, PaymentVoucher, JournalEntry |
| Year         | int        | No       | Calendar year                                        |
| Prefix       | string(10) | No       | e.g., "INV", "RCP"                                   |
| LastNumber   | int        | No       | Last used sequence number                            |
| RowVersion   | byte[]     | No       | For optimistic concurrency                           |

**Indexes**: (CompanyId, DocumentType, Year) UNIQUE

---

### 5. FinanceInvoice

| Field              | Type          | Nullable | Description                                                                       |
| ------------------ | ------------- | -------- | --------------------------------------------------------------------------------- |
| Id                 | int           | No       | Primary key                                                                       |
| CompanyId          | int           | No       | FK to Company                                                                     |
| InvoiceNumber      | string(20)    | No       | e.g., "INV2026-0001"                                                              |
| CustomerId         | int           | No       | FK to Sales.Customer                                                              |
| SalesQuotationId   | int           | Yes      | FK to Sales.Quotation (optional origin)                                           |
| InvoiceDate        | date          | No       | Document date                                                                     |
| DueDate            | date          | No       | Payment due date                                                                  |
| VatMode            | enum          | No       | Inclusive, Exclusive                                                              |
| TaxInvoiceType     | enum          | No       | Full, Abbreviated                                                                 |
| Currency           | string(3)     | No       | Default "THB"                                                                     |
| Subtotal           | decimal(18,2) | No       | Sum of line items before tax                                                      |
| VatAmount          | decimal(18,2) | No       | Calculated VAT                                                                    |
| WhtAmount          | decimal(18,2) | No       | Total WHT deduction                                                               |
| GrandTotal         | decimal(18,2) | No       | Final amount due                                                                  |
| AmountPaid         | decimal(18,2) | No       | Total payments received                                                           |
| BalanceDue         | decimal(18,2) | No       | GrandTotal - AmountPaid                                                           |
| Status             | enum          | No       | Draft, PendingApproval, Approved, Issued, PartiallyPaid, Paid, Overdue, Cancelled |
| Notes              | string(2000)  | Yes      | Invoice notes                                                                     |
| TermsAndConditions | string(2000)  | Yes      | Payment terms                                                                     |
| JournalEntryId     | int           | Yes      | FK to generated JournalEntry                                                      |
| IsDeleted          | bool          | No       | Soft delete                                                                       |
| DeletedAt          | datetime      | Yes      | Soft delete                                                                       |
| CreatedById        | int           | No       | FK to User                                                                        |
| CreatedAt          | datetime      | No       | Audit                                                                             |
| UpdatedById        | int           | Yes      | FK to User                                                                        |
| UpdatedAt          | datetime      | Yes      | Audit                                                                             |

**Indexes**: (CompanyId, InvoiceNumber) UNIQUE, (CompanyId, CustomerId), (CompanyId, Status), (CompanyId, DueDate)

---

### 6. FinanceInvoiceLineItem

| Field            | Type          | Nullable | Description                      |
| ---------------- | ------------- | -------- | -------------------------------- |
| Id               | int           | No       | Primary key                      |
| InvoiceId        | int           | No       | FK to FinanceInvoice             |
| SortOrder        | int           | No       | Display order                    |
| Description      | string(500)   | No       | Item description                 |
| Quantity         | decimal(18,4) | No       | Quantity                         |
| Unit             | string(50)    | Yes      | Unit of measure                  |
| UnitPrice        | decimal(18,4) | No       | Price per unit                   |
| Amount           | decimal(18,2) | No       | Quantity × UnitPrice             |
| IsVatable        | bool          | No       | Subject to VAT                   |
| WhtType          | enum          | Yes      | None, Service3, Rent5 (override) |
| WhtAmount        | decimal(18,2) | No       | Calculated WHT                   |
| RevenueAccountId | int           | Yes      | FK to Account (override)         |

**Indexes**: (InvoiceId, SortOrder)

---

### 7. Receipt (Customer Payment)

| Field           | Type          | Nullable | Description                            |
| --------------- | ------------- | -------- | -------------------------------------- |
| Id              | int           | No       | Primary key                            |
| CompanyId       | int           | No       | FK to Company                          |
| ReceiptNumber   | string(20)    | No       | e.g., "RCP-2026-0001"                  |
| CustomerId      | int           | No       | FK to Sales.Customer                   |
| ReceiptDate     | date          | No       | Payment date                           |
| PaymentMethod   | enum          | No       | Cash, BankTransfer, Cheque, CreditCard |
| ReferenceNumber | string(100)   | Yes      | Cheque/transfer ref                    |
| TotalAmount     | decimal(18,2) | No       | Amount received                        |
| Notes           | string(2000)  | Yes      | Payment notes                          |
| JournalEntryId  | int           | Yes      | FK to generated JournalEntry           |
| BankAccountId   | int           | Yes      | FK to Account (receiving bank)         |
| IsDeleted       | bool          | No       | Soft delete                            |
| DeletedAt       | datetime      | Yes      | Soft delete                            |
| CreatedById     | int           | No       | FK to User                             |
| CreatedAt       | datetime      | No       | Audit                                  |
| UpdatedById     | int           | Yes      | FK to User                             |
| UpdatedAt       | datetime      | Yes      | Audit                                  |

**Indexes**: (CompanyId, ReceiptNumber) UNIQUE, (CompanyId, CustomerId)

---

### 8. ReceiptAllocation (Payment → Invoice mapping)

| Field           | Type          | Nullable | Description                    |
| --------------- | ------------- | -------- | ------------------------------ |
| Id              | int           | No       | Primary key                    |
| ReceiptId       | int           | No       | FK to Receipt                  |
| InvoiceId       | int           | No       | FK to FinanceInvoice           |
| AmountAllocated | decimal(18,2) | No       | Amount applied to this invoice |

**Indexes**: (ReceiptId), (InvoiceId)

---

### 9. Bill (Vendor Invoice)

| Field               | Type          | Nullable | Description                                                               |
| ------------------- | ------------- | -------- | ------------------------------------------------------------------------- |
| Id                  | int           | No       | Primary key                                                               |
| CompanyId           | int           | No       | FK to Company                                                             |
| BillNumber          | string(20)    | No       | e.g., "BILL-2026-0001"                                                    |
| VendorId            | int           | No       | FK to Vendor                                                              |
| VendorInvoiceNumber | string(50)    | Yes      | Vendor's invoice reference                                                |
| BillDate            | date          | No       | Bill/invoice date                                                         |
| DueDate             | date          | No       | Payment due date                                                          |
| VatMode             | enum          | No       | Inclusive, Exclusive                                                      |
| Currency            | string(3)     | No       | Default "THB"                                                             |
| Subtotal            | decimal(18,2) | No       | Sum before tax                                                            |
| VatAmount           | decimal(18,2) | No       | Input VAT                                                                 |
| WhtAmount           | decimal(18,2) | No       | Total WHT to withhold                                                     |
| GrandTotal          | decimal(18,2) | No       | Amount owed                                                               |
| AmountPaid          | decimal(18,2) | No       | Total payments made                                                       |
| BalanceDue          | decimal(18,2) | No       | GrandTotal - AmountPaid                                                   |
| Status              | enum          | No       | Draft, PendingApproval, Approved, PartiallyPaid, Paid, Overdue, Cancelled |
| Notes               | string(2000)  | Yes      | Bill notes                                                                |
| JournalEntryId      | int           | Yes      | FK to generated JournalEntry                                              |
| IsDeleted           | bool          | No       | Soft delete                                                               |
| DeletedAt           | datetime      | Yes      | Soft delete                                                               |
| CreatedById         | int           | No       | FK to User                                                                |
| CreatedAt           | datetime      | No       | Audit                                                                     |
| UpdatedById         | int           | Yes      | FK to User                                                                |
| UpdatedAt           | datetime      | Yes      | Audit                                                                     |

**Indexes**: (CompanyId, BillNumber) UNIQUE, (CompanyId, VendorId), (CompanyId, Status)

---

### 10. BillLineItem

| Field            | Type          | Nullable | Description              |
| ---------------- | ------------- | -------- | ------------------------ |
| Id               | int           | No       | Primary key              |
| BillId           | int           | No       | FK to Bill               |
| SortOrder        | int           | No       | Display order            |
| Description      | string(500)   | No       | Item description         |
| Quantity         | decimal(18,4) | No       | Quantity                 |
| Unit             | string(50)    | Yes      | Unit of measure          |
| UnitPrice        | decimal(18,4) | No       | Price per unit           |
| Amount           | decimal(18,2) | No       | Quantity × UnitPrice     |
| IsVatable        | bool          | No       | Subject to VAT           |
| WhtType          | enum          | Yes      | Override vendor default  |
| WhtAmount        | decimal(18,2) | No       | Calculated WHT           |
| ExpenseAccountId | int           | Yes      | FK to Account (override) |

---

### 11. PaymentVoucher

| Field           | Type          | Nullable | Description                                       |
| --------------- | ------------- | -------- | ------------------------------------------------- |
| Id              | int           | No       | Primary key                                       |
| CompanyId       | int           | No       | FK to Company                                     |
| VoucherNumber   | string(20)    | No       | e.g., "PV-2026-0001"                              |
| VendorId        | int           | No       | FK to Vendor                                      |
| PaymentDate     | date          | No       | Payment date                                      |
| PaymentMethod   | enum          | No       | Cash, BankTransfer, Cheque                        |
| ReferenceNumber | string(100)   | Yes      | Cheque/transfer ref                               |
| GrossAmount     | decimal(18,2) | No       | Total bill amount                                 |
| WhtAmount       | decimal(18,2) | No       | WHT withheld                                      |
| NetAmount       | decimal(18,2) | No       | Gross - WHT (actual payment)                      |
| Status          | enum          | No       | Draft, PendingApproval, Approved, Paid, Cancelled |
| Notes           | string(2000)  | Yes      | Payment notes                                     |
| JournalEntryId  | int           | Yes      | FK to generated JournalEntry                      |
| BankAccountId   | int           | Yes      | FK to Account (paying bank)                       |
| IsDeleted       | bool          | No       | Soft delete                                       |
| DeletedAt       | datetime      | Yes      | Soft delete                                       |
| CreatedById     | int           | No       | FK to User                                        |
| CreatedAt       | datetime      | No       | Audit                                             |
| UpdatedById     | int           | Yes      | FK to User                                        |
| UpdatedAt       | datetime      | Yes      | Audit                                             |

**Indexes**: (CompanyId, VoucherNumber) UNIQUE, (CompanyId, VendorId), (CompanyId, Status)

---

### 12. PaymentVoucherAllocation

| Field            | Type          | Nullable | Description                 |
| ---------------- | ------------- | -------- | --------------------------- |
| Id               | int           | No       | Primary key                 |
| PaymentVoucherId | int           | No       | FK to PaymentVoucher        |
| BillId           | int           | No       | FK to Bill                  |
| AmountAllocated  | decimal(18,2) | No       | Amount applied to this bill |

---

### 13. JournalEntry

| Field           | Type          | Nullable | Description                                    |
| --------------- | ------------- | -------- | ---------------------------------------------- |
| Id              | int           | No       | Primary key                                    |
| CompanyId       | int           | No       | FK to Company                                  |
| EntryNumber     | string(20)    | No       | e.g., "JE-2026-0001"                           |
| EntryDate       | date          | No       | Transaction date                               |
| Description     | string(500)   | No       | Entry description                              |
| SourceType      | enum          | Yes      | Invoice, Receipt, Bill, PaymentVoucher, Manual |
| SourceId        | int           | Yes      | FK to source document                          |
| PeriodYear      | int           | No       | Accounting period year                         |
| PeriodMonth     | int           | No       | Accounting period month                        |
| TotalDebit      | decimal(18,2) | No       | Sum of debits (must equal credits)             |
| TotalCredit     | decimal(18,2) | No       | Sum of credits                                 |
| IsPosted        | bool          | No       | Posted to ledger                               |
| PostedAt        | datetime      | Yes      | When posted                                    |
| IsReversed      | bool          | No       | If this is a reversing entry                   |
| ReversedEntryId | int           | Yes      | FK to original entry if reversal               |
| IsDeleted       | bool          | No       | Soft delete                                    |
| DeletedAt       | datetime      | Yes      | Soft delete                                    |
| CreatedById     | int           | No       | FK to User                                     |
| CreatedAt       | datetime      | No       | Audit                                          |
| UpdatedById     | int           | Yes      | FK to User                                     |
| UpdatedAt       | datetime      | Yes      | Audit                                          |

**Indexes**: (CompanyId, EntryNumber) UNIQUE, (CompanyId, PeriodYear, PeriodMonth), (CompanyId, SourceType, SourceId)

**Validation**: TotalDebit MUST equal TotalCredit

---

### 14. JournalEntryLine

| Field          | Type          | Nullable | Description                      |
| -------------- | ------------- | -------- | -------------------------------- |
| Id             | int           | No       | Primary key                      |
| JournalEntryId | int           | No       | FK to JournalEntry               |
| AccountId      | int           | No       | FK to Account                    |
| Description    | string(200)   | Yes      | Line description                 |
| DebitAmount    | decimal(18,2) | No       | Debit (0 if credit)              |
| CreditAmount   | decimal(18,2) | No       | Credit (0 if debit)              |
| CustomerId     | int           | Yes      | FK to Customer (for AR tracking) |
| VendorId       | int           | Yes      | FK to Vendor (for AP tracking)   |

**Indexes**: (JournalEntryId), (AccountId)

---

### 15. AccountingPeriod

| Field        | Type     | Nullable | Description             |
| ------------ | -------- | -------- | ----------------------- |
| Id           | int      | No       | Primary key             |
| CompanyId    | int      | No       | FK to Company           |
| Year         | int      | No       | Calendar year           |
| Month        | int      | No       | 1-12                    |
| IsClosed     | bool     | No       | Period closed           |
| ClosedAt     | datetime | Yes      | When closed             |
| ClosedById   | int      | Yes      | FK to User who closed   |
| ReopenedAt   | datetime | Yes      | When reopened (if any)  |
| ReopenedById | int      | Yes      | FK to User who reopened |

**Indexes**: (CompanyId, Year, Month) UNIQUE

---

### 16. ApprovalLog

| Field        | Type         | Nullable | Description                              |
| ------------ | ------------ | -------- | ---------------------------------------- |
| Id           | int          | No       | Primary key                              |
| CompanyId    | int          | No       | FK to Company                            |
| DocumentType | enum         | No       | Invoice, PaymentVoucher                  |
| DocumentId   | int          | No       | FK to document                           |
| Action       | enum         | No       | Submitted, Approved, Rejected, Cancelled |
| FromStatus   | enum         | No       | Previous status                          |
| ToStatus     | enum         | No       | New status                               |
| UserId       | int          | No       | FK to User who took action               |
| Comments     | string(1000) | Yes      | Rejection reason or notes                |
| ActionAt     | datetime     | No       | When action occurred                     |

**Indexes**: (DocumentType, DocumentId), (CompanyId, ActionAt)

---

## Enums

```csharp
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

---

## Default Chart of Accounts (Thai SME Template)

| Code | Name (EN)           | Name (TH)           | Type      |
| ---- | ------------------- | ------------------- | --------- |
| 1000 | Cash                | เงินสด               | Asset     |
| 1100 | Bank                | เงินฝากธนาคาร        | Asset     |
| 1200 | Accounts Receivable | ลูกหนี้การค้า           | Asset     |
| 1300 | VAT Input           | ภาษีซื้อ               | Asset     |
| 2000 | Accounts Payable    | เจ้าหนี้การค้า          | Liability |
| 2100 | VAT Output          | ภาษีขาย              | Liability |
| 2200 | WHT Payable         | ภาษีหัก ณ ที่จ่ายค้างจ่าย  | Liability |
| 3000 | Retained Earnings   | กำไรสะสม             | Equity    |
| 4000 | Sales Revenue       | รายได้จากการขาย      | Revenue   |
| 4100 | Service Revenue     | รายได้จากการบริการ    | Revenue   |
| 5000 | Cost of Goods Sold  | ต้นทุนขาย             | Expense   |
| 5100 | Operating Expenses  | ค่าใช้จ่ายในการดำเนินงาน | Expense   |
| 5200 | Rent Expense        | ค่าเช่า               | Expense   |
| 5300 | Utilities           | ค่าสาธารณูปโภค        | Expense   |
