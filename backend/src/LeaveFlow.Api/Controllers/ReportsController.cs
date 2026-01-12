using LeaveFlow.Infrastructure.Reporting;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LeaveFlow.Api.Controllers;

[ApiController]
[Route("api/reports")]
[Authorize(Roles = "Admin")] // Only Admins can access
public class ReportsController : ControllerBase
{
    private readonly IReportService _reportService;

    public ReportsController(IReportService reportService)
    {
        _reportService = reportService;
    }

    [HttpGet("leave-summary")]
    public async Task<IActionResult> GetLeaveSummaryReport([FromQuery] int month, [FromQuery] int year)
    {
        // Validate inputs
        if (month < 0 || month > 12) return BadRequest("Invalid month (0-12). 0 for full year.");
        if (year < 2000 || year > 2100) return BadRequest("Invalid year.");

        // Get CompanyId from user claims
        var companyIdClaim = User.FindFirst("companyId");
        if (companyIdClaim == null || !int.TryParse(companyIdClaim.Value, out int companyId))
        {
            return Unauthorized("Company ID not found in token.");
        }

        var fileContent = await _reportService.GenerateLeaveSummaryReportAsync(companyId, month, year);

        string fileName = month == 0 
            ? $"LeaveReport_{year}.xlsx" 
            : $"LeaveReport_{year}_{month:D2}.xlsx";
        
        return File(fileContent, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", fileName);
    }
}
