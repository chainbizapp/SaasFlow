using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SaasFlow.Core.DTOs;
using SaasFlow.Core.Interfaces;

namespace SaasFlow.Api.Controllers;

[ApiController]
[Route("api/custom-fields")]
[Authorize]
public class CustomFieldsController : CompanyScopedController
{
    private readonly ICustomFieldService _customFieldService;

    public CustomFieldsController(ICustomFieldService customFieldService)
    {
        _customFieldService = customFieldService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string targetEntity = "Employee", [FromQuery] bool includeInactive = false)
    {
        var fields = await _customFieldService.GetAllAsync(CurrentCompanyId, targetEntity, includeInactive);
        return Ok(fields);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> Get(int id)
    {
        var field = await _customFieldService.GetByIdAsync(id, CurrentCompanyId);
        if (field == null) return NotFound();
        return Ok(field);
    }

    [HttpPost]
    [Authorize(Policy = "HRAdmin")]
    public async Task<IActionResult> Create(CreateCustomFieldRequest request)
    {
        try
        {
            var field = await _customFieldService.CreateAsync(CurrentCompanyId, request);
            return CreatedAtAction(nameof(Get), new { id = field.Id }, field);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "HRAdmin")]
    public async Task<IActionResult> Update(int id, UpdateCustomFieldRequest request)
    {
        try
        {
            var field = await _customFieldService.UpdateAsync(id, CurrentCompanyId, request);
            return Ok(field);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    [HttpDelete("{id}")]
    [Authorize(Policy = "HRAdmin")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            await _customFieldService.DeleteAsync(id, CurrentCompanyId);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }
}
