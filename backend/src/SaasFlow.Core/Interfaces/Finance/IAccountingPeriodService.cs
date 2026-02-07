using SaasFlow.Core.DTOs.Finance;

namespace SaasFlow.Core.Interfaces.Finance;

public interface IAccountingPeriodService
{
    Task<List<AccountingPeriodDto>> GetPeriodsAsync(int year);
    Task ClosePeriodAsync(int id, int userId);
    Task ReopenPeriodAsync(int id, int userId);
    Task<bool> IsDateInClosedPeriodAsync(DateTime date);
}
