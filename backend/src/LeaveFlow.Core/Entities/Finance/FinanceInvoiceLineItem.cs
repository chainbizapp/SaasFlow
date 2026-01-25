using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LeaveFlow.Core.Entities.Finance;

public class FinanceInvoiceLineItem
{
    public int Id { get; set; }
    
    public int InvoiceId { get; set; }
    
    [Required]
    [MaxLength(500)]
    public string Description { get; set; } = string.Empty;
    
    /// <summary>Reference to Catalog Item or Product</summary>
    [MaxLength(50)]
    public string? ItemCode { get; set; }
    
    [Column(TypeName = "decimal(12,4)")]
    public decimal Quantity { get; set; }
    
    [MaxLength(20)]
    public string? Unit { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal UnitPrice { get; set; }
    
    /// <summary>Discount per line (value)</summary>
    [Column(TypeName = "decimal(18,2)")]
    public decimal DiscountValue { get; set; }
    
    /// <summary>Total Amount for line (Qty * Price - Discount)</summary>
    [Column(TypeName = "decimal(18,2)")]
    public decimal LineTotal { get; set; }
    
    // Navigation
    public FinanceInvoice? Invoice { get; set; }
}
