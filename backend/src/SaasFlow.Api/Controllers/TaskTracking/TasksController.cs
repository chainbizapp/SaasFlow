using System.Security.Claims;
using SaasFlow.Api.Dtos.TaskTracking;
using SaasFlow.Core.Interfaces.TaskTracking;
using SaasFlow.Core.Interfaces.Finance; // For ICurrentCompanyAccessor
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace SaasFlow.Api.Controllers.TaskTracking;

[ApiController]
[Route("api/tasks")]
[Authorize]
public class TasksController : ControllerBase
{
    private readonly ITaskService _taskService;
    private readonly ICurrentCompanyAccessor _companyAccessor; 
    private readonly IAiReportingService _aiReportingService;

    public TasksController(ITaskService taskService, ICurrentCompanyAccessor companyAccessor, IAiReportingService aiReportingService)
    {
        _taskService = taskService;
        _companyAccessor = companyAccessor;
        _aiReportingService = aiReportingService;
    }

    [HttpGet("reports/ai-summary")]
    public async Task<IActionResult> GenerateAiSummaryReport()
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdStr == null || !int.TryParse(userIdStr, out int userId)) return Unauthorized();

        var companyId = _companyAccessor.CompanyId;
        
        try
        {
            var pdfBytes = await _aiReportingService.GenerateTaskSummaryReportAsync(companyId, userId);
            return File(pdfBytes, "application/pdf", $"Task_Summary_{DateTime.UtcNow:yyyyMMdd}.pdf");
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    [HttpPost]
    public async Task<IActionResult> CreateTask([FromBody] CreateTaskDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdStr == null || !int.TryParse(userIdStr, out int userId)) return Unauthorized();

        // Use requested OwnerId if provided, otherwise default to creator (userId)
        int assignedOwnerId = dto.OwnerId.HasValue ? dto.OwnerId.Value : userId;

        var task = await _taskService.CreateAsync(dto.BoardId, dto.ColumnId, dto.Objective, dto.DefinitionOfDone, dto.EvidenceType, dto.Size, assignedOwnerId, dto.Tags, dto.TargetDate, dto.StartDate, dto.ProjectName);
        return CreatedAtAction(nameof(GetTaskById), new { id = task.Id }, task);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetTaskById(int id)
    {
        var task = await _taskService.GetByIdAsync(id);
        if (task == null) return NotFound();
        return Ok(task);
    }

    [HttpGet("board")]
    public async Task<IActionResult> GetMyBoardTasks()
    {
        var companyId = _companyAccessor.CompanyId;
        var tasks = await _taskService.GetBoardSummaryAsync(companyId);
        return Ok(tasks);
    }
    
    [HttpPut("{id}/move")]
    public async Task<IActionResult> MoveTask(int id, [FromBody] MoveTaskDto dto)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdStr == null || !int.TryParse(userIdStr, out int userId)) return Unauthorized();

        // Check if user has Admin role to bypass reviewer checks.
        // User requested "Reviewer only" behavior, with exception for Admin.
        // So "Manager" role should NOT bypass the reviewer check.
        var isManager = User.IsInRole("Admin") || User.IsInRole("CompanyAdmin");

        try
        {
            var task = await _taskService.MoveAsync(id, dto.TargetColumnId, userId, isManager, dto.BlockerReason, dto.OrderIndex);
            return Ok(task);
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(403, new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateTask(int id, [FromBody] UpdateTaskDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        try
        {
            var task = await _taskService.UpdateAsync(id, dto.Objective, dto.DefinitionOfDone, dto.EvidenceType, dto.Size, dto.OwnerId, dto.Tags, dto.TargetDate, dto.StartDate, dto.ProjectName);
            return Ok(task);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    [HttpPost("{id}/evidence")]
    public async Task<IActionResult> UploadEvidence(int id, [FromForm] IFormFile? file, [FromForm] string? url, [FromForm] string type, [FromServices] ITaskEvidenceService evidenceService)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdStr == null || !int.TryParse(userIdStr, out int userId)) return Unauthorized();

        string value;
        if (file != null)
        {
            var companyId = _companyAccessor.CompanyId;
            value = await evidenceService.SaveFileAsync(file.OpenReadStream(), file.FileName, companyId);
        }
        else if (!string.IsNullOrEmpty(url))
        {
            value = url;
        }
        else
        {
            return BadRequest("File or URL is required");
        }

        await _taskService.AddEvidenceAsync(id, type, value, userId);
        return Ok();
    }

    [HttpGet("board/metrics")]
    public async Task<IActionResult> GetDashboardMetrics()
    {
        var companyId = _companyAccessor.CompanyId;
        var metrics = await _taskService.GetDashboardMetricsAsync(companyId);
        return Ok(metrics);
    }

    [HttpGet("activity")]
    public async Task<IActionResult> GetRecentActivity()
    {
        var companyId = _companyAccessor.CompanyId;
        var logs = await _taskService.GetRecentActivityAsync(companyId);
        
        var result = logs.Select(l => new TaskActivityLogDto
        {
            Id = l.Id,
            TaskId = l.TaskId,
            TaskObjective = l.TaskObjective,
            Action = l.Action,
            Details = l.Details,
            ActorId = l.ActorId,
            ActorName = l.ActorName,
            Timestamp = l.Timestamp
        });

        return Ok(result);
    }

    [HttpGet("boards")]
    public async Task<IActionResult> GetBoards()
    {
        var companyId = _companyAccessor.CompanyId;
        var boards = await _taskService.GetBoardsAsync(companyId);
        return Ok(boards);
    }

    [HttpPut("column/{columnId}/wip-limit")]
    public async Task<IActionResult> UpdateColumnWipLimit(int columnId, [FromBody] UpdateColumnWipLimitDto dto)
    {
        await _taskService.UpdateColumnWipLimitAsync(columnId, dto.WipLimit);
        return Ok();
    }

    [HttpDelete("{taskId}/evidence/{evidenceId}")]
    public async Task<IActionResult> DeleteEvidence(int taskId, int evidenceId)
    {
        try
        {
            await _taskService.DeleteEvidenceAsync(taskId, evidenceId);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    [HttpGet("tags")]
    public async Task<IActionResult> GetTags()
    {
        var companyId = _companyAccessor.CompanyId;
        var tags = await _taskService.GetTagsAsync(companyId);
        return Ok(tags);
    }
    
    [HttpDelete("tags/{tagName}")]
    public async Task<IActionResult> DeleteTag(string tagName)
    {
        var companyId = _companyAccessor.CompanyId;
        await _taskService.DeleteTagAsync(tagName, companyId);
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteTask(int id)
    {
        try
        {
            await _taskService.DeleteAsync(id);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    [HttpPost("{id}/notes")]
    public async Task<IActionResult> AddNote(int id, [FromBody] AddNoteDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdStr == null || !int.TryParse(userIdStr, out int userId)) return Unauthorized();

        await _taskService.AddNoteAsync(id, dto.Content, userId);
        return Ok();
    }
}
