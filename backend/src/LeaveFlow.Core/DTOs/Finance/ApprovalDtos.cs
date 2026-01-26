using LeaveFlow.Core.Enums;

namespace LeaveFlow.Core.DTOs.Finance;

public class ApprovalLogDto
{
    public int Id { get; set; }
    public string DocumentType { get; set; } = string.Empty;
    public int DocumentId { get; set; }
    public string Action { get; set; } = string.Empty;
    public string FromStatus { get; set; } = string.Empty;
    public string ToStatus { get; set; } = string.Empty;
    public string UserName { get; set; } = string.Empty;
    public string? Comments { get; set; }
    public DateTime ActionAt { get; set; }
}

public class PendingApprovalDto
{
    public int DocumentId { get; set; }
    public FinanceDocumentType DocumentType { get; set; }
    public string DocumentNumber { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public decimal Amount { get; set; }
    public string Reference { get; set; } = string.Empty; // Customer/Vendor Name
    public string RequestedBy { get; set; } = string.Empty;
    public DateTime RequestedAt { get; set; }
}
