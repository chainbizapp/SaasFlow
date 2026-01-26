using System.ComponentModel.DataAnnotations;
using LeaveFlow.Core.Entities;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.Interfaces;

namespace LeaveFlow.Core.Entities.Sales;

/// <summary>
/// Quotation entity with full 13-section structure for professional quotations
/// </summary>
public class Quotation : IAuditableEntity
{
    public int Id { get; set; }
    
    /// <summary>Tenant isolation</summary>
    public int CompanyId { get; set; }
    
    // ========================
    // Section 1: Document Identity
    // ========================
    
    /// <summary>Unique quotation number (QT2026-00001)</summary>
    [Required]
    [MaxLength(20)]
    public string QuotationNo { get; set; } = string.Empty;
    
    [MaxLength(20)]
    public string? TemplateCode { get; set; }
    
    public int Version { get; set; } = 1;
    
    public QuotationStatus Status { get; set; } = QuotationStatus.Draft;
    
    public DateTime IssueDate { get; set; }
    public DateTime ValidUntilDate { get; set; }
    
    // ========================
    // Section 2: Project Reference
    // ========================
    
    [MaxLength(200)]
    public string? ProjectName { get; set; }
    
    [MaxLength(50)]
    public string? ProjectCode { get; set; }
    
    [MaxLength(100)]
    public string? ReferenceDocument { get; set; }
    
    // ========================
    // Section 3: Customer (snapshot at creation)
    // ========================
    
    public int CustomerId { get; set; }
    
    [Required]
    [MaxLength(200)]
    public string CustomerCompanyName { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(500)]
    public string CustomerAddress { get; set; } = string.Empty;
    
    [MaxLength(20)]
    public string? CustomerTaxId { get; set; }
    
    [Required]
    [MaxLength(100)]
    public string CustomerContactName { get; set; } = string.Empty;
    
    [MaxLength(100)]
    public string? CustomerContactPosition { get; set; }
    
    [Required]
    [MaxLength(20)]
    public string CustomerContactPhone { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(255)]
    public string CustomerContactEmail { get; set; } = string.Empty;
    
    // ========================
    // Section 4: Commercial Terms
    // ========================
    
    [MaxLength(3)]
    public string Currency { get; set; } = "THB";
    
    public decimal VatRate { get; set; } = 0.07m;
    public decimal? WithholdingTaxRate { get; set; } = 0.03m;
    public int? WarrantyMonths { get; set; }
    
    // ========================
    // Section 5: Payment Terms
    // ========================
    
    [MaxLength(500)]
    public string? PaymentTermDescription { get; set; }
    
    [MaxLength(500)]
    public string? DeliveryTimeline { get; set; }
    
    public DateTime? ServiceStartDate { get; set; }
    public DateTime? ServiceEndDate { get; set; }
    
    // ========================
    // Section 6: Discounts
    // ========================
    
    [MaxLength(100)]
    public string? SpecialDiscountName { get; set; }
    
    public DiscountType? SpecialDiscountType { get; set; }
    public decimal? SpecialDiscountValue { get; set; }
    
    [MaxLength(100)]
    public string? PromotionName { get; set; }
    
    public decimal? PromotionAmount { get; set; }
    
    // ========================
    // Section 7: Price Summary (calculated and stored)
    // ========================
    
    public decimal Subtotal { get; set; }
    public decimal TotalDiscount { get; set; }
    public decimal TotalBeforeVat { get; set; }
    public decimal VatAmount { get; set; }
    public decimal GrandTotal { get; set; }
    
    // ========================
    // Section 8: Maintenance Agreement (MA)
    // ========================
    
    public bool MaIncluded { get; set; }
    public int? MaFreeMonths { get; set; }
    public decimal? MaRate { get; set; }
    public decimal? MaAmount { get; set; }
    
    [MaxLength(1000)]
    public string? MaCoverageDescription { get; set; }
    
    public DateTime? MaStartDate { get; set; }
    public DateTime? MaEndDate { get; set; }
    
    // ========================
    // Section 9: Warranty
    // ========================
    
    public bool WarrantyIncluded { get; set; }
    public int? WarrantyDurationMonths { get; set; }
    
    [MaxLength(1000)]
    public string? WarrantyCoverageDescription { get; set; }
    
    [MaxLength(200)]
    public string? WarrantyStartCondition { get; set; }
    
    // ========================
    // Section 10: Terms & Conditions
    // ========================
    
    /// <summary>JSON blob for flexible terms storage</summary>
    public string? TermsAndConditions { get; set; }
    
    // ========================
    // Section 11: Signatures
    // ========================
    
    [MaxLength(100)]
    public string? SupplierAuthorizedName { get; set; }
    
    [MaxLength(100)]
    public string? SupplierPosition { get; set; }
    
    public DateTime? SupplierSignatureDate { get; set; }
    
    [MaxLength(100)]
    public string? CustomerAuthorizedName { get; set; }
    
    [MaxLength(100)]
    public string? CustomerPosition { get; set; }
    
    public DateTime? CustomerSignatureDate { get; set; }
    
    public bool CompanySealRequired { get; set; }
    
    // ========================
    // Section 12: Footer
    // ========================
    
    [MaxLength(500)]
    public string? ConfidentialityNotice { get; set; }
    
    [MaxLength(500)]
    public string? ContactReminder { get; set; }
    
    // ========================
    // Section 13: Lifecycle
    // ========================
    
    public DateTime? SentDate { get; set; }
    public DateTime? AcceptedDate { get; set; }
    public DateTime? RejectedDate { get; set; }
    
    [MaxLength(500)]
    public string? RejectionReason { get; set; }
    
    public int? ApprovedById { get; set; }
    public DateTime? ApprovedDate { get; set; }

    // ========================
    // Audit Snapshot (Sales Person)
    // ========================
    [MaxLength(100)]
    public string? SalesPersonName { get; set; }

    [MaxLength(20)]
    public string? SalesPersonPhone { get; set; }

    [MaxLength(255)]
    public string? SalesPersonEmail { get; set; }
    
    // ========================
    // Audit (IAuditableEntity)
    // ========================
    
    public int CreatedById { get; set; }
    public DateTime CreatedAt { get; set; }
    public int? UpdatedById { get; set; }
    public DateTime? UpdatedAt { get; set; }
    
    // ========================
    // Navigation Properties
    // ========================
    
    public Company Company { get; set; } = null!;
    public Customer Customer { get; set; } = null!;
    public User CreatedBy { get; set; } = null!;
    public User? UpdatedBy { get; set; }
    public User? ApprovedBy { get; set; }
    
    public ICollection<QuotationLineItem> LineItems { get; set; } = new List<QuotationLineItem>();
    public ICollection<PaymentMilestone> PaymentMilestones { get; set; } = new List<PaymentMilestone>();
}
