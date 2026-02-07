using SaasFlow.Core.DTOs.Finance;

namespace SaasFlow.Core.Interfaces.Finance;

public interface IFinanceReportService
{
    Task<ArAgingReportDto> GetArAgingAsync(int companyId, DateTime asOfDate);
    Task<ApAgingReportDto> GetApAgingAsync(int companyId, DateTime asOfDate);
    Task<TrialBalanceReportDto> GetTrialBalanceAsync(int companyId, DateTime asOfDate);
    Task<SalesReportDto> GetSalesReportAsync(int companyId, DateTime fromDate, DateTime toDate);
}
