using System.ComponentModel.DataAnnotations;
using LeaveFlow.Core.Entities;
using LeaveFlow.Core.Interfaces;

namespace LeaveFlow.Core.Entities.Sales;

/// <summary>
/// Product/Service catalog item for quotations
/// </summary>
public class CatalogItem : IAuditableEntity
{
    public int Id { get; set; }
    
    /// <summary>Tenant isolation</summary>
    public int CompanyId { get; set; }
    
    // Identity
    [Required]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;
    
    [MaxLength(50)]
    public string? Sku { get; set; }
    
    [Required]
    [MaxLength(2000)]
    public string Description { get; set; } = string.Empty;
    
    // Pricing
    public decimal UnitPrice { get; set; }
    public decimal? MinPrice { get; set; }
    public decimal? MaxPrice { get; set; }
    
    [Required]
    [MaxLength(50)]
    public string Unit { get; set; } = string.Empty; // Job, Man-day, Month, Piece
    
    // Categorization
    [MaxLength(100)]
    public string? Category { get; set; }
    
    public bool IsActive { get; set; } = true;
    
    // Audit (IAuditableEntity)
    public int CreatedById { get; set; }
    public DateTime CreatedAt { get; set; }
    public int? UpdatedById { get; set; }
    public DateTime? UpdatedAt { get; set; }
    
    // Navigation
    public Company Company { get; set; } = null!;
    public User CreatedBy { get; set; } = null!;
    public User? UpdatedBy { get; set; }
}
