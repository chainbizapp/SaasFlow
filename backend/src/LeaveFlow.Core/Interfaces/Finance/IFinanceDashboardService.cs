using LeaveFlow.Core.DTOs.Finance;

namespace LeaveFlow.Core.Interfaces.Finance;

public interface IFinanceDashboardService
{
    Task<FinanceDashboardStatsDto> GetStatsAsync();
}
