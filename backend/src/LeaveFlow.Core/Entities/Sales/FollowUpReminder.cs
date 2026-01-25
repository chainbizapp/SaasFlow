using System.ComponentModel.DataAnnotations;
using LeaveFlow.Core.Entities;

namespace LeaveFlow.Core.Entities.Sales;

/// <summary>
/// Follow-up reminder for a customer
/// Used for scheduling customer contact activities
/// </summary>
public class FollowUpReminder
{
    public int Id { get; set; }
    
    /// <summary>Tenant isolation</summary>
    public int CompanyId { get; set; }
    
    // Reference
    public int CustomerId { get; set; }
    
    // Content
    public DateTime ScheduledDate { get; set; }
    
    [MaxLength(500)]
    public string? Note { get; set; }
    
    // Status
    public bool IsCompleted { get; set; }
    public DateTime? CompletedAt { get; set; }
    
    // Audit
    public int CreatedById { get; set; }
    public DateTime CreatedAt { get; set; }
    
    // Navigation
    public Customer Customer { get; set; } = null!;
    public User CreatedBy { get; set; } = null!;
    public Company Company { get; set; } = null!;
}
