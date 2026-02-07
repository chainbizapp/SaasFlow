using SaasFlow.Core.Entities;

namespace SaasFlow.Core.Interfaces;

public interface IAuditService
{
    Task LogAsync(string entityName, string entityId, string action, object changes, int userId, int companyId);
    Task<List<AuditLog>> GetLogsAsync(int companyId, string? entityName = null, string? entityId = null, DateTime? fromDate = null, DateTime? toDate = null);
}
