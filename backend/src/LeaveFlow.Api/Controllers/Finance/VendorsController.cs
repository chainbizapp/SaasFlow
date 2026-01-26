using LeaveFlow.Core.Entities.Finance;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Core.Interfaces.Finance;
using LeaveFlow.Infrastructure.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LeaveFlow.Api.Controllers.Finance;

[Authorize(Policy = "Finance")]
[ApiController]
[Route("api/finance/vendors")]
public class VendorsController : ControllerBase
{
    private readonly IVendorService _vendorService;
    private readonly ICurrentUserService _currentUserService;

    public VendorsController(IVendorService vendorService, ICurrentUserService currentUserService)
    {
        _vendorService = vendorService;
        _currentUserService = currentUserService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Vendor>>> GetList([FromQuery] bool includeInactive = false)
    {
        var companyId = _currentUserService.CompanyId;
        if (companyId == 0) return BadRequest("User has no company context");

        var vendors = await _vendorService.GetListAsync(includeInactive);
        return Ok(vendors);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Vendor>> GetById(int id)
    {
        var vendor = await _vendorService.GetByIdAsync(id);
        if (vendor == null) return NotFound();
        if (vendor.CompanyId != _currentUserService.CompanyId) return NotFound();

        return Ok(vendor);
    }

    [HttpPost]
    public async Task<ActionResult<Vendor>> Create(Vendor vendor)
    {
        var companyId = _currentUserService.CompanyId;
        var userId = int.Parse(_currentUserService.UserId ?? "0");

        vendor.CompanyId = companyId;
        vendor.CreatedById = userId;

        var created = await _vendorService.CreateAsync(vendor);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<Vendor>> Update(int id, Vendor vendor)
    {
        if (id != vendor.Id) return BadRequest();
        
        var userId = int.Parse(_currentUserService.UserId ?? "0");
        vendor.UpdatedById = userId;

        var existing = await _vendorService.GetByIdAsync(id);
        if (existing == null) return NotFound();
        if (existing.CompanyId != _currentUserService.CompanyId) return NotFound();
        
        // Preserve CompanyId and Created info
        vendor.CompanyId = existing.CompanyId;
        vendor.CreatedById = existing.CreatedById;
        vendor.CreatedAt = existing.CreatedAt;
        
        var updated = await _vendorService.UpdateAsync(vendor);
        return Ok(updated);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var vendor = await _vendorService.GetByIdAsync(id);
        if (vendor == null) return NotFound();
        if (vendor.CompanyId != _currentUserService.CompanyId) return NotFound();

        await _vendorService.DeleteAsync(id);
        return NoContent();
    }
}
