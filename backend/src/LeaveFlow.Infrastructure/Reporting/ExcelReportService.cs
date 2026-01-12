using ClosedXML.Excel;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Infrastructure.Reporting;

public class ExcelReportService : IReportService
{
    private readonly AppDbContext _context;

    public ExcelReportService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<byte[]> GenerateLeaveSummaryReportAsync(int companyId, int month, int year)
    {
        // 1. Fetch Data
        DateTime startDate;
        DateTime endDate;

        if (month == 0)
        {
             // Yearly Report
             startDate = new DateTime(year, 1, 1, 0, 0, 0, DateTimeKind.Utc);
             endDate = new DateTime(year, 12, 31, 23, 59, 59, DateTimeKind.Utc);
        }
        else
        {
             // Monthly Report
             startDate = new DateTime(year, month, 1, 0, 0, 0, DateTimeKind.Utc);
             endDate = startDate.AddMonths(1).AddTicks(-1);
        }

        var requests = await _context.LeaveRequests
            .Include(r => r.User)
            .Include(r => r.LeaveType)
            .Where(r => r.User != null && r.User.CompanyId == companyId)
            .Where(r => r.StartDate >= startDate && r.StartDate <= endDate) // Filtering by Start Date in month
            .OrderBy(r => r.StartDate)
            .ToListAsync();

        // 2. Generate Excel
        using var workbook = new XLWorkbook();
        var worksheet = workbook.Worksheets.Add("Leave Summary");

        // Headers
        worksheet.Cell(1, 1).Value = "Employee Name";
        worksheet.Cell(1, 2).Value = "Leave Type";
        worksheet.Cell(1, 3).Value = "Start Date";
        worksheet.Cell(1, 4).Value = "End Date";
        worksheet.Cell(1, 5).Value = "Duration (Days)"; // Just helpful display, not strict logic
        worksheet.Cell(1, 6).Value = "Status";

        // Styling Headers
        var headerRange = worksheet.Range(1, 1, 1, 6);
        headerRange.Style.Font.Bold = true;
        headerRange.Style.Fill.BackgroundColor = XLColor.LightGray;

        // Data
        int row = 2;
        foreach (var req in requests)
        {
            worksheet.Cell(row, 1).Value = req.User?.FullName ?? "Unknown";
            worksheet.Cell(row, 2).Value = req.LeaveType?.Name ?? "Unknown";
            worksheet.Cell(row, 3).Value = req.StartDate.ToLocalTime().ToString("yyyy-MM-dd"); // Simple formatted string
            worksheet.Cell(row, 4).Value = req.EndDate.ToLocalTime().ToString("yyyy-MM-dd");
            
            // Calculate days approximately for display
            var days = (req.EndDate - req.StartDate).Days + 1; 
            worksheet.Cell(row, 5).Value = days;
            
            worksheet.Cell(row, 6).Value = req.Status;
            
            // Color code status
            if (req.Status == "Approved") worksheet.Cell(row, 6).Style.Font.FontColor = XLColor.Green;
            else if (req.Status == "Rejected") worksheet.Cell(row, 6).Style.Font.FontColor = XLColor.Red;
            else worksheet.Cell(row, 6).Style.Font.FontColor = XLColor.Orange; // Pending

            row++;
        }

        worksheet.Columns().AdjustToContents();

        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }
}
