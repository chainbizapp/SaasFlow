using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using SaasFlow.Core.Enums;
using SaasFlow.Core.Interfaces;

namespace SaasFlow.Core.Entities.Sales;

/// <summary>
/// Project entity for sales pipeline tracking
/// </summary>
public class Project : IAuditableEntity
{
    public int Id { get; set; }
    
    /// <summary>Tenant isolation</summary>
    public int CompanyId { get; set; }
    
    [Required]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;
    
    [MaxLength(2000)]
    public string? Description { get; set; }
    
    public ProjectStatus Status { get; set; }
    
    // Relationships
    public int CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;
    
    public int? QuotationId { get; set; }
    public Quotation? Quotation { get; set; }
    
    // Timeline & Value
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal Value { get; set; }
    
    // Metadata
    /// <summary>JSON array of tags: ["Urgent", "Internal", "Phase 1"]</summary>
    public string? Tags { get; set; }
    
    /// <summary>Whether this project should appear in the Task Board project filter</summary>
    public bool ShowInTaskBoard { get; set; } = false;
    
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
