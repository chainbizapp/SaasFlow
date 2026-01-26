using LeaveFlow.Core.DTOs.Finance;

namespace LeaveFlow.Core.Interfaces.Finance;

public interface IReportExportService
{
    byte[] ExportArAgingToExcel(ArAgingReportDto report);
    byte[] ExportApAgingToExcel(ApAgingReportDto report);
    byte[] ExportTrialBalanceToExcel(TrialBalanceReportDto report);
    byte[] ExportSalesToExcel(SalesReportDto report);
}
