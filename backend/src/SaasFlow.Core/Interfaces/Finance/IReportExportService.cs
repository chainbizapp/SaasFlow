using SaasFlow.Core.DTOs.Finance;

namespace SaasFlow.Core.Interfaces.Finance;

public interface IReportExportService
{
    byte[] ExportArAgingToExcel(ArAgingReportDto report);
    byte[] ExportApAgingToExcel(ApAgingReportDto report);
    byte[] ExportTrialBalanceToExcel(TrialBalanceReportDto report);
    byte[] ExportSalesToExcel(SalesReportDto report);
}
