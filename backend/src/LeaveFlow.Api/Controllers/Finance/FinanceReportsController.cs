using LeaveFlow.Core.DTOs.Finance;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Core.Interfaces.Finance;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LeaveFlow.Api.Controllers.Finance;

[Authorize(Policy = "Finance")]
[ApiController]
[Route("api/finance/reports")]
public class FinanceReportsController : ControllerBase
{
    private readonly IFinanceReportService _reportService;
    private readonly ICurrentUserService _currentUserService;
    private readonly IReportExportService _exportService;
    private readonly IReportPdfService _pdfService;

    public FinanceReportsController(
        IFinanceReportService reportService, 
        ICurrentUserService currentUserService,
        IReportExportService exportService,
        IReportPdfService pdfService)
    {
        _reportService = reportService;
        _currentUserService = currentUserService;
        _exportService = exportService;
        _pdfService = pdfService;
    }

    [HttpGet("ar-aging")]
    public async Task<ActionResult<ArAgingReportDto>> GetArAging([FromQuery] DateTime? asOfDate)
    {
        var companyId = _currentUserService.CompanyId;
        if (companyId == 0) return BadRequest("No company context");

        var date = asOfDate ?? DateTime.UtcNow;
        var report = await _reportService.GetArAgingAsync(companyId, date);
        return Ok(report);
    }

    [HttpGet("ar-aging/export")]
    public async Task<IActionResult> ExportArAging([FromQuery] DateTime? asOfDate, [FromQuery] string format = "excel")
    {
        var companyId = _currentUserService.CompanyId;
        if (companyId == 0) return BadRequest("No company context");

        var date = asOfDate ?? DateTime.UtcNow;
        var report = await _reportService.GetArAgingAsync(companyId, date);

        if (format.ToLower() == "pdf")
        {
            var pdfBytes = _pdfService.GenerateArAgingPdf(report);
            return File(pdfBytes, "application/pdf", $"ARAging_{date:yyyyMMdd}.pdf");
        }
        else
        {
            var excelBytes = _exportService.ExportArAgingToExcel(report);
            return File(excelBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"ARAging_{date:yyyyMMdd}.xlsx");
        }
    }

    [HttpGet("ap-aging")]
    public async Task<ActionResult<ApAgingReportDto>> GetApAging([FromQuery] DateTime? asOfDate)
    {
        var companyId = _currentUserService.CompanyId;
        if (companyId == 0) return BadRequest("No company context");

        var date = asOfDate ?? DateTime.UtcNow;
        var report = await _reportService.GetApAgingAsync(companyId, date);
        return Ok(report);
    }

    [HttpGet("ap-aging/export")]
    public async Task<IActionResult> ExportApAging([FromQuery] DateTime? asOfDate, [FromQuery] string format = "excel")
    {
        var companyId = _currentUserService.CompanyId;
        if (companyId == 0) return BadRequest("No company context");

        var date = asOfDate ?? DateTime.UtcNow;
        var report = await _reportService.GetApAgingAsync(companyId, date);

        if (format.ToLower() == "pdf")
        {
            var pdfBytes = _pdfService.GenerateApAgingPdf(report);
            return File(pdfBytes, "application/pdf", $"APAging_{date:yyyyMMdd}.pdf");
        }
        else
        {
            var excelBytes = _exportService.ExportApAgingToExcel(report);
            return File(excelBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"APAging_{date:yyyyMMdd}.xlsx");
        }
    }

    [HttpGet("trial-balance")]
    public async Task<ActionResult<TrialBalanceReportDto>> GetTrialBalance([FromQuery] DateTime? asOfDate)
    {
        var companyId = _currentUserService.CompanyId;
        if (companyId == 0) return BadRequest("No company context");

        var date = asOfDate ?? DateTime.UtcNow;
        var report = await _reportService.GetTrialBalanceAsync(companyId, date);
        return Ok(report);
    }

    [HttpGet("trial-balance/export")]
    public async Task<IActionResult> ExportTrialBalance([FromQuery] DateTime? asOfDate, [FromQuery] string format = "excel")
    {
        var companyId = _currentUserService.CompanyId;
        if (companyId == 0) return BadRequest("No company context");

        var date = asOfDate ?? DateTime.UtcNow;
        var report = await _reportService.GetTrialBalanceAsync(companyId, date);

        if (format.ToLower() == "pdf")
        {
           var pdfBytes = _pdfService.GenerateTrialBalancePdf(report);
           return File(pdfBytes, "application/pdf", $"TrialBalance_{date:yyyyMMdd}.pdf");
        }
        else
        {
           var excelBytes = _exportService.ExportTrialBalanceToExcel(report);
           return File(excelBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"TrialBalance_{date:yyyyMMdd}.xlsx");
        }
    }

    [HttpGet("sales-by-period")]
    public async Task<ActionResult<SalesReportDto>> GetSalesReport([FromQuery] DateTime? fromDate, [FromQuery] DateTime? toDate)
    {
        var companyId = _currentUserService.CompanyId;
        if (companyId == 0) return BadRequest("No company context");

        // Defaults: This month
        var now = DateTime.UtcNow;
        var start = fromDate ?? new DateTime(now.Year, now.Month, 1);
        var end = toDate ?? start.AddMonths(1).AddDays(-1);

        var report = await _reportService.GetSalesReportAsync(companyId, start, end);
        return Ok(report);
    }

    [HttpGet("sales-by-period/export")]
    public async Task<IActionResult> ExportSalesReport([FromQuery] DateTime? fromDate, [FromQuery] DateTime? toDate, [FromQuery] string format = "excel")
    {
        var companyId = _currentUserService.CompanyId;
        if (companyId == 0) return BadRequest("No company context");

        // Defaults: This month
        var now = DateTime.UtcNow;
        var start = fromDate ?? new DateTime(now.Year, now.Month, 1);
        var end = toDate ?? start.AddMonths(1).AddDays(-1);

        var report = await _reportService.GetSalesReportAsync(companyId, start, end);

        if (format.ToLower() == "pdf")
        {
            var pdfBytes = _pdfService.GenerateSalesPdf(report);
            return File(pdfBytes, "application/pdf", $"SalesReport_{start:yyyyMMdd}-{end:yyyyMMdd}.pdf");
        }
        else
        {
            var excelBytes = _exportService.ExportSalesToExcel(report);
            return File(excelBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"SalesReport_{start:yyyyMMdd}-{end:yyyyMMdd}.xlsx");
        }
    }
}
