using LeaveFlow.Core.DTOs.Finance;

namespace LeaveFlow.Core.Interfaces.Finance;

public interface IReportPdfService
{
    byte[] GenerateArAgingPdf(ArAgingReportDto report);
    byte[] GenerateApAgingPdf(ApAgingReportDto report);
    byte[] GenerateTrialBalancePdf(TrialBalanceReportDto report);
    byte[] GenerateSalesPdf(SalesReportDto report);
}
