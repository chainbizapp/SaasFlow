using SaasFlow.Core.DTOs.Finance;

namespace SaasFlow.Core.Interfaces.Finance;

public interface IFinanceDashboardService
{
    Task<FinanceDashboardStatsDto> GetStatsAsync();
}
