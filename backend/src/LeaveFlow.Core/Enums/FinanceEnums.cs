namespace LeaveFlow.Core.Enums;

/// <summary>
/// Chart of Accounts - Account classification types
/// </summary>
public enum AccountType
{
    Asset = 1,
    Liability = 2,
    Equity = 3,
    Revenue = 4,
    Expense = 5
}

/// <summary>
/// Withholding Tax types for Thai tax compliance
/// </summary>
public enum WhtType
{
    /// <summary>No WHT applies</summary>
    None = 0,
    /// <summary>3% WHT for services (บริการ)</summary>
    Service3 = 3,
    /// <summary>5% WHT for rent (ค่าเช่า)</summary>
    Rent5 = 5
}

/// <summary>
/// VAT calculation mode for invoices
/// </summary>
public enum VatMode
{
    /// <summary>VAT added on top of line item prices</summary>
    Exclusive = 1,
    /// <summary>VAT included in line item prices</summary>
    Inclusive = 2
}

/// <summary>
/// Thai Tax Invoice format types
/// </summary>
public enum TaxInvoiceType
{
    /// <summary>Full Tax Invoice (ใบกำกับภาษีเต็มรูปแบบ) for B2B</summary>
    Full = 1,
    /// <summary>Abbreviated Tax Invoice (ใบกำกับภาษีอย่างย่อ) for retail < 1,000 THB</summary>
    Abbreviated = 2
}

/// <summary>
/// Document status for invoices, bills, and payment vouchers
/// </summary>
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

/// <summary>
/// Payment methods for receipts and payment vouchers
/// </summary>
public enum PaymentMethod
{
    Cash = 1,
    BankTransfer = 2,
    Cheque = 3,
    CreditCard = 4
}

/// <summary>
/// Source type for journal entries (auto-generated or manual)
/// </summary>
public enum JournalSourceType
{
    Manual = 0,
    Invoice = 1,
    Receipt = 2,
    Bill = 3,
    PaymentVoucher = 4
}

/// <summary>
/// Approval workflow actions for audit trail
/// </summary>
public enum ApprovalAction
{
    Submitted = 1,
    Approved = 2,
    Rejected = 3,
    Cancelled = 4
}

/// <summary>
/// Finance document types for sequence generation
/// </summary>
public enum FinanceDocumentType
{
    Quotation = 0, // Added
    Invoice = 1,
    Receipt = 2,
    Bill = 3,
    PaymentVoucher = 4,
    JournalEntry = 5,
    TaxInvoice = 6, // Added
    CreditNote = 7, // Added
    DebitNote = 8 // Added
}
