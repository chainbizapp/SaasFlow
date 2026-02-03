using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SaasFlow.Core.Entities;
using SaasFlow.Core.Interfaces;
using SaasFlow.Infrastructure.Auth;

namespace SaasFlow.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/hr/assets")]
public class AssetsController : ControllerBase
{
    private readonly IAssetService _assetService;
    private readonly ICurrentUserService _currentUserService;

    public AssetsController(IAssetService assetService, ICurrentUserService currentUserService)
    {
        _assetService = assetService;
        _currentUserService = currentUserService;
    }

    private int GetCompanyId()
    {
        return _currentUserService.CompanyId;
    }

    private int GetUserId()
    {
        if (int.TryParse(_currentUserService.UserId, out int userId)) return userId;
        throw new UnauthorizedAccessException("Invalid User ID.");
    }

    [HttpGet]
    [Authorize(Policy = "HRAdmin")]
    public async Task<ActionResult<IEnumerable<AssetAssignmentDto>>> GetAll([FromQuery] string? status)
    {
        var companyId = GetCompanyId();
        AssetStatus? assetStatus = null;
        if (!string.IsNullOrEmpty(status) && Enum.TryParse<AssetStatus>(status, true, out var parsed))
        {
            assetStatus = parsed;
        }

        var assets = await _assetService.GetAllAsync(companyId, assetStatus);
        return Ok(assets.Select(MapToDto));
    }

    [HttpGet("employee/{employeeId}")]
    [Authorize(Policy = "Manager")]
    public async Task<ActionResult<IEnumerable<AssetAssignmentDto>>> GetByEmployee(int employeeId)
    {
        var companyId = GetCompanyId();
        var assets = await _assetService.GetByEmployeeAsync(employeeId, companyId);
        return Ok(assets.Select(MapToDto));
    }

    [HttpPost]
    [Authorize(Policy = "HRAdmin")]
    public async Task<ActionResult<AssetAssignmentDto>> Assign([FromBody] AssignAssetRequest request)
    {
        var companyId = GetCompanyId();
        var userId = GetUserId();

        var asset = await _assetService.AssignAsync(companyId, request.EmployeeId, request.AssetName, 
            request.AssignedDate, request.SerialNumber, request.AssetId, userId);

        return CreatedAtAction(nameof(GetByEmployee), new { employeeId = request.EmployeeId }, MapToDto(asset));
    }

    [HttpPost("{id}/return")]
    [Authorize(Policy = "HRAdmin")]
    public async Task<ActionResult<AssetAssignmentDto>> Return(int id, [FromBody] ReturnAssetRequest request)
    {
        var companyId = GetCompanyId();
        var status = Enum.TryParse<AssetStatus>(request.Status, true, out var s) ? s : AssetStatus.Returned;
        
        var asset = await _assetService.ReturnAsync(id, companyId, request.ReturnDate, request.ReturnedCondition, status);
        return Ok(MapToDto(asset));
    }

    [HttpDelete("{id}")]
    [Authorize(Policy = "HRAdmin")]
    public async Task<ActionResult> Delete(int id)
    {
         var companyId = GetCompanyId();
         await _assetService.DeleteAsync(id, companyId);
         return NoContent();
    }

    private static AssetAssignmentDto MapToDto(AssetAssignment a)
    {
        return new AssetAssignmentDto
        {
            Id = a.Id,
            EmployeeId = a.EmployeeId,
            EmployeeName = a.Employee?.FullName,
            AssetName = a.AssetName,
            SerialNumber = a.SerialNumber,
            AssetId = a.AssetId,
            AssignedDate = a.AssignedDate.ToString("yyyy-MM-dd"),
            ReturnDate = a.ReturnDate?.ToString("yyyy-MM-dd"),
            Status = a.Status.ToString(),
            ReturnedCondition = a.ReturnedCondition,
            AssignedByName = a.AssignedBy?.FullName
        };
    }
}

public class AssignAssetRequest
{
    public int EmployeeId { get; set; }
    public string AssetName { get; set; } = string.Empty;
    public string? SerialNumber { get; set; }
    public string? AssetId { get; set; }
    public DateTime AssignedDate { get; set; }
}

public class ReturnAssetRequest
{
    public DateTime ReturnDate { get; set; }
    public string? ReturnedCondition { get; set; }
    public string? Status { get; set; }
}

public class AssetAssignmentDto
{
    public int Id { get; set; }
    public int EmployeeId { get; set; }
    public string? EmployeeName { get; set; }
    public string AssetName { get; set; } = string.Empty;
    public string? SerialNumber { get; set; }
    public string? AssetId { get; set; }
    public string AssignedDate { get; set; } = string.Empty;
    public string? ReturnDate { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? ReturnedCondition { get; set; }
    public string? AssignedByName { get; set; }
}
