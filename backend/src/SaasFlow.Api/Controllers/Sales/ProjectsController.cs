using SaasFlow.Core.Entities.Sales;
using SaasFlow.Core.Enums;
using SaasFlow.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace SaasFlow.Api.Controllers.Sales;

[ApiController]
[Route("api/sales/projects")]
[Authorize]
public class ProjectsController : ControllerBase
{
    private readonly IProjectService _projectService;
    private readonly ILogger<ProjectsController> _logger;

    public ProjectsController(IProjectService projectService, ILogger<ProjectsController> logger)
    {
        _projectService = projectService;
        _logger = logger;
    }

    private int GetCompanyId() => int.Parse(User.FindFirstValue("companyId") ?? "0");
    private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier) ?? "0");

    /// <summary>
    /// Get paginated list of projects
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ProjectListResponse>> GetProjects(
        [FromQuery] string? search,
        [FromQuery] ProjectStatus? status,
        [FromQuery] int? customerId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? sortBy = null,
        [FromQuery] bool sortDescending = false,
        [FromQuery] bool? showInTaskBoard = null)
    {
        var companyId = GetCompanyId();
        var (items, totalCount) = await _projectService.GetListAsync(
            companyId, status, customerId, search, page, pageSize, sortBy, sortDescending, showInTaskBoard);

        return Ok(new ProjectListResponse
        {
            Items = items.Select(MapToDto),
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize,
            TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize)
        });
    }

    /// <summary>
    /// Get project by ID
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<ProjectDto>> GetProject(int id)
    {
        var project = await _projectService.GetByIdAsync(id, GetCompanyId());
        if (project == null)
            return NotFound();

        return Ok(MapToDto(project));
    }

    /// <summary>
    /// Create a new project
    /// </summary>
    [HttpPost]
    [Authorize(Policy = "Sales")]
    public async Task<ActionResult<ProjectDto>> CreateProject([FromBody] CreateProjectRequest request)
    {
        var userId = GetUserId();
        var project = new Project
        {
            CompanyId = GetCompanyId(),
            Name = request.Name,
            Description = request.Description,
            CustomerId = request.CustomerId,
            QuotationId = request.QuotationId,
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            Value = request.Value,
            Tags = request.Tags,
            ShowInTaskBoard = request.ShowInTaskBoard,
            CreatedById = userId
        };

        var created = await _projectService.CreateAsync(project);
        return CreatedAtAction(nameof(GetProject), new { id = created.Id }, MapToDto(created));
    }

    /// <summary>
    /// Update an existing project
    /// </summary>
    [HttpPut("{id}")]
    [Authorize(Policy = "Sales")]
    public async Task<ActionResult<ProjectDto>> UpdateProject(int id, [FromBody] UpdateProjectRequest request)
    {
        var companyId = GetCompanyId();
        var project = await _projectService.GetByIdAsync(id, companyId);
        
        if (project == null)
            return NotFound();

        project.Name = request.Name;
        project.Description = request.Description;
        project.StartDate = request.StartDate;
        project.EndDate = request.EndDate;
        project.Value = request.Value;
        project.Tags = request.Tags;
        project.ShowInTaskBoard = request.ShowInTaskBoard;
        project.UpdatedById = GetUserId();

        // Status update is handled separately via UpdateStatus endpoint typically, but can allow here too
        if (request.Status.HasValue)
        {
            project.Status = request.Status.Value;
        }

        var updated = await _projectService.UpdateAsync(project);
        return Ok(MapToDto(updated));
    }

    /// <summary>
    /// Update project status (Kanban move)
    /// </summary>
    [HttpPatch("{id}/status")]
    [Authorize(Policy = "Sales")]
    public async Task<ActionResult<ProjectDto>> UpdateStatus(int id, [FromBody] UpdateStatusRequest request)
    {
        try
        {
            var updated = await _projectService.UpdateStatusAsync(
                id, GetCompanyId(), request.Status, GetUserId());
            return Ok(MapToDto(updated));
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    /// <summary>
    /// Delete a project
    /// </summary>
    [HttpDelete("{id}")]
    [Authorize(Policy = "Sales")]
    public async Task<IActionResult> DeleteProject(int id)
    {
        var result = await _projectService.DeleteAsync(id, GetCompanyId());
        if (!result)
            return NotFound();

        return NoContent();
    }

    /// <summary>
    /// Get projects grouped by status for pipeline view
    /// </summary>
    [HttpGet("pipeline")]
    [Authorize(Policy = "Sales")]
    public async Task<ActionResult<Dictionary<string, IEnumerable<ProjectDto>>>> GetPipeline(
        [FromQuery] string? search,
        [FromQuery] int? customerId)
    {
        var pipeline = await _projectService.GetPipelineAsync(GetCompanyId(), search, customerId);
        
        // Convert Dictionary<Enum, List<Entity>> to Dictionary<string, List<Dto>>
        var result = pipeline.ToDictionary(
            kvp => kvp.Key.ToString(),
            kvp => kvp.Value.Select(MapToDto)
        );

        return Ok(result);
    }

    /// <summary>
    /// Get projects visible in task board
    /// </summary>
    [HttpGet("taskboard")]
    public async Task<ActionResult<IEnumerable<TaskBoardProjectDto>>> GetTaskBoardProjects()
    {
        var projects = await _projectService.GetTaskBoardProjectsAsync(GetCompanyId());
        return Ok(projects.Select(p => new TaskBoardProjectDto { Id = p.Id, Name = p.Name }));
    }

    // Mapping
    private static ProjectDto MapToDto(Project p) => new()
    {
        Id = p.Id,
        Name = p.Name,
        Description = p.Description,
        Status = p.Status,
        CustomerId = p.CustomerId,
        CustomerName = p.Customer?.CompanyName ?? "Unknown",
        QuotationId = p.QuotationId,
        QuotationNo = p.Quotation?.QuotationNo,
        StartDate = p.StartDate,
        EndDate = p.EndDate,
        Value = p.Value,
        Tags = p.Tags,
        ShowInTaskBoard = p.ShowInTaskBoard,
        CreatedAt = p.CreatedAt,
        CreatedByName = p.CreatedBy?.FullName,
        UpdatedAt = p.UpdatedAt
    };
}

// DTOs
public class ProjectDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public ProjectStatus Status { get; set; }
    public int CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public int? QuotationId { get; set; }
    public string? QuotationNo { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public decimal Value { get; set; }
    public string? Tags { get; set; }
    public bool ShowInTaskBoard { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? CreatedByName { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class TaskBoardProjectDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
}

public class CreateProjectRequest
{
    public required string Name { get; set; }
    public string? Description { get; set; }
    public int CustomerId { get; set; }
    public int? QuotationId { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public decimal Value { get; set; }
    public string? Tags { get; set; }
    public bool ShowInTaskBoard { get; set; } = false;
}

public class UpdateProjectRequest
{
    public required string Name { get; set; }
    public string? Description { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public decimal Value { get; set; }
    public string? Tags { get; set; }
    public ProjectStatus? Status { get; set; }
    public bool ShowInTaskBoard { get; set; }
}

public class UpdateStatusRequest
{
    public ProjectStatus Status { get; set; }
}

public class ProjectListResponse
{
    public IEnumerable<ProjectDto> Items { get; set; } = [];
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages { get; set; }
}
