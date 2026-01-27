using System.Security.Claims;
using SaasFlow.Api.Dtos.TaskTracking;
using SaasFlow.Core.Entities.TaskTracking;
using SaasFlow.Core.Interfaces.Finance; // For ICurrentCompanyAccessor
using SaasFlow.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace SaasFlow.Api.Controllers.TaskTracking;

[ApiController]
[Route("api/daily-updates")]
[Authorize]
public class DailyUpdatesController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly ICurrentCompanyAccessor _companyAccessor;

    public DailyUpdatesController(AppDbContext context, ICurrentCompanyAccessor companyAccessor)
    {
        _context = context;
        _companyAccessor = companyAccessor;
    }

    [HttpGet("my")]
    public async Task<IActionResult> GetMyUpdates()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var updates = await _context.TaskDailyUpdates
            .Where(u => u.UserId == userId && u.CompanyId == _companyAccessor.CompanyId)
            .OrderByDescending(u => u.SubmissionDate)
            .ToListAsync();

        return Ok(updates);
    }

    [HttpPost]
    public async Task<IActionResult> CreateUpdate([FromBody] CreateDailyUpdateDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var companyId = _companyAccessor.CompanyId;

        // Check if already submitted today? (Optional rule)
        // For MVP, just allow.

        var update = new TaskDailyUpdate
        {
            UserId = userId,
            CompanyId = companyId,
            YesterdayWork = dto.YesterdayWork,
            TodayPlan = dto.TodayPlan,
            Blockers = dto.Blockers,
            SubmissionDate = DateTime.UtcNow
        };

        _context.TaskDailyUpdates.Add(update);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetMyUpdates), new { id = update.Id }, update);
    }
}
