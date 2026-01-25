# Research: Finance & Accounting Module

**Feature**: 012-finance-accounting  
**Date**: 2026-01-23  
**Status**: Complete

---

## Technology Decisions

### 1. PDF Generation for Tax Invoices

**Decision**: QuestPDF

**Rationale**:
- Already used in Sales module for quotation PDFs (existing expertise)
- Fluent C# API, no external dependencies
- Supports Thai language, Unicode fonts, and bilingual layouts
- MIT licensed, production-ready
- Better performance than alternatives for complex layouts

**Alternatives Considered**:
- iTextSharp: License concerns (AGPL), overkill for this use case
- wkhtmltopdf: Requires external binary, deployment complexity
- Puppeteer: Heavy dependency, slower for server-side generation

---

### 2. Excel Export for Reports

**Decision**: ClosedXML

**Rationale**:
- Already used in LeaveFlow for leave reports (existing in project)
- Simple API for creating XLSX files
- No Excel installation required
- Supports styling, formulas, and large datasets

**Alternatives Considered**:
- EPPlus: License changed to commercial in v5+
- NPOI: More complex API, slower
- CSV export: Insufficient for formatted reports with multiple sheets

---

### 3. Thai Tax Invoice Compliance

**Decision**: Custom PDF templates with QuestPDF

**Required Fields for Full Tax Invoice (per Revenue Department)**:

| Field            | Thai             | English            |
| ---------------- | ---------------- | ------------------ |
| Document Title   | ใบกำกับภาษี         | TAX INVOICE        |
| Invoice Number   | เลขที่             | No.                |
| Invoice Date     | วันที่              | Date               |
| Seller Name      | ชื่อผู้ขาย           | Seller             |
| Seller Address   | ที่อยู่              | Address            |
| Seller Tax ID    | เลขประจำตัวผู้เสียภาษี | Tax ID             |
| Seller Branch    | สำนักงานใหญ่/สาขา   | Head Office/Branch |
| Buyer Name       | ชื่อผู้ซื้อ            | Buyer              |
| Buyer Address    | ที่อยู่              | Address            |
| Buyer Tax ID     | เลขประจำตัวผู้เสียภาษี | Tax ID             |
| Buyer Branch     | สำนักงานใหญ่/สาขา   | Head Office/Branch |
| Item Description | รายการ           | Description        |
| Quantity         | จำนวน             | Qty                |
| Unit Price       | ราคาต่อหน่วย       | Unit Price         |
| Amount           | จำนวนเงิน          | Amount             |
| Subtotal         | รวมเงิน           | Subtotal           |
| VAT 7%           | ภาษีมูลค่าเพิ่ม 7%    | VAT 7%             |
| Grand Total      | รวมทั้งสิ้น          | Grand Total        |

**Abbreviated Tax Invoice** (for retail < 1,000 THB):
- Seller name, address, Tax ID
- Date
- Item description with VAT-inclusive price
- Total amount (VAT included)

---

### 4. WHT (Withholding Tax) Implementation

**Decision**: Line-item level WHT rates with vendor-level defaults

**Implementation**:
```csharp
public enum WhtType
{
    None = 0,
    Service3 = 3,   // บริการ - Services (3%)
    Rent5 = 5       // ค่าเช่า - Rent (5%)
}

// Vendor has default WHT type
public class Vendor
{
    public WhtType DefaultWhtType { get; set; }
}

// Bill line item can override
public class BillLineItem
{
    public WhtType? WhtOverride { get; set; }
    public WhtType EffectiveWht => WhtOverride ?? Bill.Vendor.DefaultWhtType;
}
```

**Calculation**:
- WHT = Line Amount × (WhtRate / 100)
- Net Payment = Invoice Total - Total WHT
- WHT amounts tracked separately for ภ.ง.ด.3/53 reporting

---

### 5. GL Auto-Generation Pattern

**Decision**: Event-driven journal entry generation with reversible transactions

**Pattern**:
```csharp
public interface IJournalEntryFactory
{
    JournalEntry CreateFromInvoice(FinanceInvoice invoice);
    JournalEntry CreateFromPayment(Receipt receipt);
    JournalEntry CreateFromBill(Bill bill);
    JournalEntry CreateFromPaymentVoucher(PaymentVoucher voucher);
}
```

**Standard Journal Entry Templates**:

1. **Invoice Approved** (AR Recognition)
   ```
   Dr. Accounts Receivable (Customer)    100.00
       Cr. Revenue                              93.46
       Cr. VAT Output                            6.54
   ```

2. **Customer Payment Received**
   ```
   Dr. Cash/Bank                         100.00
       Cr. Accounts Receivable (Customer)      100.00
   ```

3. **Bill Recorded** (AP Recognition)
   ```
   Dr. Expense                            93.46
   Dr. VAT Input                           6.54
       Cr. Accounts Payable (Vendor)          100.00
   ```

4. **Payment Voucher (with 3% WHT)**
   ```
   Dr. Accounts Payable (Vendor)         100.00
       Cr. Cash/Bank                            97.00
       Cr. WHT Payable                           3.00
   ```

---

### 6. Multi-Company Data Isolation

**Decision**: CompanyId foreign key on all finance entities with EF Core global query filters

**Implementation**:
```csharp
// Base class for all finance entities
public abstract class FinanceEntity
{
    public int CompanyId { get; set; }
    public Company Company { get; set; } = null!;
}

// DbContext configuration
protected override void OnModelCreating(ModelBuilder modelBuilder)
{
    modelBuilder.Entity<FinanceInvoice>()
        .HasQueryFilter(e => e.CompanyId == _currentCompanyId);
    // ... apply to all finance entities
}
```

**Company Context**:
- Stored in JWT claims and HTTP context
- `ICurrentCompanyAccessor` service provides current company ID
- Company switcher updates JWT or session

---

### 7. Document Sequence Management

**Decision**: Separate counter per DocumentType × Company × Year

**Entity**:
```csharp
public class DocumentSequence
{
    public int Id { get; set; }
    public int CompanyId { get; set; }
    public DocumentType Type { get; set; }  // Invoice, Receipt, Bill, etc.
    public int Year { get; set; }
    public string Prefix { get; set; }  // e.g., "INV", "RCP", "BILL"
    public int LastNumber { get; set; }
    
    public string GetNextNumber()
    {
        LastNumber++;
        return $"{Prefix}-{Year}-{LastNumber:D4}";
    }
}
```

**Concurrency**: Use optimistic locking with row version for concurrent document creation.

---

### 8. Approval Workflow Design

**Decision**: Simple state machine with single approver level

**States**:
```csharp
public enum DocumentStatus
{
    Draft,
    PendingApproval,
    Approved,
    Rejected,
    Issued,      // For invoices after approval
    PartiallyPaid,
    Paid,
    Cancelled
}
```

**Approval Assignment**:
- Company has default approver(s) for each document type
- Documents pending approval visible to all approvers for the company
- First approver to act wins (no queue)

---

### 9. Aging Report Calculation

**Decision**: Calculate aging dynamically at report generation time

**Aging Buckets**:
```csharp
public class AgingBucket
{
    public string Label { get; set; }      // "Current", "1-30 Days", etc.
    public int MinDays { get; set; }       // 0, 1, 31, 61, 91
    public int MaxDays { get; set; }       // 0, 30, 60, 90, int.MaxValue
    public decimal Amount { get; set; }
}

// Calculate days outstanding
int daysOutstanding = (DateTime.Today - invoice.DueDate.Date).Days;
// Negative = not yet due (Current), Positive = overdue
```

---

### 10. Accounting Period Close

**Decision**: Soft close with explicit reopen capability

**Implementation**:
```csharp
public class AccountingPeriod
{
    public int Id { get; set; }
    public int CompanyId { get; set; }
    public int Year { get; set; }
    public int Month { get; set; }  // 1-12
    public bool IsClosed { get; set; }
    public DateTime? ClosedAt { get; set; }
    public int? ClosedById { get; set; }
}
```

**Enforcement**:
- Before saving any transaction, check if period is closed
- Warn if unposted entries exist when attempting close
- Reopen requires FinanceAdmin role + audit log

---

## Integration Points

### Sales Module (011-sales-department)

| Entity            | Integration Type  | Notes                                             |
| ----------------- | ----------------- | ------------------------------------------------- |
| `Sales.Customer`  | Shared (extended) | Finance adds `CustomerFinanceInfo` with 1:1 FK    |
| `Sales.Quotation` | Reference only    | Finance Invoice can link to originating quotation |

### Existing LeaveFlow

| Component      | Integration                                       |
| -------------- | ------------------------------------------------- |
| Users & Roles  | Finance roles mapped to existing User.Role        |
| Company        | Existing Company entity used for multi-company    |
| Authentication | JWT-based, existing auth flow                     |
| Notifications  | Existing email service for approval notifications |

---

## Risk Assessment

| Risk                            | Mitigation                                           |
| ------------------------------- | ---------------------------------------------------- |
| Complex VAT/WHT calculations    | Unit test coverage for all calculation scenarios     |
| Document number conflicts       | Row-level locking on DocumentSequence table          |
| Performance with large datasets | Indexed queries, pagination, async report generation |
| Thai font rendering in PDFs     | Use embedded Thai fonts (e.g., Sarabun)              |
| Multi-company data leaks        | Global query filters + explicit CompanyId checks     |

---

## Recommendations

1. **Seed Data**: Provide default Chart of Accounts template for Thai SME (based on Federation of Accounting Professions standards)
2. **Background Jobs**: Consider Hangfire for scheduled tasks (overdue invoice marking, aging recalculation)
3. **Audit Log**: Reuse existing audit infrastructure or create dedicated Finance audit table
4. **Testing**: Create comprehensive test fixtures for VAT/WHT calculations
