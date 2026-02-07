using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using SaasFlow.Core.DTOs.ProjectManagement;
using SaasFlow.Core.Entities.ProjectManagement;
using SaasFlow.Core.Enums;
using SaasFlow.Core.Interfaces;
using SaasFlow.Core.Interfaces.TaskTracking;
using SaasFlow.Infrastructure.Data;

namespace SaasFlow.Infrastructure.Services;

/// <summary>
/// Service implementation for Project Management module operations.
/// </summary>
public class ProjectManagementService : IProjectManagementService
{
    private readonly AppDbContext _context;
    private readonly ITaskService _taskService;
    private readonly ILogger<ProjectManagementService> _logger;

    public ProjectManagementService(AppDbContext context, ITaskService taskService, ILogger<ProjectManagementService> logger)
    {
        _context = context;
        _taskService = taskService;
        _logger = logger;
    }

    // ========== Project Operations ==========

    public async Task<PMProject?> GetProjectByIdAsync(int id, int companyId)
    {
        return await _context.PMProjects
            .Include(p => p.Owner)
            .Include(p => p.Tasks)
            .FirstOrDefaultAsync(p => p.Id == id && p.CompanyId == companyId);
    }

    public async Task<(IEnumerable<PMProject> Items, int TotalCount)> GetProjectsAsync(
        int companyId,
        PMProjectStatus? status = null,
        int? ownerId = null,
        string? search = null,
        int page = 1,
        int pageSize = 20,
        string? sortBy = null,
        bool sortDescending = false)
    {
        var query = _context.PMProjects
            .Include(p => p.Owner)
            .Where(p => p.CompanyId == companyId);

        // Apply filters
        if (status.HasValue)
        {
            query = query.Where(p => p.Status == status.Value);
        }

        if (ownerId.HasValue)
        {
            query = query.Where(p => p.OwnerId == ownerId.Value);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            query = query.Where(p => p.Name.Contains(search) || 
                                     (p.Description != null && p.Description.Contains(search)));
        }

        var totalCount = await query.CountAsync();

        // Apply sorting
        query = sortBy?.ToLowerInvariant() switch
        {
            "name" => sortDescending ? query.OrderByDescending(p => p.Name) : query.OrderBy(p => p.Name),
            "startdate" => sortDescending ? query.OrderByDescending(p => p.StartDate) : query.OrderBy(p => p.StartDate),
            "enddate" => sortDescending ? query.OrderByDescending(p => p.EndDate) : query.OrderBy(p => p.EndDate),
            "status" => sortDescending ? query.OrderByDescending(p => p.Status) : query.OrderBy(p => p.Status),
            "overallprogress" => sortDescending ? query.OrderByDescending(p => p.OverallProgress) : query.OrderBy(p => p.OverallProgress),
            _ => sortDescending ? query.OrderByDescending(p => p.CreatedAt) : query.OrderBy(p => p.CreatedAt)
        };

        // Apply pagination
        var items = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, totalCount);
    }

    public async Task<PMProject> CreateProjectAsync(PMProject project)
    {
        // Validate date range
        if (project.EndDate < project.StartDate)
        {
            throw new ArgumentException("End date must be greater than or equal to start date");
        }

        project.CreatedAt = DateTime.UtcNow;
        project.UpdatedAt = DateTime.UtcNow;

        _context.PMProjects.Add(project);
        
        // Automatically add owner as the first member
        var ownerMember = new PMProjectMember
        {
            ProjectId = project.Id,
            UserId = project.OwnerId,
            ProjectRole = "Owner"
        };
        _context.PMProjectMembers.Add(ownerMember);

        await _context.SaveChangesAsync();

        return project;
    }

    public async Task<PMProject> UpdateProjectAsync(PMProject project)
    {
        // Validate date range
        if (project.EndDate < project.StartDate)
        {
            throw new ArgumentException("End date must be greater than or equal to start date");
        }

        project.UpdatedAt = DateTime.UtcNow;

        _context.PMProjects.Update(project);
        await _context.SaveChangesAsync();

        return project;
    }

    public async Task<bool> DeleteProjectAsync(int id, int companyId)
    {
        var project = await _context.PMProjects
            .FirstOrDefaultAsync(p => p.Id == id && p.CompanyId == companyId);

        if (project == null)
        {
            return false;
        }

        _context.PMProjects.Remove(project);
        await _context.SaveChangesAsync();

        return true;
    }

    // ========== Task Operations ==========

    public async Task<PMProjectTask?> GetTaskByIdAsync(int id)
    {
        return await _context.PMProjectTasks
            .Include(t => t.ResponsibleUser)
            .Include(t => t.ChildTasks)
            .FirstOrDefaultAsync(t => t.Id == id);
    }

    public async Task<IEnumerable<PMProjectTask>> GetTasksByProjectIdAsync(
        int projectId,
        PMTaskStatus? status = null,
        int? responsibleUserId = null,
        int? level = null)
    {
        var query = _context.PMProjectTasks
            .Include(t => t.ResponsibleUser)
            .Where(t => t.ProjectId == projectId);

        if (status.HasValue)
        {
            query = query.Where(t => t.Status == status.Value);
        }

        if (responsibleUserId.HasValue)
        {
            query = query.Where(t => t.ResponsibleUserId == responsibleUserId.Value);
        }

        if (level.HasValue)
        {
            query = query.Where(t => t.Level == level.Value);
        }

        return await query
            .OrderBy(t => t.Path)
            .ThenBy(t => t.Order)
            .ToListAsync();
    }

    public async Task<IEnumerable<PMProjectTask>> GetTaskTreeAsync(int projectId)
    {
        // Get all tasks for the project
        var allTasks = await _context.PMProjectTasks
            .Include(t => t.ResponsibleUser)
            .Where(t => t.ProjectId == projectId)
            .OrderBy(t => t.Level)
            .ThenBy(t => t.Order)
            .ToListAsync();

        // Build a lookup for efficient child assignment
        var taskLookup = allTasks.ToDictionary(t => t.Id);

        // Assign children to parents
        foreach (var task in allTasks)
        {
            if (task.ParentTaskId.HasValue && taskLookup.TryGetValue(task.ParentTaskId.Value, out var parent))
            {
                // Clear and re-add to avoid duplicate entries
                if (!parent.ChildTasks.Any(c => c.Id == task.Id))
                {
                    parent.ChildTasks.Add(task);
                }
            }
        }

        // Return only top-level tasks (tree roots)
        return allTasks.Where(t => t.ParentTaskId == null).ToList();
    }

    public async Task<PMProjectTask> CreateTaskAsync(PMProjectTask task)
    {
        // Validate date range
        if (task.EndDate < task.StartDate)
        {
            throw new ArgumentException("End date must be greater than or equal to start date");
        }

        // Validate that the responsible user is a member of the project
        if (task.ResponsibleUserId.HasValue)
        {
            var isMember = await _context.PMProjectMembers
                .AnyAsync(m => m.ProjectId == task.ProjectId && m.UserId == task.ResponsibleUserId.Value);
            
            if (!isMember)
            {
                throw new ArgumentException("Responsible user must be a member of the project");
            }
        }

        // Handle parent task
        if (task.ParentTaskId.HasValue)
        {
            var parentTask = await _context.PMProjectTasks.FindAsync(task.ParentTaskId.Value);
            if (parentTask == null)
            {
                throw new ArgumentException("Parent task not found");
            }

            // Set level based on parent
            task.Level = parentTask.Level + 1;

            // Validate max depth (3 levels: 0, 1, 2)
            if (task.Level > 2)
            {
                throw new ArgumentException("Maximum hierarchy depth (3 levels) exceeded");
            }

            // Path will be set after save (we need the ID)
        }
        else
        {
            task.Level = 0;
        }

        // Set Order to be last among siblings
        var maxOrder = await _context.PMProjectTasks
            .Where(t => t.ProjectId == task.ProjectId && t.ParentTaskId == task.ParentTaskId)
            .MaxAsync(t => (int?)t.Order) ?? -1;
        task.Order = maxOrder + 1;

        task.CreatedAt = DateTime.UtcNow;
        task.UpdatedAt = DateTime.UtcNow;

        _context.PMProjectTasks.Add(task);
        await _context.SaveChangesAsync();

        // Update path now that we have the ID
        task.Path = task.ParentTaskId.HasValue
            ? $"{(await _context.PMProjectTasks.FindAsync(task.ParentTaskId.Value))?.Path}{task.Id}/"
            : $"/{task.Id}/";

        await _context.SaveChangesAsync();

        // Sync to kanban board (non-blocking — failure must not prevent PM task creation)
        try
        {
            var project = await _context.PMProjects.FindAsync(task.ProjectId);
            if (project != null)
            {
                // Check if a TaskItem with matching objective + projectName already exists
                var existingTaskItem = await _context.TaskItems
                    .FirstOrDefaultAsync(t =>
                        t.Board.CompanyId == project.CompanyId &&
                        t.Objective.ToLower() == task.Name.ToLower() &&
                        t.ProjectName != null && t.ProjectName.ToLower() == project.Name.ToLower());

                if (existingTaskItem != null)
                {
                    task.LinkedTaskItemId = existingTaskItem.Id;
                }
                else
                {
                    // Get or auto-provision board, find Backlog column
                    var boards = await _taskService.GetBoardsAsync(project.CompanyId);
                    var board = boards.FirstOrDefault();
                    if (board != null)
                    {
                        var backlogColumn = board.Columns.FirstOrDefault(c => c.SystemType == TaskColumnType.Backlog);
                        if (backlogColumn != null)
                        {
                            var ownerId = task.ResponsibleUserId ?? project.OwnerId;
                            var newTaskItem = await _taskService.CreateAsync(
                                boardId: board.Id,
                                columnId: backlogColumn.Id,
                                objective: task.Name,
                                dod: task.Description ?? "Complete the task as defined in Project Management.",
                                evidenceType: TaskEvidenceType.Link,
                                size: TaskSize.M,
                                ownerId: ownerId,
                                tags: new List<string>(),
                                targetDate: task.EndDate,
                                startDate: task.StartDate,
                                projectName: project.Name);

                            task.LinkedTaskItemId = newTaskItem.Id;
                        }
                    }
                }

                await _context.SaveChangesAsync();
            }
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Failed to sync PM task {TaskId} to kanban board", task.Id);
        }

        return task;
    }

    public async Task<PMProjectTask> UpdateTaskAsync(PMProjectTask task)
    {
        // Validate date range
        if (task.EndDate < task.StartDate)
        {
            throw new ArgumentException("End date must be greater than or equal to start date");
        }

        // Validate that the responsible user is a member of the project
        if (task.ResponsibleUserId.HasValue)
        {
            var isMember = await _context.PMProjectMembers
                .AnyAsync(m => m.ProjectId == task.ProjectId && m.UserId == task.ResponsibleUserId.Value);
            
            if (!isMember)
            {
                throw new ArgumentException("Responsible user must be a member of the project");
            }
        }

        task.UpdatedAt = DateTime.UtcNow;

        _context.PMProjectTasks.Update(task);
        await _context.SaveChangesAsync();

        // Recalculate progress up the chain
        await RecalculateProgressAsync(task.Id);

        return task;
    }

    public async Task<PMProjectTask> UpdateTaskProgressAsync(int taskId, int progress)
    {
        var task = await _context.PMProjectTasks
            .Include(t => t.ChildTasks)
            .FirstOrDefaultAsync(t => t.Id == taskId);

        if (task == null)
        {
            throw new ArgumentException("Task not found");
        }

        // Only allow progress update on leaf tasks
        if (task.ChildTasks.Any())
        {
            throw new InvalidOperationException("Cannot manually set progress on parent tasks");
        }

        // Validate progress range
        if (progress < 0 || progress > 100)
        {
            throw new ArgumentException("Progress must be between 0 and 100");
        }

        task.Progress = progress;
        task.UpdatedAt = DateTime.UtcNow;

        // Auto-set status to completed if 100%
        if (progress == 100)
        {
            task.Status = PMTaskStatus.Done;
        }

        await _context.SaveChangesAsync();

        // Recalculate progress up the chain
        await RecalculateProgressAsync(taskId);

        return task;
    }

    public async Task<bool> DeleteTaskAsync(int id)
    {
        var task = await _context.PMProjectTasks
            .Include(t => t.ChildTasks)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (task == null)
        {
            return false;
        }

        var projectId = task.ProjectId;
        var parentTaskId = task.ParentTaskId;

        // Delete all descendants using path (efficient subtree delete)
        var descendants = await _context.PMProjectTasks
            .Where(t => t.Path.StartsWith(task.Path) && t.Id != task.Id)
            .ToListAsync();

        _context.PMProjectTasks.RemoveRange(descendants);
        _context.PMProjectTasks.Remove(task);
        await _context.SaveChangesAsync();

        // Recalculate progress for parent and project
        if (parentTaskId.HasValue)
        {
            await RecalculateProgressAsync(parentTaskId.Value);
        }
        await RecalculateProjectProgressAsync(projectId);

        return true;
    }

    // ========== Progress Calculation ==========

    public async Task RecalculateProgressAsync(int taskId)
    {
        var task = await _context.PMProjectTasks
            .Include(t => t.ChildTasks)
            .FirstOrDefaultAsync(t => t.Id == taskId);

        if (task == null) return;

        // If this is a parent task, recalculate from children
        if (task.ChildTasks.Any())
        {
            task.Progress = (int)Math.Round(task.ChildTasks.Average(c => c.Progress));
            task.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }

        // Propagate up to parent
        if (task.ParentTaskId.HasValue)
        {
            await RecalculateProgressAsync(task.ParentTaskId.Value);
        }
        else
        {
            // This is a top-level task, recalculate project progress
            await RecalculateProjectProgressAsync(task.ProjectId);
        }
    }

    public async Task RecalculateProjectProgressAsync(int projectId)
    {
        var project = await _context.PMProjects
            .Include(p => p.Tasks)
            .FirstOrDefaultAsync(p => p.Id == projectId);

        if (project == null) return;

        var topLevelTasks = project.Tasks.Where(t => t.ParentTaskId == null).ToList();

        if (topLevelTasks.Any())
        {
            project.OverallProgress = (int)Math.Round(topLevelTasks.Average(t => t.Progress));
        }
        else
        {
            project.OverallProgress = 0;
        }

        project.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
    }

    public async Task UpdateTaskHierarchyAsync(int projectId, IEnumerable<TaskHierarchyUpdateDto> updates)
    {
        var allTasks = await _context.PMProjectTasks
            .Where(t => t.ProjectId == projectId)
            .ToListAsync();

        var taskLookup = allTasks.ToDictionary(t => t.Id);
        bool needsRecalculation = false;

        foreach (var update in updates)
        {
            if (taskLookup.TryGetValue(update.TaskId, out var task))
            {
                if (task.ParentTaskId != update.ParentId)
                {
                    needsRecalculation = true;
                    task.ParentTaskId = update.ParentId;
                }
                
                task.Order = update.Order;
                task.UpdatedAt = DateTime.UtcNow;
                
                // Update Path and Level
                await UpdatePathAndLevelRecursiveAsync(task, taskLookup);
            }
        }

        await _context.SaveChangesAsync();

        if (needsRecalculation)
        {
            // If parents changed, progress might need recalculation for old and new parents
            await RecalculateProjectProgressAsync(projectId);
        }
    }

    private async Task UpdatePathAndLevelRecursiveAsync(PMProjectTask task, Dictionary<int, PMProjectTask> taskLookup)
    {
        if (task.ParentTaskId.HasValue && taskLookup.TryGetValue(task.ParentTaskId.Value, out var parent))
        {
            task.Level = parent.Level + 1;
            task.Path = $"{parent.Path}{task.Id}/";
        }
        else
        {
            task.Level = 0;
            task.Path = $"/{task.Id}/";
        }

        // Update children recursively
        var children = taskLookup.Values.Where(t => t.ParentTaskId == task.Id).ToList();
        foreach (var child in children)
        {
            await UpdatePathAndLevelRecursiveAsync(child, taskLookup);
        }
    }

    // ========== Project Member Operations ==========

    public async Task<IEnumerable<PMProjectMember>> GetProjectMembersAsync(int projectId)
    {
        return await _context.PMProjectMembers
            .Include(m => m.User)
            .Where(m => m.ProjectId == projectId)
            .ToListAsync();
    }

    public async Task<PMProjectMember> AddProjectMemberAsync(int projectId, int userId, string? role = null)
    {
        // Check if already a member
        var existing = await _context.PMProjectMembers
            .FirstOrDefaultAsync(m => m.ProjectId == projectId && m.UserId == userId);
        
        if (existing != null)
        {
            return existing;
        }

        var member = new PMProjectMember
        {
            ProjectId = projectId,
            UserId = userId,
            ProjectRole = role
        };

        _context.PMProjectMembers.Add(member);
        await _context.SaveChangesAsync();

        return member;
    }

    public async Task<bool> RemoveProjectMemberAsync(int projectId, int userId)
    {
        var member = await _context.PMProjectMembers
            .FirstOrDefaultAsync(m => m.ProjectId == projectId && m.UserId == userId);

        if (member == null)
        {
            return false;
        }

        // Optional: Check if the user is the owner of the project
        var project = await _context.PMProjects.FindAsync(projectId);
        if (project?.OwnerId == userId)
        {
            throw new InvalidOperationException("Cannot remove the project owner from members.");
        }

        _context.PMProjectMembers.Remove(member);
        
        // Nullify ResponsibleUserId in tasks if that user was assigned
        var affectedTasks = await _context.PMProjectTasks
            .Where(t => t.ProjectId == projectId && t.ResponsibleUserId == userId)
            .ToListAsync();
        
        foreach (var task in affectedTasks)
        {
            task.ResponsibleUserId = null;
        }

        await _context.SaveChangesAsync();
        return true;
    }
}
