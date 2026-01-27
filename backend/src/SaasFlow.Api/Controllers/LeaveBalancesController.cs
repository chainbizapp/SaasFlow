using SaasFlow.Core.DTOs;
using SaasFlow.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace SaasFlow.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/leave-balances")]
public class LeaveBalancesController : CompanyScopedController
{
    private readonly AppDbContext _context;

    public LeaveBalancesController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<LeaveBalanceDto>>> GetBalances()
    {
        var balances = await _context.LeaveBalances
            .Include(lb => lb.LeaveType)
            .Where(lb => lb.UserId == CurrentUserId)
            .Select(lb => new LeaveBalanceDto
            {
                Id = lb.Id,
                Type = lb.LeaveType!.Name,
                TotalDays = lb.TotalDays,
                UsedDays = lb.UsedDays,
                RemainingDays = lb.RemainingDays
            })
            .ToListAsync();

        return Ok(balances);
    }
}
