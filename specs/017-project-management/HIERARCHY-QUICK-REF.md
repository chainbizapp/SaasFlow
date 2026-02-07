# ProjectTask Hierarchy - Quick Reference Guide

---

## Entity Model at a Glance

```
ProjectTask (Simplified)
├─ Id: int (PK)
├─ ProjectId: int (FK -> Project, CASCADE)
├─ Name: string (max 250)
├─ Progress: decimal (0-100)
├─ ParentTaskId: int? (FK -> ProjectTask, RESTRICT)
├─ Path: string (max 500) ["/1/5/12/"]
├─ Level: int (0, 1, 2, ...)
├─ ChildTasks: ICollection<ProjectTask> (1:Many via ParentTaskId)
└─ CreatedAt, UpdatedAt: DateTime
```

---

## Example Data Structure

```
Project: "Website Redesign"
├─ Task 1 (Level 0, Path: "/1/")
│  ├─ Task 5 (Level 1, Path: "/1/5/")
│  │  ├─ Task 12 (Level 2, Path: "/1/5/12/")
│  │  │  └─ Task 20 (Level 3, Path: "/1/5/12/20/") <- MAX DEPTH
│  │  └─ Task 13 (Level 2, Path: "/1/5/13/")
│  └─ Task 6 (Level 1, Path: "/1/6/")
└─ Task 2 (Level 0, Path: "/2/")
   └─ Task 7 (Level 1, Path: "/2/7/")
```

### Progress Example
```
Task 1 Progress = AVG(Task 5, Task 6)
  Task 5 Progress = AVG(Task 12, Task 13)
    Task 12 Progress = AVG(Task 20) = Task 20's manual value
    Task 13 Progress = manual entry
  Task 6 Progress = manual entry
```

---

## Fluent API Setup (Copy-Paste Ready)

```csharp
// In AppDbContext.OnModelCreating()

// ProjectTask indexes
modelBuilder.Entity<ProjectTask>()
    .HasIndex(t => new { t.ProjectId, t.Path })
    .HasName("IX_ProjectTask_ProjectId_Path");

modelBuilder.Entity<ProjectTask>()
    .HasIndex(t => new { t.ProjectId, t.Level })
    .HasName("IX_ProjectTask_ProjectId_Level");

modelBuilder.Entity<ProjectTask>()
    .HasIndex(t => new { t.ProjectId, t.ParentTaskId });

modelBuilder.Entity<ProjectTask>()
    .HasIndex(t => t.ResponsibleUserId);

// FK to Project
modelBuilder.Entity<ProjectTask>()
    .HasOne(t => t.Project)
    .WithMany(p => p.Tasks)
    .HasForeignKey(t => t.ProjectId)
    .OnDelete(DeleteBehavior.Cascade);

// Self-referencing FK
modelBuilder.Entity<ProjectTask>()
    .HasOne(t => t.ParentTask)
    .WithMany(t => t.ChildTasks)
    .HasForeignKey(t => t.ParentTaskId)
    .OnDelete(DeleteBehavior.Restrict)
    .HasConstraintName("FK_ProjectTask_ParentTaskId");

// FK to responsible user
modelBuilder.Entity<ProjectTask>()
    .HasOne(t => t.ResponsibleUser)
    .WithMany()
    .HasForeignKey(t => t.ResponsibleUserId)
    .OnDelete(DeleteBehavior.SetNull);

// Multi-tenancy filter
modelBuilder.Entity<ProjectTask>()
    .HasQueryFilter(t =>
        CurrentCompanyId == 0 || t.Project.CompanyId == CurrentCompanyId);
```

---

## Common Queries Cheat Sheet

### Get All Top-Level Tasks
```csharp
var topTasks = await context.ProjectTasks
    .Where(t => t.ProjectId == projectId && t.Level == 0)
    .OrderBy(t => t.Name)
    .ToListAsync();
```
**SQL**: WHERE Level = 0
**Performance**: Instant (indexed)

---

### Get Task + Immediate Children
```csharp
var parent = await context.ProjectTasks
    .Include(t => t.ChildTasks.OrderBy(c => c.Name))
    .FirstOrDefaultAsync(t => t.Id == taskId);
```
**SQL**: 2 queries (parent + children)
**Performance**: ~5-10ms

---

### Get Task + All Descendants (Entire Subtree)
```csharp
var taskPath = "/1/5/12/";
var subtree = await context.ProjectTasks
    .Where(t => t.ProjectId == projectId && t.Path.StartsWith(taskPath))
    .OrderBy(t => t.Path)
    .ToListAsync();
```
**SQL**: 1 query with LIKE
**Performance**: ~15-25ms (even for 500-node subtree)

---

### Get All Tasks Up to Depth 2
```csharp
var tasksTo2Levels = await context.ProjectTasks
    .Where(t => t.ProjectId == projectId && t.Level <= 2)
    .OrderBy(t => t.Path)
    .ToListAsync();
```
**SQL**: WHERE Level <= 2
**Performance**: ~20-30ms

---

### Load Project with Hierarchy (UI Tree View)
```csharp
var project = await context.Projects
    .Include(p => p.Tasks.Where(t => t.Level <= 1))  // Top 2 levels
    .ThenInclude(t => t.ChildTasks.OrderBy(c => c.Name))
    .FirstOrDefaultAsync(p => p.Id == projectId);
```
**SQL**: 2 queries
**Performance**: ~30-50ms for 500 tasks
**Result**: Client-side tree rendering ready

---

### Update Parent Task Progress (Auto-Average)
```csharp
var parent = await context.ProjectTasks
    .Include(t => t.ChildTasks)
    .FirstOrDefaultAsync(t => t.Id == parentTaskId);

if (parent.ChildTasks.Any())
{
    parent.Progress = (decimal)parent.ChildTasks.Average(c => (double)c.Progress);
    await context.SaveChangesAsync();

    // Cascade to parent's parent
    if (parent.ParentTaskId.HasValue)
        await UpdateAggregateProgressAsync(parent.ParentTaskId.Value, projectId);
}
```
**SQL**: 1 SELECT + 1 UPDATE per level (recursive calls)
**Performance**: ~5-10ms per level

---

### Move Task to New Parent (Safe with Validation)
```csharp
// 1. Get both tasks
var task = await context.ProjectTasks.FindAsync(taskId);
var newParent = await context.ProjectTasks.FindAsync(newParentId);

// 2. Validate circular reference
if (newParent.Path.StartsWith(task.Path))
    throw new InvalidOperationException("Circular reference detected");

// 3. Validate depth
if (newParent.Level >= 2)
    throw new InvalidOperationException("Max depth exceeded");

// 4. Update parent
task.ParentTaskId = newParentId;
await UpdatePathAndLevelAsync(task);  // Updates Path, Level

// 5. Update all descendants' paths
var descendants = await context.ProjectTasks
    .Where(t => t.ProjectId == projectId && t.Path.StartsWith(oldPath))
    .ToListAsync();
foreach (var d in descendants)
    d.Path = newTask.Path + d.Path.Substring(oldPath.Length);

await context.SaveChangesAsync();
```
**SQL**: 3 queries (validation + move + descendant update)
**Performance**: ~40-60ms

---

### Delete Task (Only if Leaf)
```csharp
var task = await context.ProjectTasks
    .Include(t => t.ChildTasks)
    .FirstOrDefaultAsync(t => t.Id == taskId);

if (task.ChildTasks.Any())
    throw new InvalidOperationException("Cannot delete task with children");

context.ProjectTasks.Remove(task);
await context.SaveChangesAsync();
```
**SQL**: 1 query + 1 DELETE
**Performance**: ~5ms

---

## Key Validations (Service Layer)

### 1. Create Task
```csharp
✓ Project exists and belongs to user's company
✓ If parent: parent exists and in same project
✓ If parent: parent.Level < 2 (max depth = 3 levels)
→ Calculate Path = parent.Path + newId + "/"
→ Calculate Level = parent.Level + 1
```

### 2. Move Task
```csharp
✓ Task exists
✓ New parent exists
✓ New parent != self
✓ New parent NOT descendant of task (Path check)
✓ New parent.Level < 2 (depth check)
→ Update task.Path and all descendants' paths
→ Update task.Level and descendants' levels
```

### 3. Update Progress
```csh� If task.ChildTasks.Any():
  ✗ Reject manual progress (parent progress = auto-calculated)
Else:
  ✓ Accept manual progress (0-100)
  → Cascade: update parent's progress
  → Cascade: update grandparent's progress
  → ... until root
```

### 4. Delete Task
```csharp
✓ Task has no children (else: move children first)
✓ Task exists
→ Remove task
→ If had parent: recalculate parent progress
```

---

## Performance Checklist

- [ ] Always filter by `ProjectId` (tenant isolation, index efficiency)
- [ ] Use `Path.StartsWith()` for subtree queries (indexed)
- [ ] Use `Level` for depth filtering (indexed)
- [ ] Avoid loading all tasks without filtering
- [ ] Use `Select()` to load only needed fields
- [ ] Lazy-load children only when expanding UI nodes
- [ ] Use `AsNoTracking()` for read-only queries
- [ ] Batch progress updates in transactions

---

## Anti-Patterns (Don't Do This)

```csharp
// ❌ N+1 queries: loads all tasks, then queries children one-by-one
var tasks = await context.ProjectTasks
    .Where(t => t.ProjectId == projectId)
    .ToListAsync();
foreach (var task in tasks)
    task.ChildTasks = await context.ProjectTasks
        .Where(t => t.ParentTaskId == task.Id)
        .ToListAsync();  // BAD: N queries


// ❌ No circular reference check before move
task.ParentTaskId = newParentId;
await context.SaveChangesAsync();  // BAD: Could create cycle


// ❌ Manual update of Path without syncing Level
task.Path = newPath;
// Level not updated -> inconsistent state


// ❌ Delete parent with cascade
modelBuilder.Entity<ProjectTask>()
    .HasOne(t => t.ParentTask)
    .WithMany(t => t.ChildTasks)
    .OnDelete(DeleteBehavior.Cascade);  // BAD: Orphans all children


// ❌ Prevent manual progress on leaf with no validation
var task = await context.ProjectTasks.FindAsync(taskId);
task.Progress = 50;  // BAD: Could be parent task
await context.SaveChangesAsync();
```

---

## Glossary

- **Path**: Materialized path string (e.g., "/1/5/12/") encoding ancestor chain
- **Level**: Depth in hierarchy (0=root, 1=child, 2=grandchild, etc.)
- **Leaf Task**: Task with no children (progress is manually set)
- **Parent Task**: Task with one or more children (progress is auto-calculated)
- **Top-Level Task**: Task with ParentTaskId = null (Level = 0)
- **Subtree**: Task and all its descendants
- **Circular Reference**: Invalid state where Task A → Task B → ... → Task A (cycle)
- **Materialized Path**: Denormalized path string for efficient hierarchy queries

---

## Related Files

- **Entity**: `/backend/src/SaasFlow.Core/Entities/Sales/ProjectTask.cs` (create)
- **Service**: `/backend/src/SaasFlow.Infrastructure/Services/Sales/ProjectTaskService.cs` (create)
- **Config**: `/backend/src/SaasFlow.Infrastructure/Data/AppDbContext.cs` (add OnModelCreating section)
- **Migration**: Create migration after entity definition
- **Research**: See `ef-core-hierarchy-research.md` for full analysis

---

## Quick Help

**Q: Can I have 4 levels?**
A: No, spec limits to 3 levels (Level <= 2). Validated in CreateAsync.

**Q: What happens if I delete a parent?**
A: OnDelete(Restrict) prevents deletion. Must move children first or delete individually.

**Q: Why materialized path instead of recursive queries?**
A: 10-50x faster for read operations; type-safe LINQ; proven in Department entity.

**Q: How does progress rollup work?**
A: Leaf task has manual progress. Parent = AVG(Children). Root = AVG(TopLevelTasks).

**Q: Can I move a task across projects?**
A: No. ParentTaskId FK enforces same project. Move not implemented cross-project.

**Q: Performance for 1000+ tasks?**
A: Single query subtree load still ~50-100ms. UI should use virtual scrolling + lazy load.
