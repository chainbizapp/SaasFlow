using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SaasFlow.Core.DTOs.ProjectManagement;
using SaasFlow.Core.Entities.ProjectManagement;
using SaasFlow.Core.Enums;
using SaasFlow.Core.Interfaces;

namespace SaasFlow.Api.Controllers;

/// <summary>
/// API controller for Project Tasks operations.
/// </summary>
[Authorize]
[ApiController]
[Route("api/pm")]
public class PMProjectTasksController : ControllerBase
{
    private readonly IProjectManagementService _projectService;

    public PMProjectTasksController(IProjectManagementService projectService)
    {
        _projectService = projectService;
    }

    /// <summary>
    /// Get all tasks for a project (flat list).
    /// </summary>
    [HttpGet("projects/{projectId}/tasks")]
    public async Task<ActionResult<IEnumerable<PMProjectTaskDto>>> GetProjectTasks(
        int projectId,
        [FromQuery] PMTaskStatus? status = null,
        [FromQuery] int? responsibleUserId = null,
        [FromQuery] int? level = null)
    {
        var companyId = GetCompanyId();
        
        // Verify project belongs to company
        var project = await _projectService.GetProjectByIdAsync(projectId, companyId);
        if (project == null)
        {
            return NotFound(new { error = "Not found", message = $"Project with ID {projectId} not found", statusCode = 404 });
        }

        var tasks = await _projectService.GetTasksByProjectIdAsync(projectId, status, responsibleUserId, level);
        var dtos = tasks.Select(MapToDto).ToList();

        return Ok(dtos);
    }

    /// <summary>
    /// Get task tree for a project (hierarchical structure).
    /// </summary>
    [HttpGet("projects/{projectId}/tasks/tree")]
    public async Task<ActionResult<IEnumerable<PMProjectTaskTreeDto>>> GetProjectTaskTree(int projectId)
    {
        var companyId = GetCompanyId();
        
        var project = await _projectService.GetProjectByIdAsync(projectId, companyId);
        if (project == null)
        {
            return NotFound(new { error = "Not found", message = $"Project with ID {projectId} not found", statusCode = 404 });
        }

        var tasks = await _projectService.GetTaskTreeAsync(projectId);
        var dtos = tasks.OrderBy(t => t.Order).Select(MapToTreeDto).ToList();

        return Ok(dtos);
    }

    /// <summary>
    /// Create a new task in a project. Any project member can create tasks.
    /// </summary>
    [HttpPost("projects/{projectId}/tasks")]
    public async Task<ActionResult<PMProjectTaskDto>> CreateTask(int projectId, [FromBody] CreatePMProjectTaskDto dto)
    {
        var companyId = GetCompanyId();
        
        var project = await _projectService.GetProjectByIdAsync(projectId, companyId);
        if (project == null)
        {
            return NotFound(new { error = "Not found", message = $"Project with ID {projectId} not found", statusCode = 404 });
        }

        // Authorization: Any project member can add tasks
        if (!await IsProjectMemberAsync(project))
        {
            return StatusCode(403, new { error = "Forbidden", message = "Only project members can add tasks", statusCode = 403 });
        }

        try
        {
            var task = new PMProjectTask
            {
                ProjectId = projectId,
                ParentTaskId = dto.ParentTaskId,
                Name = dto.Name,
                Description = dto.Description,
                StartDate = dto.StartDate,
                EndDate = dto.EndDate,
                ResponsibleUserId = dto.ResponsibleUserId,
                Status = dto.Status,
                Progress = dto.Progress,
                Order = dto.Order ?? 0
            };

            var created = await _projectService.CreateTaskAsync(task);
            
            // Reload to get responsible user
            var reloaded = await _projectService.GetTaskByIdAsync(created.Id);
            
            return CreatedAtAction(nameof(GetTask), new { id = created.Id }, MapToDto(reloaded!));
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = "Bad request", message = ex.Message, statusCode = 400 });
        }
    }

    /// <summary>
    /// Get a single task by ID.
    /// </summary>
    [HttpGet("tasks/{id}")]
    public async Task<ActionResult<PMProjectTaskDto>> GetTask(int id)
    {
        var task = await _projectService.GetTaskByIdAsync(id);
        if (task == null)
        {
            return NotFound(new { error = "Not found", message = $"Task with ID {id} not found", statusCode = 404 });
        }

        // Verify company access through project
        var companyId = GetCompanyId();
        var project = await _projectService.GetProjectByIdAsync(task.ProjectId, companyId);
        if (project == null)
        {
            return NotFound(new { error = "Not found", message = $"Task with ID {id} not found", statusCode = 404 });
        }

        return Ok(MapToDto(task));
    }

    /// <summary>
    /// Update an existing task. Any project member can update.
    /// </summary>
    [HttpPut("tasks/{id}")]
    public async Task<ActionResult<PMProjectTaskDto>> UpdateTask(int id, [FromBody] UpdatePMProjectTaskDto dto)
    {
        var task = await _projectService.GetTaskByIdAsync(id);
        if (task == null)
        {
            return NotFound(new { error = "Not found", message = $"Task with ID {id} not found", statusCode = 404 });
        }

        // Verify company access through project
        var companyId = GetCompanyId();
        var project = await _projectService.GetProjectByIdAsync(task.ProjectId, companyId);
        if (project == null)
        {
            return NotFound(new { error = "Not found", message = $"Task with ID {id} not found", statusCode = 404 });
        }

        // Authorization: Any project member can update tasks
        if (!await IsProjectMemberAsync(project))
        {
            return StatusCode(403, new { error = "Forbidden", message = "Only project members can update tasks", statusCode = 403 });
        }

        try
        {
            // Apply updates
            if (dto.Name != null) task.Name = dto.Name;
            if (dto.Description != null) task.Description = dto.Description;
            if (dto.StartDate.HasValue) task.StartDate = dto.StartDate.Value;
            if (dto.EndDate.HasValue) task.EndDate = dto.EndDate.Value;
            if (dto.ResponsibleUserId.HasValue) task.ResponsibleUserId = dto.ResponsibleUserId.Value;
            if (dto.Status.HasValue) task.Status = dto.Status.Value;
            if (dto.Order.HasValue) task.Order = dto.Order.Value;
            
            // Only allow progress update on leaf tasks
            if (dto.Progress.HasValue && !task.ChildTasks.Any())
            {
                task.Progress = dto.Progress.Value;
            }

            var updated = await _projectService.UpdateTaskAsync(task);
            
            // Reload to get updated data
            var reloaded = await _projectService.GetTaskByIdAsync(updated.Id);
            
            return Ok(MapToDto(reloaded!));
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = "Bad request", message = ex.Message, statusCode = 400 });
        }
    }

    /// <summary>
    /// Delete a task. Any project member can delete tasks.
    /// </summary>
    [HttpDelete("tasks/{id}")]
    public async Task<IActionResult> DeleteTask(int id)
    {
        var task = await _projectService.GetTaskByIdAsync(id);
        if (task == null)
        {
            return NotFound(new { error = "Not found", message = $"Task with ID {id} not found", statusCode = 404 });
        }

        // Verify company access through project
        var companyId = GetCompanyId();
        var project = await _projectService.GetProjectByIdAsync(task.ProjectId, companyId);
        if (project == null)
        {
            return NotFound(new { error = "Not found", message = $"Task with ID {id} not found", statusCode = 404 });
        }

        // Authorization: Any project member can delete tasks
        if (!await IsProjectMemberAsync(project))
        {
            return StatusCode(403, new { error = "Forbidden", message = "Only project members can delete tasks", statusCode = 403 });
        }

        var result = await _projectService.DeleteTaskAsync(id);
        if (!result)
        {
            return NotFound(new { error = "Not found", message = $"Task with ID {id} not found", statusCode = 404 });
        }

        return NoContent();
    }

    /// <summary>
    /// Reorder tasks and update hierarchy. Any project member can reorder.
    /// </summary>
    [HttpPost("projects/{projectId}/tasks/reorder")]
    public async Task<IActionResult> ReorderTasks(int projectId, [FromBody] ReorderTasksDto dto)
    {
        var companyId = GetCompanyId();
        var project = await _projectService.GetProjectByIdAsync(projectId, companyId);
        if (project == null)
        {
            return NotFound(new { error = "Not found", message = $"Project with ID {projectId} not found", statusCode = 404 });
        }

        // Authorization: Any project member can reorder tasks
        if (!await IsProjectMemberAsync(project))
        {
            return StatusCode(403, new { error = "Forbidden", message = "Only project members can reorder tasks", statusCode = 403 });
        }

        await _projectService.UpdateTaskHierarchyAsync(projectId, dto.Updates);
        return NoContent();
    }

    /// <summary>
    /// Quick update task progress only (for leaf tasks). Any project member can update.
    /// </summary>
    [HttpPatch("tasks/{id}/progress")]
    public async Task<ActionResult<PMProjectTaskDto>> UpdateTaskProgress(int id, [FromBody] UpdateTaskProgressDto dto)
    {
        var task = await _projectService.GetTaskByIdAsync(id);
        if (task == null)
        {
            return NotFound(new { error = "Not found", message = $"Task with ID {id} not found", statusCode = 404 });
        }

        // Verify company access through project
        var companyId = GetCompanyId();
        var project = await _projectService.GetProjectByIdAsync(task.ProjectId, companyId);
        if (project == null)
        {
            return NotFound(new { error = "Not found", message = $"Task with ID {id} not found", statusCode = 404 });
        }

        // Authorization: Any project member can update progress
        if (!await IsProjectMemberAsync(project))
        {
            return StatusCode(403, new { error = "Forbidden", message = "Only project members can update progress", statusCode = 403 });
        }

        try
        {
            var updated = await _projectService.UpdateTaskProgressAsync(id, dto.Progress);
            
            // Reload to get updated data
            var reloaded = await _projectService.GetTaskByIdAsync(updated.Id);
            
            return Ok(MapToDto(reloaded!));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = "Bad request", message = ex.Message, statusCode = 400 });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = "Bad request", message = ex.Message, statusCode = 400 });
        }
    }

    // ========== Helper Methods ==========

    private int GetCompanyId()
    {
        // Try both claim names for compatibility (camelCase is primary, snake_case is fallback)
        var claim = User.FindFirst("companyId") ?? User.FindFirst("company_id");
        return claim != null ? int.Parse(claim.Value) : 0;
    }

    private int GetUserId()
    {
        // Try camelCase first (primary), then snake_case and 'sub' as fallbacks
        var claim = User.FindFirst("userId") ?? User.FindFirst("user_id") ?? User.FindFirst("sub");
        return claim != null ? int.Parse(claim.Value) : 0;
    }

    /// <summary>
    /// Check if current user is a member of the project (or the owner).
    /// </summary>
    private async Task<bool> IsProjectMemberAsync(PMProject project)
    {
        var userId = GetUserId();
        if (project.OwnerId == userId) return true;
        var members = await _projectService.GetProjectMembersAsync(project.Id);
        return members.Any(m => m.UserId == userId);
    }

    private static PMProjectTaskDto MapToDto(PMProjectTask task)
    {
        return new PMProjectTaskDto
        {
            Id = task.Id,
            ProjectId = task.ProjectId,
            ParentTaskId = task.ParentTaskId,
            Path = task.Path,
            Level = task.Level,
            Name = task.Name,
            Description = task.Description,
            StartDate = task.StartDate,
            EndDate = task.EndDate,
            Duration = task.Duration,
            ResponsibleUserId = task.ResponsibleUserId,
            ResponsibleUserName = task.ResponsibleUser?.FullName ?? task.ResponsibleUser?.Username ?? "",
            Status = task.Status,
            Progress = task.Progress,
            Order = task.Order,
            LinkedTaskItemId = task.LinkedTaskItemId,
            HasChildren = task.ChildTasks?.Any() ?? false,
            ChildCount = task.ChildTasks?.Count ?? 0,
            CreatedAt = task.CreatedAt,
            UpdatedAt = task.UpdatedAt
        };
    }

    private static PMProjectTaskTreeDto MapToTreeDto(PMProjectTask task)
    {
        return new PMProjectTaskTreeDto
        {
            Id = task.Id,
            ProjectId = task.ProjectId,
            ParentTaskId = task.ParentTaskId,
            Path = task.Path,
            Level = task.Level,
            Name = task.Name,
            Description = task.Description,
            StartDate = task.StartDate,
            EndDate = task.EndDate,
            Duration = task.Duration,
            ResponsibleUserId = task.ResponsibleUserId,
            ResponsibleUserName = task.ResponsibleUser?.FullName ?? task.ResponsibleUser?.Username ?? "",
            Status = task.Status,
            Progress = task.Progress,
            Order = task.Order,
            LinkedTaskItemId = task.LinkedTaskItemId,
            HasChildren = task.ChildTasks?.Any() ?? false,
            ChildCount = task.ChildTasks?.Count ?? 0,
            CreatedAt = task.CreatedAt,
            UpdatedAt = task.UpdatedAt,
            Children = task.ChildTasks?.OrderBy(t => t.Order).Select(MapToTreeDto).ToList() ?? new List<PMProjectTaskTreeDto>()
        };
    }
}
