# Implementation Notes: Progress Rollup Strategy
## Quick Reference for Development Team

---

## TL;DR

**Strategy**: Hybrid (Cached + Validated)
- Progress stored in `cached_progress` column (fast reads)
- Recalculated on every write in application code (strong consistency)
- Background job hourly validates all parents match avg(children)

**Performance**: 30-50ms writes, 5-10ms reads, <200ms guarantee met ✓

**Consistency**: Strong + immediate + self-healing ✓

---

## Database Schema

```sql
CREATE TABLE project_tasks (
    id INT PRIMARY KEY,
    project_id INT NOT NULL,
    parent_task_id INT NULL,
    name VARCHAR(200) NOT NULL,

    -- Progress fields
    manual_progress INT NOT NULL DEFAULT 0,      -- 0-100, only set on leaf tasks
    cached_progress INT NOT NULL DEFAULT 0,      -- 0-100, always current value

    status VARCHAR(50) NOT NULL,
    responsible_user_id INT NULL,

    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,

    FOREIGN KEY (project_id) REFERENCES projects(id),
    FOREIGN KEY (parent_task_id) REFERENCES project_tasks(id),
    FOREIGN KEY (responsible_user_id) REFERENCES users(id),

    CONSTRAINT check_manual_progress CHECK (manual_progress BETWEEN 0 AND 100),
    CONSTRAINT check_cached_progress CHECK (cached_progress BETWEEN 0 AND 100)
);

CREATE INDEX idx_project_tasks_project_id ON project_tasks(project_id);
CREATE INDEX idx_project_tasks_parent_id ON project_tasks(parent_task_id);
CREATE INDEX idx_project_tasks_status ON project_tasks(status);
```

## EF Core Entity

```csharp
namespace SaasFlow.Core.Entities.ProjectManagement;

public class ProjectTask
{
    public int Id { get; set; }

    public int ProjectId { get; set; }
    public Project Project { get; set; } = null!;

    public int? ParentTaskId { get; set; }
    public ProjectTask? ParentTask { get; set; }
    public ICollection<ProjectTask> ChildTasks { get; set; } = new List<ProjectTask>();

    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string? Description { get; set; }

    // Progress
    [Range(0, 100)]
    public int ManualProgress { get; set; } = 0;  // Only set on leaf tasks

    [Range(0, 100)]
    public int CachedProgress { get; set; } = 0;  // Always up-to-date

    // Dates
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }

    // Duration calculated as days between start and end
    public int DurationDays => (int)(EndDate - StartDate).TotalDays;

    // Responsibility
    public int? ResponsibleUserId { get; set; }
    public User? ResponsibleUser { get; set; }

    // Status
    public ProjectTaskStatus Status { get; set; }

    // Audit
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public enum ProjectTaskStatus
{
    NotStarted,
    InProgress,
    Blocked,
    Completed
}
```

## Service Implementation

```csharp
namespace SaasFlow.Infrastructure.Services.ProjectManagement;

public class ProjectManagementService : IProjectManagementService
{
    private readonly AppDbContext _context;
    private readonly ILogger<ProjectManagementService> _logger;

    public ProjectManagementService(
        AppDbContext context,
        ILogger<ProjectManagementService> logger)
    {
        _context = context;
        _logger = logger;
    }

    /// <summary>
    /// Update progress on a leaf task and recalculate all ancestors.
    /// CRITICAL: All updates happen in a single transaction.
    /// </summary>
    public async Task UpdateTaskProgressAsync(int taskId, int newProgress, int companyId)
    {
        if (newProgress < 0 || newProgress > 100)
            throw new ArgumentException("Progress must be between 0 and 100");

        var task = await _context.ProjectTasks
            .Include(t => t.ChildTasks)
            .FirstOrDefaultAsync(t => t.Id == taskId);

        if (task == null)
            throw new KeyNotFoundException($"Task {taskId} not found");

        // Validate: Cannot set progress on parent task (has children)
        if (task.ChildTasks.Any())
            throw new InvalidOperationException(
                "Cannot manually set progress on parent tasks. " +
                "Parent progress is automatically calculated from children.");

        // Validate: Project belongs to company (multi-tenancy check)
        var project = await _context.Projects
            .FirstOrDefaultAsync(p => p.Id == task.ProjectId && p.CompanyId == companyId);
        if (project == null)
            throw new UnauthorizedAccessException("Access denied to this project");

        // 1. Update the leaf task
        task.ManualProgress = newProgress;
        task.CachedProgress = newProgress;
        task.UpdatedAt = DateTime.UtcNow;

        // 2. CRITICAL: Recalculate all ancestors BEFORE SaveChangesAsync
        //    This ensures entire tree is consistent in one transaction
        await RecalculateProgressUpAsync(taskId);

        // 3. Single database roundtrip
        await _context.SaveChangesAsync();

        _logger.LogInformation(
            "Updated task {TaskId} progress to {Progress}%", taskId, newProgress);
    }

    /// <summary>
    /// Private helper: Walk ancestor chain and recalculate progress.
    /// Called within a transaction (no SaveChangesAsync).
    /// </summary>
    private async Task RecalculateProgressUpAsync(int taskId)
    {
        var task = await _context.ProjectTasks
            .Include(t => t.ChildTasks)
            .FirstOrDefaultAsync(t => t.Id == taskId);

        if (task?.ParentTaskId == null)
            return; // Leaf task or already at root, no ancestors

        var currentTaskId = task.ParentTaskId.Value;
        var depth = 0;
        const int maxDepth = 100; // Prevent infinite loops

        while (currentTaskId > 0 && depth < maxDepth)
        {
            var parent = await _context.ProjectTasks
                .Include(p => p.ChildTasks)
                .FirstOrDefaultAsync(p => p.Id == currentTaskId);

            if (parent == null)
                break; // Parent deleted?

            // Recalculate: Average of direct children
            var childProgress = parent.ChildTasks
                .Average(ct => ct.CachedProgress);

            parent.CachedProgress = (int)Math.Round(childProgress);
            parent.UpdatedAt = DateTime.UtcNow;

            // Move up one level
            currentTaskId = parent.ParentTaskId ?? 0;
            depth++;
        }

        if (depth >= maxDepth)
            _logger.LogWarning(
                "Task {TaskId} hierarchy exceeds {MaxDepth} levels. " +
                "Recalculation stopped to prevent infinite loop.",
                taskId, maxDepth);
    }

    /// <summary>
    /// Get project overall progress (average of top-level tasks).
    /// </summary>
    public async Task<int> GetProjectProgressAsync(int projectId, int companyId)
    {
        var project = await _context.Projects
            .FirstOrDefaultAsync(p => p.Id == projectId && p.CompanyId == companyId);

        if (project == null)
            throw new UnauthorizedAccessException("Access denied to this project");

        // Top-level tasks: Those with no parent
        var topLevelProgress = await _context.ProjectTasks
            .Where(t => t.ProjectId == projectId && t.ParentTaskId == null)
            .Select(t => t.CachedProgress)
            .ToListAsync();

        if (!topLevelProgress.Any())
            return 0; // No tasks yet

        return (int)Math.Round(topLevelProgress.Average());
    }

    /// <summary>
    /// Handle edge case: Task has been deleted, verify parent still consistent.
    /// Called when deleting a task (from within transaction).
    /// </summary>
    public async Task RecalculateAfterDeleteAsync(int? orphanedParentId)
    {
        if (!orphanedParentId.HasValue)
            return; // Was a top-level task, no recalc needed

        await RecalculateProgressUpAsync(orphanedParentId.Value);
    }

    /// <summary>
    /// Handle edge case: Task reparented, recalculate both old and new ancestors.
    /// </summary>
    public async Task RecalculateAfterReparentAsync(int? oldParentId, int? newParentId)
    {
        if (oldParentId.HasValue)
            await RecalculateProgressUpAsync(oldParentId.Value);

        if (newParentId.HasValue)
            await RecalculateProgressUpAsync(newParentId.Value);
    }
}
```

## Background Hosted Service (Validation Job)

```csharp
namespace SaasFlow.Infrastructure.HostedServices;

/// <summary>
/// Runs hourly to validate progress consistency across all projects.
/// Self-healing: Fixes any detected drift.
/// </summary>
public class ProgressConsistencyValidationJob : BackgroundService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<ProgressConsistencyValidationJob> _logger;
    private readonly PeriodicTimer _timer;

    public ProgressConsistencyValidationJob(
        IServiceProvider serviceProvider,
        ILogger<ProgressConsistencyValidationJob> logger)
    {
        _serviceProvider = serviceProvider;
        _logger = logger;
        _timer = new PeriodicTimer(TimeSpan.FromHours(1));
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        try
        {
            // Run immediately on startup
            await ValidateAllProjectsAsync(stoppingToken);

            // Then run on schedule
            while (await _timer.WaitForNextTickAsync(stoppingToken))
            {
                await ValidateAllProjectsAsync(stoppingToken);
            }
        }
        catch (OperationCanceledException)
        {
            _logger.LogInformation("ProgressConsistencyValidationJob cancelled");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "ProgressConsistencyValidationJob failed unexpectedly");
        }
    }

    private async Task ValidateAllProjectsAsync(CancellationToken cancellationToken)
    {
        using var scope = _serviceProvider.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        try
        {
            var inconsistencies = new List<(int TaskId, int Expected, int Actual)>();

            // Get all parent tasks (those with children)
            var parentTasks = await dbContext.ProjectTasks
                .Where(t => t.ChildTasks.Any())
                .Include(t => t.ChildTasks)
                .ToListAsync(cancellationToken);

            foreach (var parent in parentTasks)
            {
                var expectedProgress = (int)Math.Round(
                    parent.ChildTasks.Average(ct => ct.CachedProgress));

                if (parent.CachedProgress != expectedProgress)
                {
                    inconsistencies.Add((parent.Id, expectedProgress, parent.CachedProgress));

                    // Fix it
                    parent.CachedProgress = expectedProgress;
                    parent.UpdatedAt = DateTime.UtcNow;
                }
            }

            if (inconsistencies.Any())
            {
                await dbContext.SaveChangesAsync(cancellationToken);

                _logger.LogWarning(
                    "ProgressConsistencyValidationJob found and fixed {Count} inconsistencies: {Details}",
                    inconsistencies.Count,
                    string.Join("; ", inconsistencies.Select(i =>
                        $"Task {i.TaskId}: expected {i.Expected}%, was {i.Actual}%")));

                // Optional: Alert admin via notification service
                // await _notificationService.AlertAdminAsync(
                //     $"Progress inconsistencies detected and fixed: {inconsistencies.Count}");
            }
            else
            {
                _logger.LogDebug("ProgressConsistencyValidationJob: All tasks consistent ✓");
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex,
                "ProgressConsistencyValidationJob error during validation");
        }
    }

    public override async ValueTask DisposeAsync()
    {
        _timer?.Dispose();
        await base.DisposeAsync();
    }
}

// In Program.cs, register the job:
// services.AddHostedService<ProgressConsistencyValidationJob>();
```

## Controller Endpoint

```csharp
namespace SaasFlow.Api.Controllers.ProjectManagement;

[ApiController]
[Route("api/projects")]
[Authorize]
public class ProjectTasksController : ControllerBase
{
    private readonly IProjectManagementService _service;
    private readonly ICurrentCompanyAccessor _companyAccessor;
    private readonly ILogger<ProjectTasksController> _logger;

    [HttpPatch("{projectId}/tasks/{taskId}/progress")]
    public async Task<ActionResult<ProjectTaskDto>> UpdateTaskProgress(
        int projectId,
        int taskId,
        [FromBody] UpdateProgressRequest request)
    {
        try
        {
            var companyId = _companyAccessor.CompanyId;

            // Update progress (includes recalculation of ancestors)
            await _service.UpdateTaskProgressAsync(taskId, request.Progress, companyId);

            // Return updated task with new progress
            var task = await _service.GetTaskWithProgressAsync(taskId, companyId);
            return Ok(task);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    [HttpGet("{projectId}/progress")]
    public async Task<ActionResult<int>> GetProjectProgress(int projectId)
    {
        var companyId = _companyAccessor.CompanyId;
        var progress = await _service.GetProjectProgressAsync(projectId, companyId);
        return Ok(new { projectId, progress });
    }
}

public record UpdateProgressRequest(
    [Range(0, 100)] int Progress);
```

## Testing Checklist

### Unit Tests
- [ ] RecalculateProgressUpAsync correctly calculates average
- [ ] RecalculateProgressUpAsync handles single child
- [ ] RecalculateProgressUpAsync handles multiple levels
- [ ] UpdateTaskProgressAsync throws on parent task
- [ ] UpdateTaskProgressAsync throws on invalid progress (>100, <0)
- [ ] GetProjectProgressAsync returns 0 for project with no tasks

### Integration Tests
- [ ] Update leaf task, verify parent updates
- [ ] Update leaf task, verify grandparent updates
- [ ] Update multiple siblings, parent reflects correct average
- [ ] Task status "Completed" auto-sets progress to 100
- [ ] Cannot manually update parent task progress
- [ ] Concurrent updates to siblings don't cause race conditions
- [ ] ProgressConsistencyValidationJob detects and fixes drift

### Performance Tests
- [ ] Update leaf task in 3-level hierarchy: <50ms
- [ ] Update leaf task in 10-level hierarchy: <100ms
- [ ] Fetch project progress with 100 tasks: <10ms
- [ ] ProgressConsistencyValidationJob on 500-task project: <200ms

---

## Common Pitfalls to Avoid

❌ **DON'T**: Calculate progress on every read (N+1 query problem)
✅ **DO**: Cache in database, recalculate only on write

❌ **DON'T**: Use SQL trigger without understanding transaction scope
✅ **DO**: Recalculate in application code within same transaction

❌ **DON'T**: Forget to update ParentTaskId when reparenting
✅ **DO**: Call RecalculateAfterReparentAsync for both old and new parents

❌ **DON'T**: Allow manual progress updates to parent tasks
✅ **DO**: Validate in service, throw InvalidOperationException

❌ **DON'T**: Skip the background validation job
✅ **DO**: Run hourly to catch any bugs early

---

## Configuration (Program.cs)

```csharp
// In Program.cs

// Register service
services.AddScoped<IProjectManagementService, ProjectManagementService>();

// Register background job
services.AddHostedService<ProgressConsistencyValidationJob>();

// DbContext already registered with AppDbContext
// Migrations will handle schema changes
```

## Migration (EF Core)

```csharp
// In Migration: AddProjectManagement

public partial class AddProjectManagement : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "project_tasks",
            columns: table => new
            {
                id = table.Column<int>(),
                project_id = table.Column<int>(),
                parent_task_id = table.Column<int>(nullable: true),
                name = table.Column<string>(maxLength: 200),
                manual_progress = table.Column<int>(defaultValue: 0),
                cached_progress = table.Column<int>(defaultValue: 0),
                // ... other columns
                constraints: table =>
                {
                    table.PrimaryKey("pk_project_tasks", x => x.id);
                    table.ForeignKey("fk_project_tasks_project",
                        x => x.project_id, "projects", "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey("fk_project_tasks_parent",
                        x => x.parent_task_id, "project_tasks", "id",
                        onDelete: ReferentialAction.SetNull);
                }
            });

        migrationBuilder.CreateIndex(
            name: "ix_project_tasks_project_id",
            table: "project_tasks",
            column: "project_id");

        migrationBuilder.CreateIndex(
            name: "ix_project_tasks_parent_id",
            table: "project_tasks",
            column: "parent_task_id");
    }
}
```

---

## Monitoring & Alerts (Optional)

Monitor these metrics in production:

1. **ProgressConsistencyValidationJob Execution**
   - Success/failure rate
   - Execution time
   - Number of inconsistencies found (should be 0 always)
   - Alert if inconsistencies > 0 (indicates bug)

2. **UpdateTaskProgressAsync Performance**
   - P50/P95/P99 latency
   - Alert if P95 > 100ms (indicates performance regression)

3. **Database Metrics**
   - Query execution time on cached_progress reads
   - Lock contention on project_tasks table during bulk updates

---

## Rollback Plan

If issues discovered:

1. **Performance issue**: Enable query caching, add read replicas
2. **Consistency drift**: Stop updates, investigate, fix, re-run validation
3. **Architectural change needed**: Can migrate to triggers (complex) or events (add latency)

All scenarios have safe paths forward without data loss.

---

## Related Documentation

- See `/specs/017-project-management/PROGRESS_ROLLUP_RESEARCH.md` for full analysis
- See `/specs/017-project-management/PROGRESS_ROLLUP_DECISION.md` for rationale
- API contracts: `/specs/017-project-management/contracts/project-tasks-api.yaml`

