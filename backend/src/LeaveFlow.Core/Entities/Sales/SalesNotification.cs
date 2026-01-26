using System.ComponentModel.DataAnnotations;
using LeaveFlow.Core.Entities;
using LeaveFlow.Core.Enums;

namespace LeaveFlow.Core.Entities.Sales;

/// <summary>
/// Notification entity for sales follow-ups, quotation expiry, and project milestones
/// </summary>
public class SalesNotification
{
    public int Id { get; set; }
    
    /// <summary>Tenant isolation</summary>
    public int CompanyId { get; set; }
    
    /// <summary>Recipient user</summary>
    public int UserId { get; set; }
    
    // Content
    public NotificationType Type { get; set; }
    
    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(2000)]
    public string Message { get; set; } = string.Empty;
    
    /// <summary>Entity type: Customer, Quotation, Project</summary>
    [Required]
    [MaxLength(50)]
    public string EntityType { get; set; } = string.Empty;
    
    /// <summary>Related entity ID</summary>
    public int EntityId { get; set; }
    
    /// <summary>Entity display name for quick reference</summary>
    [MaxLength(200)]
    public string? EntityName { get; set; }
    
    // Scheduling
    public DateTime ScheduledDate { get; set; }
    public bool IsDelivered { get; set; }
    public DateTime? DeliveredAt { get; set; }
    
    // Status
    public bool IsRead { get; set; }
    public DateTime? ReadAt { get; set; }
    
    // Audit
    public DateTime CreatedAt { get; set; }
    
    // Navigation
    public User User { get; set; } = null!;
    public Company Company { get; set; } = null!;
}
