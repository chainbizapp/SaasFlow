using LeaveFlow.Core.DTOs;
using LeaveFlow.Core.Entities;
using LeaveFlow.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/leave-requests")]
public class LeaveRequestsController : CompanyScopedController
{
    private readonly AppDbContext _context;

    public LeaveRequestsController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("approval-queue")]
    public async Task<ActionResult<IEnumerable<LeaveRequestDto>>> GetApprovalQueue()
    {
        var requests = await _context.LeaveRequests
            .Include(lr => lr.LeaveType)
            .Include(lr => lr.User)
            .Where(lr => lr.User!.ApproverId == CurrentUserId && lr.Status == "Pending")
            .OrderBy(lr => lr.CreatedAt)
            .Select(lr => new LeaveRequestDto
            {
                Id = lr.Id,
                StartDate = lr.StartDate,
                EndDate = lr.EndDate,
                Type = lr.LeaveType!.Name,
                Reason = lr.Reason,
                Status = lr.Status,
                IsHalfDay = lr.IsHalfDay,
                HalfDaySession = lr.HalfDaySession,
                CreatedAt = lr.CreatedAt,
                UserName = lr.User!.FullName
            })
            .ToListAsync();

        return Ok(requests);
    }

    [HttpPost("{id}/approve")]
    public async Task<ActionResult> ApproveRequest(int id)
    {
        var request = await _context.LeaveRequests
            .Include(lr => lr.User)
            .FirstOrDefaultAsync(lr => lr.Id == id);

        if (request == null)
            return NotFound();

        if (request.User!.ApproverId != CurrentUserId)
            return Forbid();

        if (request.Status != "Pending")
            return BadRequest("Request is not pending");

        // Calculate days
        var days = (request.EndDate.Date - request.StartDate.Date).Days + 1;
        
        // Note: Currently LeaveBalance uses int, so we can't deduct 0.5 days.
        // For now, if it's a half day, we don't deduct (generous) or we deduct 1 (strict).
        // Let's deduct 1 if it's NOT half day, or if it is multiple days.
        if (request.IsHalfDay && days == 1)
        {
             // For strict correctness with integer math, let's treat half day as 0 deduction for now
             // to avoid blocking users, or maybe we should just deduct 1?
             // Let's just deduct 0 for half day to indicate "partial".
             // Ideally we should migrate to float/decimal for UsedDays.
             days = 0; 
        }

        var balance = await _context.LeaveBalances
            .FirstOrDefaultAsync(lb => lb.UserId == request.UserId && lb.LeaveTypeId == request.LeaveTypeId);

        if (balance == null)
            return BadRequest("User has no balance for this leave type");

        // Basic check
        if (balance.RemainingDays < days)
             return BadRequest($"Insufficient balance. Requested: {days}, Remaining: {balance.RemainingDays}");

        request.Status = "Approved";
        balance.UsedDays += days;
        
        await _context.SaveChangesAsync();
        return Ok();
    }

    [HttpPost("{id}/reject")]
    public async Task<ActionResult> RejectRequest(int id)
    {
        var request = await _context.LeaveRequests
            .Include(lr => lr.User)
            .FirstOrDefaultAsync(lr => lr.Id == id);

        if (request == null)
            return NotFound();

        if (request.User!.ApproverId != CurrentUserId)
            return Forbid();

        if (request.Status != "Pending")
            return BadRequest("Request is not pending");

        request.Status = "Rejected";
        await _context.SaveChangesAsync();
        return Ok();
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<LeaveRequestDto>>> GetRequests()
    {
        var requests = await _context.LeaveRequests
            .Include(lr => lr.LeaveType)
            .Where(lr => lr.UserId == CurrentUserId)
            .OrderByDescending(lr => lr.CreatedAt)
            .Select(lr => new LeaveRequestDto
            {
                Id = lr.Id,
                StartDate = lr.StartDate,
                EndDate = lr.EndDate,
                Type = lr.LeaveType!.Name,
                Reason = lr.Reason,
                Status = lr.Status,
                IsHalfDay = lr.IsHalfDay,
                HalfDaySession = lr.HalfDaySession,
                CreatedAt = lr.CreatedAt
            })
            .ToListAsync();

        return Ok(requests);
    }

    [HttpPost]
    public async Task<ActionResult<LeaveRequestDto>> CreateRequest([FromBody] CreateLeaveRequestDto dto)
    {
        // Validation
        if (dto.StartDate > dto.EndDate)
            return BadRequest("Start date must be before or equal to end date");

        if (dto.IsHalfDay && string.IsNullOrEmpty(dto.HalfDaySession))
            return BadRequest("Half day session (AM/PM) is required for half-day requests");

        // Look up leave type by name within company
        var leaveType = await _context.LeaveTypes
            .FirstOrDefaultAsync(lt => lt.Name == dto.Type && lt.CompanyId == CurrentCompanyId && lt.IsActive);

        if (leaveType == null)
            return BadRequest($"Invalid leave type: {dto.Type}");

        var request = new LeaveRequest
        {
            UserId = CurrentUserId,
            StartDate = DateTime.SpecifyKind(dto.StartDate, DateTimeKind.Utc),
            EndDate = DateTime.SpecifyKind(dto.EndDate, DateTimeKind.Utc),
            LeaveTypeId = leaveType.Id,
            Reason = dto.Reason,
            Status = "Pending",
            IsHalfDay = dto.IsHalfDay,
            HalfDaySession = dto.HalfDaySession,
            CreatedAt = DateTime.UtcNow
        };

        _context.LeaveRequests.Add(request);
        await _context.SaveChangesAsync();

        var result = new LeaveRequestDto
        {
            Id = request.Id,
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            Type = leaveType.Name,
            Reason = request.Reason,
            Status = request.Status,
            IsHalfDay = request.IsHalfDay,
            HalfDaySession = request.HalfDaySession,
            CreatedAt = request.CreatedAt
        };

        return CreatedAtAction(nameof(GetRequests), new { id = result.Id }, result);
    }
}
