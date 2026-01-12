namespace LeaveFlow.Infrastructure.Reporting;

public interface IReportService
{
    Task<byte[]> GenerateLeaveSummaryReportAsync(int companyId, int month, int year);
}
