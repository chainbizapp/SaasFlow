using SaasFlow.Core.DTOs.Finance;

namespace SaasFlow.Core.Interfaces.Finance;

public interface IReportPdfService
{
    byte[] GenerateArAgingPdf(ArAgingReportDto report);
    byte[] GenerateApAgingPdf(ApAgingReportDto report);
    byte[] GenerateTrialBalancePdf(TrialBalanceReportDto report);
    byte[] GenerateSalesPdf(SalesReportDto report);
}
