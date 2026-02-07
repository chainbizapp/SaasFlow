using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using SaasFlow.Core.Entities.Sales;
using SaasFlow.Core.Enums;

namespace SaasFlow.Core.Entities.Finance;

/// <summary>
/// Finance Invoice - The primary AR document.
/// Can be created standalone or converted from a Sales Quotation.
/// </summary>
public class FinanceInvoice
{
    public int Id { get; set; }
    
    public int CompanyId { get; set; }
    
    /// <summary>Invoice Number (e.g. INV2026-0001)</summary>
    [MaxLength(20)]
    public string InvoiceNumber { get; set; } = string.Empty;
    
    /// <summary>Issue Date</summary>
    public DateTime IssueDate { get; set; }
    
    /// <summary>Payment Due Date</summary>
    public DateTime DueDate { get; set; }
    
    /// <summary>Reference to Sales Customer (Shared)</summary>
    public int CustomerId { get; set; }
    
    /// <summary>Optional reference to originating Quotation</summary>
    public int? QuotationId { get; set; }
    
    [MaxLength(500)]
    public string? ReferenceNo { get; set; } // Reference (e.g. Project Name)

    [MaxLength(50)]
    public string? PoNumber { get; set; } // Customer PO Number
    
    [MaxLength(500)]
    public string? PoDocumentPath { get; set; } // Path to uploaded PO file
    
    [MaxLength(1000)]
    public string? Notes { get; set; }
    
    [MaxLength(1000)]
    public string? TermsAndConditions { get; set; }

    [MaxLength(200)]
    public string? ContactName { get; set; } // Sales person / Contact person
    
    [MaxLength(50)]
    public string? ContactPhone { get; set; }
    
    [MaxLength(255)]
    public string? ContactEmail { get; set; }

    // --- Financials ---
    
    /// <summary>Subtotal before discount and tax</summary>
    [Column(TypeName = "decimal(18,2)")]
    public decimal Subtotal { get; set; }
    
    /// <summary>Discount on total (value)</summary>
    [Column(TypeName = "decimal(18,2)")]
    public decimal DiscountValue { get; set; }
    
    /// <summary>Total before VAT</summary>
    [Column(TypeName = "decimal(18,2)")]
    public decimal TotalBeforeVat { get; set; }
    
    /// <summary>Applicable VAT Rate (e.g. 7)</summary>
    [Column(TypeName = "decimal(5,2)")]
    public decimal VatRate { get; set; } = 7.00m;
    
    public VatMode VatMode { get; set; } = VatMode.Exclusive;
    
    /// <summary>Calculated VAT Amount</summary>
    [Column(TypeName = "decimal(18,2)")]
    public decimal VatAmount { get; set; }
    
    /// <summary>Grand Total (Receivable Amount)</summary>
    [Column(TypeName = "decimal(18,2)")]
    public decimal GrandTotal { get; set; }
    
    /// <summary>Applicable WHT Rate (e.g. 3)</summary>
    [Column(TypeName = "decimal(5,2)")]
    public decimal WhtRate { get; set; } = 0;
    
    /// <summary>Calculated WHT Amount (for info, deducted at payment)</summary>
    [Column(TypeName = "decimal(18,2)")]
    public decimal WhtAmount { get; set; }
    
    /// <summary>Amount already paid</summary>
    [Column(TypeName = "decimal(18,2)")]
    public decimal PaidAmount { get; set; }
    
    /// <summary>Remaining balance</summary>
    [Column(TypeName = "decimal(18,2)")]
    public decimal RemainingAmount { get; set; }

    // --- Status ---
    public DocumentStatus Status { get; set; } = DocumentStatus.Draft;
    
    // --- Audit ---
    public int CreatedById { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public int? UpdatedById { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public int? ApprovedById { get; set; }
    public DateTime? ApprovedAt { get; set; }

    // --- Navigation (excluded from model validation) ---
    public Company? Company { get; set; }
    public Customer? Customer { get; set; }
    public Quotation? Quotation { get; set; }
    public User? CreatedBy { get; set; }
    public User? UpdatedBy { get; set; }
    public User? ApprovedBy { get; set; }
    
    public ICollection<FinanceInvoiceLineItem> LineItems { get; set; } = new List<FinanceInvoiceLineItem>();
    public ICollection<ReceiptAllocation> ReceiptAllocations { get; set; } = new List<ReceiptAllocation>();
}
