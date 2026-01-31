

namespace SaasFlow.Core.Interfaces.TaskTracking;

public interface IAiReportingService
{
    Task<byte[]> GenerateTaskSummaryReportAsync(int companyId, int userId);
}
