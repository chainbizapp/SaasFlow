using System.ComponentModel.DataAnnotations;
using LeaveFlow.Core.Entities;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Core.Enums;

namespace LeaveFlow.Core.Entities.Sales;

/// <summary>
/// Customer/Client entity for sales CRM
/// </summary>
public class Customer : IAuditableEntity, ISoftDeletable
{
    public int Id { get; set; }
    
    /// <summary>Tenant isolation</summary>
    public int CompanyId { get; set; }
    
    // Company Information
    [Required]
    [MaxLength(200)]
    public string CompanyName { get; set; } = string.Empty;
    
    [MaxLength(20)]
    public string? TaxId { get; set; }
    
    [Required]
    [MaxLength(500)]
    public string Address { get; set; } = string.Empty;

    /// <summary>Customer Relationship Stage</summary>
    public CustomerStage Stage { get; set; } = CustomerStage.Prospect;

    /// <summary>Industry Sector</summary>
    public CustomerIndustry Industry { get; set; } = CustomerIndustry.Other;
    
    // Contact Person (Attention To)
    [Required]
    [MaxLength(100)]
    public string ContactName { get; set; } = string.Empty;
    
    [MaxLength(100)]
    public string? ContactPosition { get; set; }
    
    [Required]
    [MaxLength(20)]
    public string ContactPhone { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(255)]
    [EmailAddress]
    public string ContactEmail { get; set; } = string.Empty;
    
    // Metadata
    /// <summary>JSON array of tags: ["Lead", "VIP", "Priority"]</summary>
    public string? Tags { get; set; }
    
    [MaxLength(2000)]
    public string? Notes { get; set; }
    
    // Soft Delete
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    
    // Audit (IAuditableEntity)
    public int CreatedById { get; set; }
    public DateTime CreatedAt { get; set; }
    public int? UpdatedById { get; set; }
    public DateTime? UpdatedAt { get; set; }
    
    // Navigation
    public Company Company { get; set; } = null!;
    public User CreatedBy { get; set; } = null!;
    public User? UpdatedBy { get; set; }
    
    public ICollection<FollowUpReminder> FollowUpReminders { get; set; } = new List<FollowUpReminder>();
}
