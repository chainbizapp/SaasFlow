using SaasFlow.Core.DTOs.Finance;
using SaasFlow.Core.Interfaces.Finance;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace SaasFlow.Api.Controllers.Finance;

[Authorize(Policy = "Finance")]
[ApiController]
[Route("api/finance/dashboard")]
public class FinanceDashboardController : ControllerBase
{
    private readonly IFinanceDashboardService _dashboardService;

    public FinanceDashboardController(IFinanceDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    [HttpGet("stats")]
    public async Task<ActionResult<FinanceDashboardStatsDto>> GetStats()
    {
        var stats = await _dashboardService.GetStatsAsync();
        return Ok(stats);
    }
}
