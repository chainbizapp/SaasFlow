using LeaveFlow.Core.DTOs.Finance;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Core.Interfaces.Finance;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LeaveFlow.Api.Controllers.Finance;

[Authorize(Policy = "Finance")]
[ApiController]
[Route("api/finance/periods")]
public class PeriodsController : ControllerBase
{
    private readonly IAccountingPeriodService _periodService;
    private readonly ICurrentUserService _currentUserService;

    public PeriodsController(IAccountingPeriodService periodService, ICurrentUserService currentUserService)
    {
        _periodService = periodService;
        _currentUserService = currentUserService;
    }

    [HttpGet]
    public async Task<ActionResult<List<AccountingPeriodDto>>> GetPeriods([FromQuery] int year)
    {
        var periods = await _periodService.GetPeriodsAsync(year);
        return Ok(periods);
    }

    [HttpPost("{id}/close")]
    public async Task<IActionResult> ClosePeriod(int id)
    {
        var userId = int.Parse(_currentUserService.UserId ?? "0");
        await _periodService.ClosePeriodAsync(id, userId);
        return NoContent();
    }

    [HttpPost("{id}/reopen")]
    public async Task<IActionResult> ReopenPeriod(int id)
    {
        var userId = int.Parse(_currentUserService.UserId ?? "0");
        await _periodService.ReopenPeriodAsync(id, userId);
        return NoContent();
    }
}
