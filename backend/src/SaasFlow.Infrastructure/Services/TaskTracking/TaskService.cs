using SaasFlow.Core.Entities.TaskTracking;
using SaasFlow.Core.Enums;
using SaasFlow.Core.Interfaces.TaskTracking;
using SaasFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace SaasFlow.Infrastructure.Services.TaskTracking;

public class TaskService : ITaskService
{
    private readonly AppDbContext _context;

    public TaskService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<TaskItem> CreateAsync(int boardId, int columnId, string objective, string dod, TaskEvidenceType evidenceType, TaskSize size, int ownerId, List<string> tags, DateTime? targetDate = null, DateTime? startDate = null, string? projectName = null)
    {
        await EnsureTagsExistAsync(tags, boardId);

        var task = new TaskItem
        {
            BoardId = boardId,
            ColumnId = columnId,
            Objective = objective,
            DefinitionOfDone = dod,
            EvidenceType = evidenceType,
            Size = size,
            OwnerId = ownerId,
            Tags = tags,
            TargetDate = targetDate,
            StartDate = startDate,
            ProjectName = projectName,
            CreatedAt = DateTime.UtcNow
        };
        
        // Activity Log
        var log = new TaskActivityLog
        {
            Task = task,
            Action = "Created",
            Details = $"Task created in column {columnId}",
            ActorId = ownerId,
            Timestamp = DateTime.UtcNow
        };
        
        _context.TaskItems.Add(task);
        _context.TaskActivityLogs.Add(log);
        
        await _context.SaveChangesAsync();
        return task;
    }

    public async Task<TaskItem?> GetByIdAsync(int id)
    {
        return await _context.TaskItems
            .Include(t => t.Column)
            .Include(t => t.Evidence)
            .Include(t => t.Owner)
            .Include(t => t.Notes)
                .ThenInclude(n => n.CreatedBy)
            .Include(t => t.ActivityLogs)
            .FirstOrDefaultAsync(t => t.Id == id);
    }

    public async Task AddNoteAsync(int taskId, string content, int createdBy)
    {
        var note = new TaskNote
        {
            TaskId = taskId,
            Content = content,
            CreatedById = createdBy,
            CreatedAt = DateTime.UtcNow
        };
        _context.TaskNotes.Add(note);
        await _context.SaveChangesAsync();
    }

    public async Task<IEnumerable<TaskItem>> GetByBoardAsync(int companyId)
    {
        // 1. Resolve Default/Main Board
        var board = await _context.TaskBoards.FirstOrDefaultAsync(b => b.CompanyId == companyId);
        if (board == null)
        {
            // Auto provision if needed or return empty list
             await GetBoardsAsync(companyId); // This method auto-provisions
             board = await _context.TaskBoards.FirstAsync(b => b.CompanyId == companyId);
        }

        return await _context.TaskItems
            .Where(t => t.BoardId == board.Id)
            .Include(t => t.Column)
            .Include(t => t.Evidence)
            .Include(t => t.Owner)
            .OrderBy(t => t.OrderIndex)
            .ThenByDescending(t => t.CreatedAt) // Fallback for old items
            .ToListAsync();
    }

    public async Task<IEnumerable<SaasFlow.Core.Models.TaskTracking.TaskBoardItem>> GetBoardSummaryAsync(int companyId)
    {
        // 1. Resolve Default/Main Board
        var board = await _context.TaskBoards.FirstOrDefaultAsync(b => b.CompanyId == companyId);
        if (board == null)
        {
             await GetBoardsAsync(companyId); 
             board = await _context.TaskBoards.FirstAsync(b => b.CompanyId == companyId);
        }

        return await _context.TaskItems
            .Where(t => t.BoardId == board.Id)
            .OrderBy(t => t.OrderIndex)
            .ThenByDescending(t => t.CreatedAt)
            .Select(t => new SaasFlow.Core.Models.TaskTracking.TaskBoardItem
            {
                Id = t.Id,
                BoardId = t.BoardId,
                ColumnId = t.ColumnId,
                Column = new SaasFlow.Core.Models.TaskTracking.TaskBoardColumnSummary 
                { 
                    Name = t.Column.Name, 
                    SystemType = t.Column.SystemType 
                },
                OwnerId = t.OwnerId,
                Owner = t.Owner == null ? null : new SaasFlow.Core.Models.TaskTracking.TaskBoardOwnerSummary
                {
                    FullName = t.Owner.FullName,
                    TaskNickName = t.Owner.TaskNickName
                },
                Objective = t.Objective,
                EvidenceType = t.EvidenceType,
                Size = t.Size,
                IsBlocked = t.IsBlocked,
                TargetDate = t.TargetDate,
                StartDate = t.StartDate,
                CreatedAt = t.CreatedAt,
                Tags = t.Tags,
                OrderIndex = t.OrderIndex,
                EvidenceCount = t.Evidence.Count,
                ProjectName = t.ProjectName
            })
            .ToListAsync();
    }

    public async Task<TaskItem> MoveAsync(int taskId, int targetColumnId, int actorId, bool isAdmin, string? blockerReason = null, double? orderIndex = null)
    {
        var task = await GetByIdAsync(taskId);
        if (task == null) throw new KeyNotFoundException("Task not found");

        var targetColumn = await _context.TaskColumns.FindAsync(targetColumnId);
        if (targetColumn == null) throw new KeyNotFoundException("Target column not found");

        // 0. Restriction on moving OUT of Done
        if (task.Column.SystemType == TaskColumnType.Done && targetColumn.SystemType != TaskColumnType.Done)
        {
            if (!isAdmin && task.OwnerId != actorId)
            {
                 throw new UnauthorizedAccessException("Only the task owner (or Admin) can move a task out of Done.");
            }
        }

        // 1. Reviewer Check (if moving Review -> Done)
        if (task.Column.SystemType == TaskColumnType.Review && targetColumn.SystemType == TaskColumnType.Done)
        {
            // If not Admin, MUST be a reviewer (User requested "Reviewer only" behavior, with exception for Admin)
            if (!isAdmin)
            {
                if (task.OwnerId.HasValue)
                {
                    var isReviewer = await _context.UserReviewers
                        .AnyAsync(ur => ur.UserId == task.OwnerId.Value && ur.ReviewerId == actorId);
                    
                    if (!isReviewer)
                    {
                         if (task.OwnerId == actorId)
                             throw new UnauthorizedAccessException("You cannot approve your own task unless you are a designated reviewer.");

                         throw new UnauthorizedAccessException("Only assigned Reviewers can approve tasks from Review to Done.");
                    }
                }
                else
                {
                    // If no owner, restrict to Admin (was Manager before, but now strictly Admin as fallback)
                    // Or should Manager be allowed here? User wants strictness.
                    // Given the prompt "except admin", we assume only Admin is the exception. 
                    throw new UnauthorizedAccessException("Task has no owner, only Admins can approve.");
                }
            }
        }

        // 2. WIP Check (if moving to In Progress) - IGNORE if staying in same column but reordering
        if (targetColumn.SystemType == TaskColumnType.InProgress && targetColumn.WipLimit > 0 && task.ColumnId != targetColumnId)
        {
            var count = await _context.TaskItems.CountAsync(t => t.ColumnId == targetColumnId && t.OwnerId == task.OwnerId);
            if (count >= targetColumn.WipLimit)
            {
                throw new InvalidOperationException($"WIP Limit of {targetColumn.WipLimit} reached for this column.");
            }
        }

        // 2. Evidence Check (if moving to Review)
        if (targetColumn.SystemType == TaskColumnType.Review)
        {
            if (!task.Evidence.Any())
            {
                throw new InvalidOperationException("Cannot move to Review without Evidence.");
            }
        }

        // 3. Blocker Logic
        if (targetColumn.SystemType == TaskColumnType.Blocked)
        {
            if (string.IsNullOrEmpty(blockerReason)) 
                throw new InvalidOperationException("Blocker reason is required.");
            
            task.IsBlocked = true;
            task.BlockerReason = blockerReason;
        }
        else
        {
            // Unblock if moving out
            task.IsBlocked = false;
            task.BlockerReason = null;
        }

        // 4. Completed Logic
        if (targetColumn.SystemType == TaskColumnType.Done && task.Column.SystemType != TaskColumnType.Done)
        {
            task.CompletedAt = DateTime.UtcNow;
        }

        var oldColumnId = task.ColumnId;
        task.ColumnId = targetColumnId;
        if (orderIndex.HasValue)
        {
            task.OrderIndex = orderIndex.Value;
        }

        var log = new TaskActivityLog
        {
            Task = task,
            Action = "Moved",
            Details = $"From Column {oldColumnId} to {targetColumnId} ({targetColumn.Name})",
            ActorId = actorId,
            Timestamp = DateTime.UtcNow
        };
        _context.TaskActivityLogs.Add(log);

        await _context.SaveChangesAsync();
        return task;
    }

    public async Task<TaskItem> UpdateAsync(int taskId, string objective, string dod, TaskEvidenceType evidenceType, TaskSize size, int? ownerId, List<string> tags, DateTime? targetDate, DateTime? startDate, string? projectName)
    {
        var task = await GetByIdAsync(taskId);
        if (task == null) throw new KeyNotFoundException("Task not found");

        await EnsureTagsExistAsync(tags, task.BoardId);

        task.Objective = objective;
        task.DefinitionOfDone = dod;
        task.EvidenceType = evidenceType;
        task.Size = size;
        task.OwnerId = ownerId;
        task.Tags = tags;
        task.TargetDate = targetDate;
        task.StartDate = startDate;
        task.ProjectName = projectName;

        await _context.SaveChangesAsync();
        return task;
    }

    public async Task AddEvidenceAsync(int taskId, string type, string value, int uploadedBy)
    {
        var evidence = new TaskEvidence
        {
            TaskId = taskId,
            Type = Enum.Parse<TaskEvidenceType>(type),
            Value = value,
            UploadedBy = uploadedBy,
            UploadedAt = DateTime.UtcNow
        };
        _context.TaskEvidences.Add(evidence);
        await _context.SaveChangesAsync();
    }

    public async Task<Core.Models.TaskTracking.TaskDashboardMetrics> GetDashboardMetricsAsync(int companyId)
    {
        // 1. Resolve Default/Main Board
        var board = await _context.TaskBoards.FirstOrDefaultAsync(b => b.CompanyId == companyId);
        if (board == null)
            return new Core.Models.TaskTracking.TaskDashboardMetrics();

        var boardId = board.Id;

        var tasks = await _context.TaskItems
            .Where(t => t.BoardId == boardId)
            .Include(t => t.Column)
            .Include(t => t.Owner)
            .ToListAsync();

        var total = tasks.Count;
        var completed = tasks.Count(t => t.Column.SystemType == TaskColumnType.Done); 
        var inProgress = tasks.Count(t => t.Column.SystemType == TaskColumnType.InProgress || t.Column.SystemType == TaskColumnType.Review);
        var blocked = tasks.Count(t => t.IsBlocked);

        // Breakdown by size
        var smallCompleted = tasks.Count(t => t.Size == TaskSize.S && t.Column.SystemType == TaskColumnType.Done);
        var mediumCompleted = tasks.Count(t => t.Size == TaskSize.M && t.Column.SystemType == TaskColumnType.Done);
        var largeCompleted = tasks.Count(t => t.Size == TaskSize.L && t.Column.SystemType == TaskColumnType.Done);

        // Date range for throughput (last 7 days)
        var today = DateTime.UtcNow.Date;
        var sevenDaysAgo = today.AddDays(-6);

        // Member performance (Completed in last 7 days)
        var memberPerformance = tasks
            .Where(t => t.OwnerId != null)
            .GroupBy(t => t.Owner?.TaskNickName ?? t.Owner?.FullName ?? "Unknown")
            .Select(g => new Core.Models.TaskTracking.MemberPerformance
            {
                MemberName = g.Key,
                CompletedCount = g.Count(t => t.Column.SystemType == TaskColumnType.Done && t.CompletedAt != null && t.CompletedAt.Value.Date >= sevenDaysAgo),
                InProgressCount = g.Count(t => t.Column.SystemType == TaskColumnType.InProgress || t.Column.SystemType == TaskColumnType.Review),
                BlockedCount = g.Count(t => t.IsBlocked),
                SmallCount = g.Count(t => t.Column.SystemType == TaskColumnType.Done && (int)t.Size == 1 && t.CompletedAt != null && t.CompletedAt.Value.Date >= sevenDaysAgo),
                MediumCount = g.Count(t => t.Column.SystemType == TaskColumnType.Done && (int)t.Size == 2 && t.CompletedAt != null && t.CompletedAt.Value.Date >= sevenDaysAgo),
                LargeCount = g.Count(t => t.Column.SystemType == TaskColumnType.Done && (int)t.Size == 3 && t.CompletedAt != null && t.CompletedAt.Value.Date >= sevenDaysAgo)
            })
            .OrderByDescending(m => m.CompletedCount)
            .ToList();

        // Daily throughput (last 7 days)
        var recentThroughput = tasks
            .Where(t => t.CompletedAt != null && t.CompletedAt.Value.Date >= sevenDaysAgo)
            .GroupBy(t => t.CompletedAt!.Value.Date)
            .Select(g => new Core.Models.TaskTracking.DailyMetric
            {
                Date = g.Key,
                Count = g.Count()
            })
            .ToList();

        // Fill in missing days
        var allRecentMetrics = new List<Core.Models.TaskTracking.DailyMetric>();
        for (int i = 0; i < 7; i++)
        {
            var date = sevenDaysAgo.AddDays(i);
            var metric = recentThroughput.FirstOrDefault(m => m.Date.Date == date.Date) 
                        ?? new Core.Models.TaskTracking.DailyMetric { Date = date, Count = 0 };
            allRecentMetrics.Add(metric);
        }

        return new Core.Models.TaskTracking.TaskDashboardMetrics
        {
            TotalTasks = total,
            CompletedTasks = completed,
            InProgressTasks = inProgress,
            BlockedTasks = blocked,
            CompletionRate = total > 0 ? (double)completed / total * 100 : 0,
            SmallTasksCompleted = smallCompleted,
            MediumTasksCompleted = mediumCompleted,
            LargeTasksCompleted = largeCompleted,
            MemberPerformance = memberPerformance,
            RecentCompletedTasks = allRecentMetrics
        };
    }

    public async Task<IEnumerable<TaskBoard>> GetBoardsAsync(int companyId)
    {
        var boards = await _context.TaskBoards
            .Where(b => b.CompanyId == companyId)
            .Include(b => b.Columns)
            .ToListAsync();
        
        if (!boards.Any())
        {
            // Auto-provision if no boards exist
            var board = new TaskBoard
            {
                CompanyId = companyId,
                Name = "Main Board"
            };
            _context.TaskBoards.Add(board);
            await _context.SaveChangesAsync();

            var columns = new List<TaskColumn>
            {
                 new() { BoardId = board.Id, Name = "Backlog", OrderIndex = 0, SystemType = TaskColumnType.Backlog, WipLimit = 0 },
                 new() { BoardId = board.Id, Name = "Ready", OrderIndex = 1, SystemType = TaskColumnType.Ready, WipLimit = 0 },
                 new() { BoardId = board.Id, Name = "In Progress", OrderIndex = 2, SystemType = TaskColumnType.InProgress, WipLimit = 3 },
                 new() { BoardId = board.Id, Name = "Blocked", OrderIndex = 3, SystemType = TaskColumnType.Blocked, WipLimit = 0 },
                 new() { BoardId = board.Id, Name = "Review", OrderIndex = 4, SystemType = TaskColumnType.Review, WipLimit = 0 },
                 new() { BoardId = board.Id, Name = "Done", OrderIndex = 5, SystemType = TaskColumnType.Done, WipLimit = 0 }
            };
            _context.TaskColumns.AddRange(columns);
            await _context.SaveChangesAsync();
            
            // Reload with columns
            boards = await _context.TaskBoards
                .Where(b => b.CompanyId == companyId)
                .Include(b => b.Columns)
                .ToListAsync();
        }

        return boards;
    }

    public async Task UpdateColumnWipLimitAsync(int columnId, int wipLimit)
    {
        var column = await _context.TaskColumns.FindAsync(columnId);
        if (column == null) return;
        
        column.WipLimit = wipLimit;
        await _context.SaveChangesAsync();
    }

    public async Task DeleteEvidenceAsync(int taskId, int evidenceId)
    {
        var evidence = await _context.TaskEvidences
            .FirstOrDefaultAsync(e => e.Id == evidenceId && e.TaskId == taskId);

        if (evidence == null) throw new KeyNotFoundException("Evidence not found");

        _context.TaskEvidences.Remove(evidence);
        await _context.SaveChangesAsync();
    }

    public async Task<IEnumerable<string>> GetTagsAsync(int companyId)
    {
        return await _context.TaskTags
            .Where(t => t.CompanyId == companyId)
            .Select(t => t.Name)
            .OrderBy(n => n)
            .ToListAsync();
    }

    public async Task DeleteTagAsync(string tagName, int companyId)
    {
        var tag = await _context.TaskTags
            .FirstOrDefaultAsync(t => t.CompanyId == companyId && t.Name == tagName);

        if (tag != null)
        {
            _context.TaskTags.Remove(tag);
            await _context.SaveChangesAsync();
        }
    }

    public async Task DeleteAsync(int taskId)
    {
        var task = await _context.TaskItems.FindAsync(taskId);
        if (task == null) throw new KeyNotFoundException("Task not found");

        _context.TaskItems.Remove(task);
        await _context.SaveChangesAsync();
    }


    private async Task EnsureTagsExistAsync(List<string> tags, int boardId)
    {
        if (tags == null || !tags.Any()) return;

        // Find companyId from board
        var board = await _context.TaskBoards.FindAsync(boardId);
        if (board == null) return; // Should fail earlier usually

        var existingTags = await _context.TaskTags
            .Where(t => t.CompanyId == board.CompanyId && tags.Contains(t.Name))
            .Select(t => t.Name)
            .ToListAsync();

        var missingTags = tags.Except(existingTags).Distinct().ToList();

        if (missingTags.Any())
        {
            var newTags = missingTags.Select(name => new TaskTag
            {
                CompanyId = board.CompanyId,
                Name = name
            });
            
            _context.TaskTags.AddRange(newTags);
            await _context.SaveChangesAsync();
        }
    }

    public async Task<IEnumerable<Core.Models.TaskTracking.TaskActivityLogItem>> GetRecentActivityAsync(int companyId, int count = 20)
    {
        // 1. Resolve Default/Main Board
        var board = await _context.TaskBoards.FirstOrDefaultAsync(b => b.CompanyId == companyId);
        if (board == null) return new List<Core.Models.TaskTracking.TaskActivityLogItem>();

        var query = from log in _context.TaskActivityLogs
                    join user in _context.Users on log.ActorId equals user.Id into users
                    from user in users.DefaultIfEmpty()
                    where log.Task.BoardId == board.Id
                    orderby log.Timestamp descending
                    select new Core.Models.TaskTracking.TaskActivityLogItem
                    {
                        Id = log.Id,
                        TaskId = log.TaskId,
                        TaskObjective = log.Task.Objective,
                        Action = log.Action,
                        Details = log.Details,
                        ActorId = log.ActorId,
                        ActorName = user != null ? (user.TaskNickName ?? user.FullName) : "Unknown",

                        Timestamp = log.Timestamp
                    };

        var result = await query.Take(count).ToListAsync();
        
        // Ensure Kind is UTC so that frontend parses it correctly as UTC and converts to local time
        result.ForEach(item => item.Timestamp = DateTime.SpecifyKind(item.Timestamp, DateTimeKind.Utc));
        
        return result;
    }
}
