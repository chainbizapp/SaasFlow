using LeaveFlow.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace LeaveFlow.Api.Controllers.Sales;

/// <summary>
/// Controller for sales dashboard and analytics
/// </summary>
[ApiController]
[Route("api/sales/dashboard")]
[Authorize(Policy = "Sales")]
public class DashboardController : ControllerBase
{
    private readonly ISalesDashboardService _dashboardService;

    public DashboardController(ISalesDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    private int GetCompanyId() => int.Parse(User.FindFirstValue("companyId")!);

    /// <summary>
    /// Get main dashboard data with metrics and activity
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<DashboardResponseDto>> GetDashboard(
        [FromQuery] DateTime? fromDate = null,
        [FromQuery] DateTime? toDate = null)
    {
        try
        {
            var companyId = GetCompanyId();
            var data = await _dashboardService.GetDashboardAsync(companyId, fromDate, toDate);

            return Ok(new DashboardResponseDto
            {
                Period = new PeriodDto { FromDate = data.Period.FromDate, ToDate = data.Period.ToDate },
                Metrics = new MetricsDto
                {
                    TotalPipelineValue = data.Metrics.TotalPipelineValue,
                    QuotationsThisMonth = data.Metrics.QuotationsThisMonth,
                    AcceptedQuotations = data.Metrics.AcceptedQuotations,
                    ConversionRate = data.Metrics.ConversionRate,
                    ActiveProjects = data.Metrics.ActiveProjects,
                    OverdueProjects = data.Metrics.OverdueProjects,
                    TotalCustomers = data.Metrics.TotalCustomers,
                    NewCustomersThisMonth = data.Metrics.NewCustomersThisMonth
                },
                Trends = new TrendsDto
                {
                    QuotationsChange = data.Trends.QuotationsChange,
                    ConversionChange = data.Trends.ConversionChange,
                    PipelineChange = data.Trends.PipelineChange
                },
                RecentActivity = data.RecentActivity.Select(a => new ActivityItemDto
                {
                    Type = a.Type,
                    EntityType = a.EntityType,
                    EntityId = a.EntityId,
                    EntityName = a.EntityName,
                    Timestamp = a.Timestamp,
                    UserName = a.UserName
                }).ToList()
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message, stackTrace = ex.StackTrace });
        }
    }

    /// <summary>
    /// Get sales funnel data
    /// </summary>
    [HttpGet("funnel")]
    public async Task<ActionResult<FunnelResponseDto>> GetFunnel(
        [FromQuery] DateTime? fromDate = null,
        [FromQuery] DateTime? toDate = null)
    {
        var companyId = GetCompanyId();
        var data = await _dashboardService.GetFunnelAsync(companyId, fromDate, toDate);

        return Ok(new FunnelResponseDto
        {
            Stages = data.Stages.Select(s => new FunnelStageDto
            {
                Name = s.Name,
                Count = s.Count,
                Value = s.Value,
                Percentage = s.Percentage
            }).ToList(),
            FunnelData = new FunnelSummaryDto
            {
                TotalQuotations = data.FunnelSummary.TotalQuotations,
                IssuedQuotations = data.FunnelSummary.IssuedQuotations,
                AcceptedQuotations = data.FunnelSummary.AcceptedQuotations,
                ActiveProjects = data.FunnelSummary.ActiveProjects,
                CompletedProjects = data.FunnelSummary.CompletedProjects
            }
        });
    }

    /// <summary>
    /// Get team performance metrics (admin only)
    /// </summary>
    [HttpGet("team-performance")]
    [Authorize(Policy = "HRAdmin")]
    public async Task<ActionResult<TeamPerformanceResponseDto>> GetTeamPerformance(
        [FromQuery] DateTime? fromDate = null,
        [FromQuery] DateTime? toDate = null)
    {
        var companyId = GetCompanyId();
        var data = await _dashboardService.GetTeamPerformanceAsync(companyId, fromDate, toDate);

        return Ok(new TeamPerformanceResponseDto
        {
            Period = new PeriodDto { FromDate = data.Period.FromDate, ToDate = data.Period.ToDate },
            Members = data.Members.Select(m => new TeamMemberDto
            {
                UserId = m.UserId,
                UserName = m.UserName,
                QuotationsCreated = m.QuotationsCreated,
                QuotationsAccepted = m.QuotationsAccepted,
                ConversionRate = m.ConversionRate,
                TotalValue = m.TotalValue,
                ProjectsWon = m.ProjectsWon,
                ProjectsCompleted = m.ProjectsCompleted
            }).ToList()
        });
    }
    /// <summary>
    /// Get new customer acquisition stats per month
    /// </summary>
    [HttpGet("acquisition")]
    public async Task<ActionResult<AcquisitionStatsData>> GetAcquisitionStats([FromQuery] int? year)
    {
        var companyId = GetCompanyId();
        var targetYear = year ?? DateTime.UtcNow.Year;
        var data = await _dashboardService.GetAcquisitionStatsAsync(companyId, targetYear);
        return Ok(data);
    }
}

// Response DTOs

public class DashboardResponseDto
{
    public PeriodDto Period { get; set; } = new();
    public MetricsDto Metrics { get; set; } = new();
    public TrendsDto Trends { get; set; } = new();
    public List<ActivityItemDto> RecentActivity { get; set; } = new();
}

public class PeriodDto
{
    public DateTime FromDate { get; set; }
    public DateTime ToDate { get; set; }
}

public class MetricsDto
{
    public decimal TotalPipelineValue { get; set; }
    public int QuotationsThisMonth { get; set; }
    public int AcceptedQuotations { get; set; }
    public decimal ConversionRate { get; set; }
    public int ActiveProjects { get; set; }
    public int OverdueProjects { get; set; }
    public int TotalCustomers { get; set; }
    public int NewCustomersThisMonth { get; set; }
}

public class TrendsDto
{
    public decimal QuotationsChange { get; set; }
    public decimal ConversionChange { get; set; }
    public decimal PipelineChange { get; set; }
}

public class ActivityItemDto
{
    public string Type { get; set; } = string.Empty;
    public string EntityType { get; set; } = string.Empty;
    public int EntityId { get; set; }
    public string EntityName { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; }
    public string UserName { get; set; } = string.Empty;
}

public class FunnelResponseDto
{
    public List<FunnelStageDto> Stages { get; set; } = new();
    public FunnelSummaryDto FunnelData { get; set; } = new();
}

public class FunnelStageDto
{
    public string Name { get; set; } = string.Empty;
    public int Count { get; set; }
    public decimal Value { get; set; }
    public decimal Percentage { get; set; }
}

public class FunnelSummaryDto
{
    public int TotalQuotations { get; set; }
    public int IssuedQuotations { get; set; }
    public int AcceptedQuotations { get; set; }
    public int ActiveProjects { get; set; }
    public int CompletedProjects { get; set; }
}

public class TeamPerformanceResponseDto
{
    public PeriodDto Period { get; set; } = new();
    public List<TeamMemberDto> Members { get; set; } = new();
}

public class TeamMemberDto
{
    public int UserId { get; set; }
    public string UserName { get; set; } = string.Empty;
    public int QuotationsCreated { get; set; }
    public int QuotationsAccepted { get; set; }
    public decimal ConversionRate { get; set; }
    public decimal TotalValue { get; set; }
    public int ProjectsWon { get; set; }
    public int ProjectsCompleted { get; set; }
}
