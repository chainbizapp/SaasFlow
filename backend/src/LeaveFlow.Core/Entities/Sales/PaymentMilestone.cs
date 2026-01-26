using System.ComponentModel.DataAnnotations;

namespace LeaveFlow.Core.Entities.Sales;

/// <summary>
/// Payment milestone for quotation (M1, M2, M3, etc.)
/// </summary>
public class PaymentMilestone
{
    public int Id { get; set; }
    public int QuotationId { get; set; }
    
    /// <summary>Milestone code: M1, M2, M3</summary>
    [Required]
    [MaxLength(10)]
    public string MilestoneCode { get; set; } = string.Empty;
    
    /// <summary>Description of milestone deliverables</summary>
    [Required]
    [MaxLength(500)]
    public string Description { get; set; } = string.Empty;
    
    /// <summary>Percentage of total payment for this milestone</summary>
    public decimal PaymentPercentage { get; set; }
    
    /// <summary>Display order</summary>
    public int DisplayOrder { get; set; }

    /// <summary>Expected payment date</summary>
    public DateTime? TargetDate { get; set; }

    /// <summary>Whether to send alert notification</summary>
    public bool AlertEnabled { get; set; }

    /// <summary>Days before TargetDate to notify</summary>
    public int? NotifyBeforeDays { get; set; }
    
    // Navigation
    public Quotation Quotation { get; set; } = null!;
}
