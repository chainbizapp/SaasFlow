using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SaasFlow.Core.Entities;
using SaasFlow.Core.Interfaces;
using SaasFlow.Infrastructure.Auth;

namespace SaasFlow.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/hr/checklists")]
public class ChecklistController : ControllerBase
{
    private readonly IChecklistService _checklistService;
    private readonly ICurrentUserService _currentUserService;

    public ChecklistController(IChecklistService checklistService, ICurrentUserService currentUserService)
    {
        _checklistService = checklistService;
        _currentUserService = currentUserService;
    }

    private int GetCompanyId()
    {
        return _currentUserService.CompanyId;
    }

    private int? GetUserId()
    {
        if (int.TryParse(_currentUserService.UserId, out int userId)) return userId;
        return null;
    }

    [HttpGet("employee/{employeeId}")]
    [Authorize(Policy = "Manager")]
    public async Task<ActionResult<ChecklistDto>> GetByEmployee(int employeeId)
    {
        var companyId = GetCompanyId();
        var checklist = await _checklistService.GetByEmployeeAsync(employeeId, companyId);
        
        if (checklist == null) return NotFound("No checklist found for this employee.");

        return Ok(MapToDto(checklist));
    }

    [HttpPost("onboarding/{employeeId}")]
    [Authorize(Policy = "HRAdmin")]
    public async Task<ActionResult<ChecklistDto>> CreateOnboarding(int employeeId)
    {
        var companyId = GetCompanyId();
        var checklist = await _checklistService.CreateOnboardingChecklistAsync(companyId, employeeId, "Onboarding");
        return Ok(MapToDto(checklist));
    }

    [HttpPost("offboarding/{employeeId}")]
    [Authorize(Policy = "HRAdmin")]
    public async Task<ActionResult<ChecklistDto>> CreateOffboarding(int employeeId)
    {
        var companyId = GetCompanyId();
        var checklist = await _checklistService.CreateOnboardingChecklistAsync(companyId, employeeId, "Offboarding");
        return Ok(MapToDto(checklist));
    }

    [HttpPut("items/{itemId}/toggle")]
    [Authorize(Policy = "Manager")]
    public async Task<ActionResult<ChecklistItemDto>> ToggleItem(int itemId, [FromBody] ToggleItemRequest request)
    {
        var companyId = GetCompanyId();
        var userId = GetUserId();
        
        var item = await _checklistService.ToggleItemAsync(itemId, companyId, request.IsCompleted, userId);
        
        return Ok(new ChecklistItemDto
        {
            Id = item.Id,
            Description = item.Description,
            IsCompleted = item.IsCompleted,
            CompletedAt = item.CompletedAt,
            DependencyType = item.DependencyType
        });
    }

    private static ChecklistDto MapToDto(OnboardingChecklist c)
    {
        return new ChecklistDto
        {
            Id = c.Id,
            EmployeeId = c.EmployeeId,
            Title = c.Title,
            Status = c.Status,
            Progress = c.Progress,
            CreatedAt = c.CreatedAt,
            CompletedAt = c.CompletedAt,
            Items = c.Items.Select(i => new ChecklistItemDto
            {
                Id = i.Id,
                Description = i.Description,
                IsCompleted = i.IsCompleted,
                CompletedAt = i.CompletedAt,
                DependencyType = i.DependencyType
            }).ToList()
        };
    }
}

public class ToggleItemRequest
{
    public bool IsCompleted { get; set; }
}

public class ChecklistDto
{
    public int Id { get; set; }
    public int EmployeeId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int Progress { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public List<ChecklistItemDto> Items { get; set; } = new();
}

public class ChecklistItemDto
{
    public int Id { get; set; }
    public string Description { get; set; } = string.Empty;
    public bool IsCompleted { get; set; }
    public DateTime? CompletedAt { get; set; }
    public string? DependencyType { get; set; }
}
