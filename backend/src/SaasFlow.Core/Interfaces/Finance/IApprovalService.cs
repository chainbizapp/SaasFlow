using SaasFlow.Core.Enums;
using SaasFlow.Core.DTOs.Finance;

namespace SaasFlow.Core.Interfaces.Finance;

public interface IApprovalService
{
    Task<ApprovalLogDto> SubmitAsync(int companyId, FinanceDocumentType type, int documentId, int userId, string? comments = null);
    Task<ApprovalLogDto> ApproveAsync(int companyId, FinanceDocumentType type, int documentId, int userId, string? comments = null);
    Task<ApprovalLogDto> RejectAsync(int companyId, FinanceDocumentType type, int documentId, int userId, string reason);
    Task<List<ApprovalLogDto>> GetAuditTrailAsync(int companyId, FinanceDocumentType type, int documentId);
    Task<List<PendingApprovalDto>> GetPendingApprovalsAsync(int companyId);
}
