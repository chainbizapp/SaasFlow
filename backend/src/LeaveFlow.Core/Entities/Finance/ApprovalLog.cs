using System.ComponentModel.DataAnnotations;
using LeaveFlow.Core.Enums;

namespace LeaveFlow.Core.Entities.Finance;

/// <summary>
/// Audit trail for document approvals - tracks all status changes
/// </summary>
public class ApprovalLog
{
    public int Id { get; set; }
    
    /// <summary>Company this log belongs to</summary>
    public int CompanyId { get; set; }
    
    /// <summary>Type of document (Invoice, PaymentVoucher)</summary>
    public FinanceDocumentType DocumentType { get; set; }
    
    /// <summary>ID of the document being approved</summary>
    public int DocumentId { get; set; }
    
    /// <summary>Action taken (Submitted, Approved, Rejected, Cancelled)</summary>
    public ApprovalAction Action { get; set; }
    
    /// <summary>Status before this action</summary>
    public DocumentStatus FromStatus { get; set; }
    
    /// <summary>Status after this action</summary>
    public DocumentStatus ToStatus { get; set; }
    
    /// <summary>User who performed the action</summary>
    public int UserId { get; set; }
    
    /// <summary>Comments or rejection reason</summary>
    [MaxLength(1000)]
    public string? Comments { get; set; }
    
    /// <summary>When the action was performed</summary>
    public DateTime ActionAt { get; set; } = DateTime.UtcNow;
    
    // Navigation
    public Company Company { get; set; } = null!;
    public User User { get; set; } = null!;
}
