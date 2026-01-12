using LeaveFlow.Core.Entities;
using LeaveFlow.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/leave-types")]
public class LeaveTypesController : CompanyScopedController
{
    private readonly AppDbContext _context;

    public LeaveTypesController(AppDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Get all leave types for the current company
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<LeaveTypeDto>>> GetLeaveTypes()
    {
        var leaveTypes = await _context.LeaveTypes
            .Where(lt => lt.CompanyId == CurrentCompanyId && lt.IsActive)
            .OrderBy(lt => lt.Name)
            .Select(lt => new LeaveTypeDto
            {
                Id = lt.Id,
                Name = lt.Name,
                DefaultDays = lt.DefaultDays,
                IsActive = lt.IsActive
            })
            .ToListAsync();

        return Ok(leaveTypes);
    }

    /// <summary>
    /// Create a new leave type (Admin only)
    /// </summary>
    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<LeaveTypeDto>> CreateLeaveType([FromBody] CreateLeaveTypeRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
            return BadRequest("Name is required");

        // Check for duplicate name
        if (await _context.LeaveTypes.AnyAsync(lt => lt.CompanyId == CurrentCompanyId && lt.Name == request.Name))
            return BadRequest("Leave type with this name already exists");

        var leaveType = new LeaveTypeDefinition
        {
            Name = request.Name,
            DefaultDays = request.DefaultDays,
            CompanyId = CurrentCompanyId,
            IsActive = true
        };

        _context.LeaveTypes.Add(leaveType);
        await _context.SaveChangesAsync();

        // Create balances for all existing users in company
        var users = await _context.Users
            .Where(u => u.CompanyId == CurrentCompanyId)
            .ToListAsync();

        foreach (var user in users)
        {
            _context.LeaveBalances.Add(new LeaveBalance
            {
                UserId = user.Id,
                LeaveTypeId = leaveType.Id,
                TotalDays = leaveType.DefaultDays,
                UsedDays = 0
            });
        }
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetLeaveTypes), new LeaveTypeDto
        {
            Id = leaveType.Id,
            Name = leaveType.Name,
            DefaultDays = leaveType.DefaultDays,
            IsActive = leaveType.IsActive
        });
    }

    /// <summary>
    /// Update a leave type (Admin only)
    /// </summary>
    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<ActionResult> UpdateLeaveType(int id, [FromBody] UpdateLeaveTypeRequest request)
    {
        var leaveType = await _context.LeaveTypes
            .FirstOrDefaultAsync(lt => lt.Id == id && lt.CompanyId == CurrentCompanyId);

        if (leaveType == null)
            return NotFound("Leave type not found");

        if (!string.IsNullOrWhiteSpace(request.Name))
            leaveType.Name = request.Name;

        if (request.DefaultDays.HasValue)
            leaveType.DefaultDays = request.DefaultDays.Value;

        await _context.SaveChangesAsync();
        return Ok();
    }

    /// <summary>
    /// Delete (deactivate) a leave type (Admin only)
    /// </summary>
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteLeaveType(int id)
    {
        var leaveType = await _context.LeaveTypes
            .FirstOrDefaultAsync(lt => lt.Id == id && lt.CompanyId == CurrentCompanyId);

        if (leaveType == null)
            return NotFound("Leave type not found");

        leaveType.IsActive = false;
        await _context.SaveChangesAsync();
        return NoContent();
    }
}

public class LeaveTypeDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int DefaultDays { get; set; }
    public bool IsActive { get; set; }
}

public class CreateLeaveTypeRequest
{
    public string Name { get; set; } = string.Empty;
    public int DefaultDays { get; set; }
}

public class UpdateLeaveTypeRequest
{
    public string? Name { get; set; }
    public int? DefaultDays { get; set; }
}
