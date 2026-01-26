using LeaveFlow.Core.Entities.Finance;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Core.Interfaces.Finance;
using LeaveFlow.Infrastructure.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LeaveFlow.Api.Controllers.Finance;

[Authorize(Policy = "Finance")]
[ApiController]
[Route("api/finance/bills")]
public class BillsController : ControllerBase
{
    private readonly IBillService _billService;
    private readonly ICurrentUserService _currentUserService;

    public BillsController(IBillService billService, ICurrentUserService currentUserService)
    {
        _billService = billService;
        _currentUserService = currentUserService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Bill>>> GetList([FromQuery] DocumentStatus? status, [FromQuery] int? vendorId)
    {
        var bills = await _billService.GetListAsync(status, vendorId);
        return Ok(bills);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Bill>> GetById(int id)
    {
        var bill = await _billService.GetByIdAsync(id);
        if (bill == null) return NotFound();
        if (bill.CompanyId != _currentUserService.CompanyId) return NotFound();

        return Ok(bill);
    }

    [HttpPost]
    public async Task<ActionResult<Bill>> Create(Bill bill)
    {
        var companyId = _currentUserService.CompanyId;
        var userId = int.Parse(_currentUserService.UserId ?? "0");

        bill.CompanyId = companyId;
        bill.CreatedById = userId;

        if (!bill.LineItems.Any())
        {
            return BadRequest("Bill must have at least one line item");
        }

        var created = await _billService.CreateAsync(bill);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<Bill>> Update(int id, Bill bill)
    {
        if (id != bill.Id) return BadRequest();
        
        var userId = int.Parse(_currentUserService.UserId ?? "0");
        bill.UpdatedById = userId;

        var existing = await _billService.GetByIdAsync(id);
        if (existing == null) return NotFound();
        if (existing.CompanyId != _currentUserService.CompanyId) return NotFound();

        // Preserve protected fields
        bill.CompanyId = existing.CompanyId;
        bill.BillNumber = existing.BillNumber;
        bill.CreatedById = existing.CreatedById;
        bill.CreatedAt = existing.CreatedAt;
        bill.Status = existing.Status; // Status changes handled separately? Usually yes, but UpdateAsync handles reclac. 
        // If user wants to edit Approved bill? Usually blocked?
        if (existing.Status >= DocumentStatus.Approved)
        {
            return BadRequest("Cannot edit approved bill");
        }

        var updated = await _billService.UpdateAsync(bill);
        return Ok(updated);
    }

    [HttpPost("{id}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromQuery] DocumentStatus status)
    {
        var bill = await _billService.GetByIdAsync(id);
        if (bill == null) return NotFound();
        if (bill.CompanyId != _currentUserService.CompanyId) return NotFound();

        await _billService.UpdateStatusAsync(id, status, int.Parse(_currentUserService.UserId ?? "0"));
        return Ok();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var bill = await _billService.GetByIdAsync(id);
        if (bill == null) return NotFound();
        if (bill.CompanyId != _currentUserService.CompanyId) return NotFound();

        // Prevent delete if approved/paid?
        if (bill.Status >= DocumentStatus.Approved && bill.Status != DocumentStatus.Cancelled)
        {
             return BadRequest("Cannot delete approved/paid bill");
        }

        await _billService.DeleteAsync(id);
        return NoContent();
    }
}
