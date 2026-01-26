using System.ComponentModel.DataAnnotations;

namespace LeaveFlow.Core.Entities.Finance;

/// <summary>
/// Accounting period for GL period close management.
/// Prevents new transactions in closed periods.
/// </summary>
public class AccountingPeriod
{
    public int Id { get; set; }
    
    /// <summary>Company this period belongs to</summary>
    public int CompanyId { get; set; }
    
    /// <summary>Calendar year (e.g., 2026)</summary>
    public int Year { get; set; }
    
    /// <summary>Month (1-12)</summary>
    public int Month { get; set; }
    
    /// <summary>Whether this period is closed</summary>
    public bool IsClosed { get; set; } = false;
    
    /// <summary>When the period was closed</summary>
    public DateTime? ClosedAt { get; set; }
    
    /// <summary>User who closed the period</summary>
    public int? ClosedById { get; set; }
    
    /// <summary>When the period was reopened (if applicable)</summary>
    public DateTime? ReopenedAt { get; set; }
    
    /// <summary>User who reopened the period</summary>
    public int? ReopenedById { get; set; }
    
    // Navigation
    public Company Company { get; set; } = null!;
    public User? ClosedBy { get; set; }
    public User? ReopenedBy { get; set; }
}
