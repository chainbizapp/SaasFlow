using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SaasFlow.Core.DTOs.ProjectManagement;
using SaasFlow.Core.Entities.ProjectManagement;
using SaasFlow.Core.Enums;
using SaasFlow.Core.Interfaces;
using System.Security.Claims;

namespace SaasFlow.Api.Controllers;

/// <summary>
/// API Controller for Project Management - Projects.
/// </summary>
[ApiController]
[Route("api/pm/projects")]
[Authorize]
public class PMProjectsController : ControllerBase
{
    private readonly IProjectManagementService _projectService;
    private readonly ILogger<PMProjectsController> _logger;

    public PMProjectsController(
        IProjectManagementService projectService,
        ILogger<PMProjectsController> logger)
    {
        _projectService = projectService;
        _logger = logger;
    }

    private int GetCompanyId() => int.Parse(User.FindFirstValue("companyId") ?? "0");
    private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier) ?? "0");

    /// <summary>
    /// List all projects for the current user's company.
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetProjects(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] PMProjectStatus? status = null,
        [FromQuery] int? ownerId = null,
        [FromQuery] string? search = null,
        [FromQuery] string? sortBy = null,
        [FromQuery] string sortOrder = "desc")
    {
        var companyId = GetCompanyId();
        var sortDescending = sortOrder.Equals("desc", StringComparison.OrdinalIgnoreCase);

        var (items, totalCount) = await _projectService.GetProjectsAsync(
            companyId,
            status,
            ownerId,
            search,
            page,
            pageSize,
            sortBy,
            sortDescending);

        var dtos = items.Select(MapToDto).ToList();

        return Ok(new
        {
            data = dtos,
            pagination = new
            {
                currentPage = page,
                pageSize = pageSize,
                totalItems = totalCount,
                totalPages = (int)Math.Ceiling((double)totalCount / pageSize)
            }
        });
    }

    /// <summary>
    /// Get a single project by ID.
    /// </summary>
    [HttpGet("{id}")]
    public async Task<IActionResult> GetProject(int id)
    {
        var companyId = GetCompanyId();
        var project = await _projectService.GetProjectByIdAsync(id, companyId);

        if (project == null)
        {
            return NotFound(new { error = "Not found", message = $"Project with ID {id} not found", statusCode = 404 });
        }

        return Ok(MapToDto(project));
    }

    /// <summary>
    /// Create a new project.
    /// </summary>
    [HttpPost]
    public async Task<IActionResult> CreateProject([FromBody] CreatePMProjectDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var companyId = GetCompanyId();

        // Validate date range
        if (dto.EndDate < dto.StartDate)
        {
            return BadRequest(new { error = "Validation failed", message = "End date must be greater than or equal to start date", statusCode = 400 });
        }

        var project = new PMProject
        {
            CompanyId = companyId,
            Name = dto.Name,
            Description = dto.Description,
            OwnerId = dto.OwnerId,
            StartDate = dto.StartDate,
            EndDate = dto.EndDate,
            Status = dto.Status
        };

        try
        {
            var created = await _projectService.CreateProjectAsync(project);
            return CreatedAtAction(nameof(GetProject), new { id = created.Id }, MapToDto(created));
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = "Validation failed", message = ex.Message, statusCode = 400 });
        }
    }

    /// <summary>
    /// Update an existing project.
    /// </summary>
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateProject(int id, [FromBody] UpdatePMProjectDto dto)
    {
        var companyId = GetCompanyId();
        var project = await _projectService.GetProjectByIdAsync(id, companyId);

        if (project == null)
        {
            return NotFound(new { error = "Not found", message = $"Project with ID {id} not found", statusCode = 404 });
        }

        // Apply updates
        if (dto.Name != null) project.Name = dto.Name;
        if (dto.Description != null) project.Description = dto.Description;
        if (dto.OwnerId.HasValue) project.OwnerId = dto.OwnerId.Value;
        if (dto.StartDate.HasValue) project.StartDate = dto.StartDate.Value;
        if (dto.EndDate.HasValue) project.EndDate = dto.EndDate.Value;
        if (dto.Status.HasValue) project.Status = dto.Status.Value;

        // Validate date range
        if (project.EndDate < project.StartDate)
        {
            return BadRequest(new { error = "Validation failed", message = "End date must be greater than or equal to start date", statusCode = 400 });
        }

        try
        {
            var updated = await _projectService.UpdateProjectAsync(project);
            return Ok(MapToDto(updated));
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = "Validation failed", message = ex.Message, statusCode = 400 });
        }
    }

    /// <summary>
    /// Delete a project and all associated tasks.
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteProject(int id)
    {
        var companyId = GetCompanyId();
        var deleted = await _projectService.DeleteProjectAsync(id, companyId);

        if (!deleted)
        {
            return NotFound(new { error = "Not found", message = $"Project with ID {id} not found", statusCode = 404 });
        }

        return NoContent();
    }

    // ========== Member Operations ==========

    /// <summary>
    /// Get all members of a project.
    /// </summary>
    [HttpGet("{id}/members")]
    public async Task<IActionResult> GetProjectMembers(int id)
    {
        var members = await _projectService.GetProjectMembersAsync(id);
        var dtos = members.Select(m => new PMProjectMemberDto
        {
            Id = m.Id,
            ProjectId = m.ProjectId,
            UserId = m.UserId,
            FullName = m.User?.FullName ?? "",
            Email = m.User?.Email ?? "",
            ProjectRole = m.ProjectRole,
            CreatedAt = m.CreatedAt
        }).ToList();

        return Ok(dtos);
    }

    /// <summary>
    /// Add a user as a member of a project.
    /// </summary>
    [HttpPost("{id}/members")]
    public async Task<IActionResult> AddProjectMember(int id, [FromBody] AddPMProjectMemberDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var member = await _projectService.AddProjectMemberAsync(id, dto.UserId, dto.ProjectRole);
            return Ok(new PMProjectMemberDto
            {
                Id = member.Id,
                ProjectId = member.ProjectId,
                UserId = member.UserId,
                ProjectRole = member.ProjectRole,
                CreatedAt = member.CreatedAt
            });
        }
        catch (Exception ex)
        {
            return BadRequest(new { error = "Failed to add member", message = ex.Message });
        }
    }

    /// <summary>
    /// Remove a user from a project's members.
    /// </summary>
    [HttpDelete("{id}/members/{userId}")]
    public async Task<IActionResult> RemoveProjectMember(int id, int userId)
    {
        try
        {
            var removed = await _projectService.RemoveProjectMemberAsync(id, userId);
            if (!removed)
            {
                return NotFound(new { error = "Not found", message = "Member not found" });
            }
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = "Action not allowed", message = ex.Message });
        }
        catch (Exception ex)
        {
            return BadRequest(new { error = "Failed to remove member", message = ex.Message });
        }
    }

    private static PMProjectDto MapToDto(PMProject project)
    {
        return new PMProjectDto
        {
            Id = project.Id,
            Name = project.Name,
            Description = project.Description,
            OwnerId = project.OwnerId,
            OwnerName = project.Owner?.FullName ?? project.Owner?.Username ?? "",
            StartDate = project.StartDate,
            EndDate = project.EndDate,
            Duration = project.Duration,
            Status = project.Status,
            OverallProgress = project.OverallProgress,
            TaskCount = project.Tasks?.Count ?? 0,
            CreatedAt = project.CreatedAt,
            UpdatedAt = project.UpdatedAt
        };
    }
}
