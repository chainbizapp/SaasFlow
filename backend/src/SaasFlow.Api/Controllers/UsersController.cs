using SaasFlow.Core.DTOs;
using SaasFlow.Core.Entities;
using SaasFlow.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace SaasFlow.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class UsersController : CompanyScopedController
{
    private readonly AppDbContext _context;

    public UsersController(AppDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Get all users in the current company
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<TeamMemberDto>>> GetCompanyMembers()
    {
        bool isAdmin = User.IsInRole("Admin");
        var members = await _context.Users
            .Include(u => u.LeaveBalances)
                .ThenInclude(lb => lb.LeaveType)
            .Include(u => u.Approver)
            .Where(u => u.CompanyId == CurrentCompanyId)
            .OrderBy(u => u.FullName)
            .Select(u => new TeamMemberDto
            {
                Id = u.Id,
                FullName = u.FullName,
                Email = u.Email,
                JobTitle = u.JobTitle,
                Role = u.Role,
                ApproverId = u.ApproverId,
                ApproverName = u.Approver != null ? u.Approver.FullName : null,
                ReviewerIds = _context.UserReviewers.Where(ur => ur.UserId == u.Id).Select(ur => ur.ReviewerId).ToList(),
                ReviewerNames = _context.UserReviewers.Where(ur => ur.UserId == u.Id).Select(ur => ur.Reviewer.FullName).ToList(),
                TaskNickName = u.TaskNickName,
                CreatedAt = u.CreatedAt,
                LeaveBalances = isAdmin ? u.LeaveBalances.Select(lb => new LeaveBalanceDetailDto
                {
                    Id = lb.Id,
                    LeaveTypeId = lb.LeaveTypeId,
                    LeaveTypeName = lb.LeaveType!.Name,
                    TotalDays = lb.TotalDays,
                    UsedDays = lb.UsedDays,
                    RemainingDays = lb.RemainingDays
                }).ToList() : new List<LeaveBalanceDetailDto>()
            })
            .ToListAsync();

        return Ok(members);
    }

    /// <summary>
    /// Update leave balance for a user (Admin only)
    /// </summary>
    [Authorize(Roles = "Admin")]
    [HttpPut("{userId}/balances/{leaveTypeId}")]
    public async Task<ActionResult> UpdateUserBalance(int userId, int leaveTypeId, [FromBody] UpdateBalanceRequest request)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Id == userId && u.CompanyId == CurrentCompanyId);

        if (user == null)
            return NotFound("User not found");

        var balance = await _context.LeaveBalances
            .FirstOrDefaultAsync(lb => lb.UserId == userId && lb.LeaveTypeId == leaveTypeId);

        if (balance == null)
        {
            // Create new balance if doesn't exist
            balance = new LeaveBalance
            {
                UserId = userId,
                LeaveTypeId = leaveTypeId,
                TotalDays = request.TotalDays,
                UsedDays = 0
            };
            _context.LeaveBalances.Add(balance);
        }
        else
        {
            balance.TotalDays = request.TotalDays;
        }

        await _context.SaveChangesAsync();
        return Ok();
    }
    /// <summary>
    /// Update approver for a user (Admin only)
    /// </summary>
    [Authorize(Roles = "Admin")]
    [HttpPut("{userId}/approver")]
    public async Task<ActionResult> UpdateUserApprover(int userId, [FromBody] UpdateApproverRequest request)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Id == userId && u.CompanyId == CurrentCompanyId);

        if (user == null)
            return NotFound("User not found");

        if (request.ApproverId.HasValue)
        {
            var approver = await _context.Users
                .FirstOrDefaultAsync(u => u.Id == request.ApproverId && u.CompanyId == CurrentCompanyId);
            
            if (approver == null)
                return BadRequest("Approver not found in this company");
        }

        user.ApproverId = request.ApproverId;
        await _context.SaveChangesAsync();
        
        return Ok();
    }
    /// <summary>
    /// Update role for a user (Admin only)
    /// </summary>
    [Authorize(Roles = "Admin")]
    [HttpPut("{userId}/role")]
    public async Task<ActionResult> UpdateUserRole(int userId, [FromBody] UpdateRoleRequest request)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Id == userId && u.CompanyId == CurrentCompanyId);

        if (user == null)
            return NotFound("User not found");
        
        // Prevent changing own role to lose access
        // Ideally checking if user is the last admin etc, but for now simple check
        // if (user.Id == int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier))) ...

        user.Role = request.Role;
        await _context.SaveChangesAsync();
        
        return Ok();
    }

    /// <summary>
    /// Update task nickname for a user (Admin only)
    /// </summary>
    [Authorize(Roles = "Admin")]
    [HttpPut("{userId}/task-nickname")]
    public async Task<ActionResult> UpdateUserTaskNickName(int userId, [FromBody] UpdateTaskNickNameRequest request)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Id == userId && u.CompanyId == CurrentCompanyId);

        if (user == null)
            return NotFound("User not found");

        user.TaskNickName = request.TaskNickName;
        await _context.SaveChangesAsync();
        
        return Ok();
    }
    /// <summary>
    /// Update reviewers for a user (Admin only)
    /// </summary>
    [Authorize(Roles = "Admin")]
    [HttpPut("{userId}/reviewers")]
    public async Task<ActionResult> UpdateUserReviewers(int userId, [FromBody] UpdateReviewersRequest request)
    {
        var user = await _context.Users
            .Include(u => u.Company)
            .FirstOrDefaultAsync(u => u.Id == userId && u.CompanyId == CurrentCompanyId);

        if (user == null)
            return NotFound("User not found");

        // Validate reviewers exist and belong to same company
        if (request.ReviewerIds != null && request.ReviewerIds.Any())
        {
            var reviewerCount = await _context.Users
                .CountAsync(u => request.ReviewerIds.Contains(u.Id) && u.CompanyId == CurrentCompanyId);
            
            if (reviewerCount != request.ReviewerIds.Count)
                return BadRequest("Some reviewers not found in this company");
        }

        // Remove existing reviewers
        var existingReviewers = await _context.UserReviewers
            .Where(ur => ur.UserId == userId)
            .ToListAsync();
        
        _context.UserReviewers.RemoveRange(existingReviewers);

        // Add new reviewers
        if (request.ReviewerIds != null && request.ReviewerIds.Any())
        {
            var newReviewers = request.ReviewerIds.Select(rid => new UserReviewer
            {
                UserId = userId,
                ReviewerId = rid
            });
            await _context.UserReviewers.AddRangeAsync(newReviewers);
        }

        await _context.SaveChangesAsync();
        
        return Ok();
    }

    /// <summary>
    /// Delete a user from the company (Admin only)
    /// </summary>
    [Authorize(Roles = "Admin")]
    [HttpDelete("{userId}")]
    public async Task<ActionResult> DeleteUser(int userId)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Id == userId && u.CompanyId == CurrentCompanyId);

        if (user == null)
            return NotFound("User not found");

        // Prevent deleting self (using ClaimTypes from System.Security.Claims)
        var currentUserIdClaim = User.FindFirstValue(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (currentUserIdClaim != null && user.Id == int.Parse(currentUserIdClaim))
            return BadRequest("You cannot delete yourself.");

        _context.Users.Remove(user);
        await _context.SaveChangesAsync();
        
        return Ok();
    }
}

public class UpdateReviewersRequest
{
    public List<int> ReviewerIds { get; set; } = new();
}

public class TeamMemberDto
{
    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? JobTitle { get; set; }
    public string Role { get; set; } = string.Empty;
    public int? ApproverId { get; set; }
    public string? ApproverName { get; set; }
    public List<int> ReviewerIds { get; set; } = new();
    public List<string> ReviewerNames { get; set; } = new();
    public string? TaskNickName { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<LeaveBalanceDetailDto> LeaveBalances { get; set; } = new();
}

public class LeaveBalanceDetailDto
{
    public int Id { get; set; }
    public int LeaveTypeId { get; set; }
    public string LeaveTypeName { get; set; } = string.Empty;
    public int TotalDays { get; set; }
    public int UsedDays { get; set; }
    public int RemainingDays { get; set; }
}

public class UpdateBalanceRequest
{
    public int TotalDays { get; set; }
}

public class UpdateApproverRequest
{
    public int? ApproverId { get; set; }
}

public class UpdateRoleRequest
{
    public string Role { get; set; } = string.Empty;
}

public class UpdateTaskNickNameRequest
{
    public string? TaskNickName { get; set; }
}
