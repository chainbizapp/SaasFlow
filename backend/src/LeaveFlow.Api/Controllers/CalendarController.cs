using LeaveFlow.Core.Entities;
using LeaveFlow.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class CalendarController : CompanyScopedController
{
    private readonly AppDbContext _context;

    public CalendarController(AppDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Get all leave requests for the company within a date range
    /// </summary>
    [HttpGet("leaves")]
    public async Task<ActionResult<IEnumerable<CalendarLeaveDto>>> GetCompanyLeaves(
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate)
    {
        // Default to current month if not specified
        var start = startDate ?? new DateTime(DateTime.UtcNow.Year, DateTime.UtcNow.Month, 1);
        var end = endDate ?? start.AddMonths(1).AddDays(-1);

        var leaves = await _context.LeaveRequests
            .Include(lr => lr.User)
            .Include(lr => lr.LeaveType)
            .Where(lr => lr.User!.CompanyId == CurrentCompanyId)
            .Where(lr => lr.StartDate <= end && lr.EndDate >= start)
            .Where(lr => lr.Status == "Approved" || lr.Status == "Pending")
            .OrderBy(lr => lr.StartDate)
            .Select(lr => new CalendarLeaveDto
            {
                Id = lr.Id,
                UserId = lr.UserId,
                UserName = lr.User!.FullName,
                LeaveType = lr.LeaveType!.Name,
                StartDate = lr.StartDate,
                EndDate = lr.EndDate,
                Status = lr.Status,
                IsHalfDay = lr.IsHalfDay,
                HalfDaySession = lr.HalfDaySession,
                Reason = lr.Reason
            })
            .ToListAsync();

        return Ok(leaves);
    }

    /// <summary>
    /// Get all company members for the calendar sidebar
    /// </summary>
    [HttpGet("members")]
    public async Task<ActionResult<IEnumerable<CalendarMemberDto>>> GetCompanyMembers()
    {
        var members = await _context.Users
            .Where(u => u.CompanyId == CurrentCompanyId)
            .OrderBy(u => u.FullName)
            .Select(u => new CalendarMemberDto
            {
                Id = u.Id,
                FullName = u.FullName,
                JobTitle = u.JobTitle
            })
            .ToListAsync();

        return Ok(members);
    }
}

public class CalendarLeaveDto
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string UserName { get; set; } = string.Empty;
    public string LeaveType { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string Status { get; set; } = string.Empty;
    public bool IsHalfDay { get; set; }
    public string? HalfDaySession { get; set; }
    public string? Reason { get; set; }
}

public class CalendarMemberDto
{
    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? JobTitle { get; set; }
}
