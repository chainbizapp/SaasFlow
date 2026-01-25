using System.ComponentModel.DataAnnotations;
using LeaveFlow.Core.Enums;

namespace LeaveFlow.Core.Entities.Sales;

/// <summary>
/// Line item within a quotation
/// Supports products, services, discounts, and section headers
/// </summary>
public class QuotationLineItem
{
    public int Id { get; set; }
    public int QuotationId { get; set; }
    
    // Line Identity
    /// <summary>Display order within quotation</summary>
    public int ItemNo { get; set; }
    
    public LineItemType ItemType { get; set; }
    
    /// <summary>True for phase/section headers (no pricing)</summary>
    public bool IsSectionHeader { get; set; }
    
    // Content
    /// <summary>Multi-line description supported</summary>
    [Required]
    [MaxLength(2000)]
    public string Description { get; set; } = string.Empty;
    
    /// <summary>Phase/section grouping name</summary>
    [MaxLength(100)]
    public string? PhaseName { get; set; }
    
    // Pricing (null for section headers)
    public decimal? Quantity { get; set; }
    
    /// <summary>Unit: Job, Man-day, Month, Piece, etc.</summary>
    [MaxLength(20)]
    public string? Unit { get; set; }
    
    public decimal? UnitPrice { get; set; }
    
    public DiscountType? LineDiscountType { get; set; }
    public decimal? LineDiscountValue { get; set; }
    
    /// <summary>Calculated line amount after discounts</summary>
    public decimal? LineAmount { get; set; }
    
    // Catalog Reference
    public int? CatalogItemId { get; set; }
    
    // Navigation
    public Quotation Quotation { get; set; } = null!;
}
