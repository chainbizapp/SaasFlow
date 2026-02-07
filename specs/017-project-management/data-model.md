# Data Model: Project Management Module

**Feature**: 017-project-management
**Date**: 2026-02-06
**Database**: PostgreSQL 17

This document defines the database schema, entities, relationships, and validation rules for the Project Management module.

---

## Entity Relationship Diagram

```
Company (existing)
    │
    ├─1:N─→ User (existing)
    │
    └─1:N─→ Project
              │
              ├─N:1─→ User (Owner)
              │
              └─1:N─→ ProjectTask
                       │
                       ├─N:1─→ User (ResponsibleUser)
                       │
                       └─N:1─→ ProjectTask (ParentTask) [self-reference]
```

---

## Entities

### Project

Represents a managed initiative with a defined timeline.

**Table Name**: `Projects`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `Id` | int | PK, IDENTITY | Primary key |
| `CompanyId` | int | FK(Company), NOT NULL, Index | Tenant scoping (multi-tenancy) |
| `Name` | nvarchar(200) | NOT NULL | Project name |
| `Description` | nvarchar(2000) | NULL | Optional project description |
| `OwnerId` | int | FK(User), NOT NULL | Project owner/manager |
| `StartDate` | date | NOT NULL | Project start date |
| `EndDate` | date | NOT NULL, CHECK(EndDate >= StartDate) | Project end date |
| `Duration` | int | COMPUTED AS (DATEDIFF(day, StartDate, EndDate) + 1) | Calendar days between start and end (inclusive) |
| `Status` | nvarchar(20) | NOT NULL, DEFAULT('Draft') | Enum: Draft, InProgress, OnHold, Completed |
| `OverallProgress` | int | NOT NULL, DEFAULT(0), CHECK(OverallProgress BETWEEN 0 AND 100) | Cached overall progress (0-100%) |
| `CreatedAt` | datetime2 | NOT NULL, DEFAULT(GETUTCDATE()) | Creation timestamp |
| `UpdatedAt` | datetime2 | NOT NULL, DEFAULT(GETUTCDATE()) | Last update timestamp |

**Indexes**:
- `IX_Projects_CompanyId` (for tenant queries)
- `IX_Projects_OwnerId` (for user-specific queries)

**Relationships**:
- `Company` (N:1) — Each project belongs to one company
- `User` (N:1 via OwnerId) — Each project has one owner
- `ProjectTask` (1:N) — Each project has zero or more tasks

---

### ProjectTask

Represents a unit of work within a project, supporting hierarchical structure.

**Table Name**: `ProjectTasks`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `Id` | int | PK, IDENTITY | Primary key |
| `ProjectId` | int | FK(Project), NOT NULL, Index | Parent project |
| `ParentTaskId` | int | FK(ProjectTask), NULL, Index | Parent task (NULL for top-level tasks) |
| `Path` | nvarchar(500) | NOT NULL, DEFAULT('/') | Materialized path (e.g., "/1/5/12/") |
| `Level` | int | NOT NULL, DEFAULT(0), CHECK(Level <= 2) | Depth in hierarchy (0=root, 1=child, 2=grandchild, max 3 levels) |
| `Name` | nvarchar(200) | NOT NULL | Task name |
| `Description` | nvarchar(2000) | NULL | Optional task description |
| `StartDate` | date | NOT NULL | Task start date |
| `EndDate` | date | NOT NULL, CHECK(EndDate >= StartDate) | Task end date |
| `Duration` | int | COMPUTED AS (DATEDIFF(day, StartDate, EndDate) + 1) | Calendar days (inclusive) |
| `ResponsibleUserId` | int | FK(User), NOT NULL | User responsible for this task |
| `Status` | nvarchar(20) | NOT NULL, DEFAULT('NotStarted') | Enum: NotStarted, InProgress, Blocked, Completed |
| `Progress` | int | NOT NULL, DEFAULT(0), CHECK(Progress BETWEEN 0 AND 100) | Cached progress (0-100%) |
| `Order` | int | NOT NULL, DEFAULT(0) | Sort order within siblings |
| `CreatedAt` | datetime2 | NOT NULL, DEFAULT(GETUTCDATE()) | Creation timestamp |
| `UpdatedAt` | datetime2 | NOT NULL, DEFAULT(GETUTCDATE()) | Last update timestamp |

**Indexes**:
- `IX_ProjectTasks_ProjectId` (for project queries)
- `IX_ProjectTasks_ProjectId_Path` (for subtree queries)
- `IX_ProjectTasks_ParentTaskId` (for hierarchy navigation)
- `IX_ProjectTasks_ResponsibleUserId` (for user-specific queries)

**Relationships**:
- `Project` (N:1) — Each task belongs to one project
- `User` (N:1 via ResponsibleUserId) — Each task has one responsible user
- `ProjectTask` (N:1 via ParentTaskId) — Self-reference for hierarchy
- `ProjectTask` (1:N via ChildTasks) — Inverse navigation

**Constraints**:
- `FK_ProjectTasks_ParentTask` with `ON DELETE RESTRICT` (prevent orphaning)
- `CK_ProjectTasks_MaxDepth` CHECK(Level <= 2) (enforce 3-level max)
- `CK_ProjectTasks_DateRange` CHECK(EndDate >= StartDate)

---

## Validation Rules

### Project Validation

| Rule | Type | Validation |
|------|------|-----------|
| **VR-P-001** | Required | Name must not be empty |
| **VR-P-002** | Length | Name ≤ 200 characters |
| **VR-P-003** | Length | Description ≤ 2000 characters (if provided) |
| **VR-P-004** | Date Range | EndDate >= StartDate |
| **VR-P-005** | Enum | Status ∈ {Draft, InProgress, OnHold, Completed} |
| **VR-P-006** | Range | OverallProgress ∈ [0, 100] |
| **VR-P-007** | Foreign Key | OwnerId must reference existing User in same Company |
| **VR-P-008** | Tenant Scoping | CompanyId must match authenticated user's company |

### ProjectTask Validation

| Rule | Type | Validation |
|------|------|-----------|
| **VR-T-001** | Required | Name must not be empty |
| **VR-T-002** | Length | Name ≤ 200 characters |
| **VR-T-003** | Length | Description ≤ 2000 characters (if provided) |
| **VR-T-004** | Date Range | EndDate >= StartDate |
| **VR-T-005** | Enum | Status ∈ {NotStarted, InProgress, Blocked, Completed} |
| **VR-T-006** | Range | Progress ∈ [0, 100] |
| **VR-T-007** | Hierarchy | Level ≤ 2 (max 3 levels: 0, 1, 2) |
| **VR-T-008** | Foreign Key | ResponsibleUserId must reference existing User in same Company as Project |
| **VR-T-009** | Foreign Key | ProjectId must reference existing Project |
| **VR-T-010** | Foreign Key | ParentTaskId (if not NULL) must reference existing ProjectTask in same Project |
| **VR-T-011** | Circular Reference | ParentTaskId must not create circular reference (task cannot be ancestor of itself) |
| **VR-T-012** | Path Integrity | Path must follow pattern `/\d+(/\d+)*/` |
| **VR-T-013** | Leaf Task | Only leaf tasks (no children) can have manually set progress |

---

## State Transitions

### Project Status

```
Draft → InProgress → Completed
  ↓         ↓
  → OnHold →
```

**Rules**:
- Draft → InProgress: Allowed when project has at least one task
- InProgress → OnHold: Allowed anytime
- OnHold → InProgress: Allowed anytime
- Any → Completed: Allowed only when OverallProgress = 100%

### Task Status

```
NotStarted → InProgress → Completed
               ↓
             Blocked
               ↓
          (back to InProgress)
```

**Rules**:
- NotStarted → InProgress: Allowed anytime
- InProgress → Blocked: Allowed anytime
- Blocked → InProgress: Allowed anytime
- Any → Completed: Automatically sets Progress = 100%

### Progress Calculation

**Leaf Task Progress**:
- Manually set by user (0-100%)
- Automatically set to 100% when Status = Completed

**Parent Task Progress**:
- Computed as AVG(ChildTasks.Progress)
- Cannot be manually set (read-only)
- Recalculated recursively when any child progress changes

**Project Overall Progress**:
- Computed as AVG(TopLevelTasks.Progress) where TopLevelTasks.ParentTaskId IS NULL
- Cannot be manually set (read-only)
- Recalculated when any top-level task progress changes

---

## Materialized Path Pattern

The `Path` column follows the materialized path pattern for efficient hierarchy queries.

**Format**: `/{id}/{parent_id}/{grandparent_id}/`

**Examples**:
```
Task 1 (top-level):        Path = "/1/"
  ├─ Task 5 (child):       Path = "/1/5/"
  │   └─ Task 12 (grandchild): Path = "/1/5/12/"
  └─ Task 6 (child):       Path = "/1/6/"
Task 2 (top-level):        Path = "/2/"
```

**Path Maintenance**:
- Automatically updated when ParentTaskId changes
- Used for efficient subtree queries (e.g., `WHERE Path LIKE '/1/5/%'`)
- Path updates cascade to all descendants when task is moved

**Query Patterns**:

**Get all descendants of task 5**:
```sql
SELECT * FROM ProjectTasks WHERE Path LIKE '/1/5/%'
```

**Get all tasks at level 1 (children of root)**:
```sql
SELECT * FROM ProjectTasks WHERE Level = 1
```

**Get siblings of task 12**:
```sql
SELECT * FROM ProjectTasks WHERE ParentTaskId = (SELECT ParentTaskId FROM ProjectTasks WHERE Id = 12)
```

---

## EF Core Entity Definitions

### Project Entity

```csharp
namespace SaasFlow.Core.Entities.ProjectManagement;

public class Project
{
    public int Id { get; set; }

    [Required]
    public int CompanyId { get; set; }
    public Company? Company { get; set; }

    [Required]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(2000)]
    public string? Description { get; set; }

    [Required]
    public int OwnerId { get; set; }
    public User? Owner { get; set; }

    [Required]
    public DateTime StartDate { get; set; }

    [Required]
    public DateTime EndDate { get; set; }

    // Computed property (not persisted)
    public int Duration => (EndDate - StartDate).Days + 1;

    [Required]
    [MaxLength(20)]
    public string Status { get; set; } = "Draft";  // Draft, InProgress, OnHold, Completed

    [Required]
    [Range(0, 100)]
    public int OverallProgress { get; set; } = 0;

    [Required]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Required]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public ICollection<ProjectTask> Tasks { get; set; } = new List<ProjectTask>();

    // Computed property for top-level tasks
    public IEnumerable<ProjectTask> TopLevelTasks =>
        Tasks.Where(t => t.ParentTaskId == null);
}
```

### ProjectTask Entity

```csharp
namespace SaasFlow.Core.Entities.ProjectManagement;

public class ProjectTask
{
    public int Id { get; set; }

    [Required]
    public int ProjectId { get; set; }
    public Project? Project { get; set; }

    public int? ParentTaskId { get; set; }
    public ProjectTask? ParentTask { get; set; }

    [Required]
    [MaxLength(500)]
    public string Path { get; set; } = "/";

    [Required]
    [Range(0, 2)]
    public int Level { get; set; } = 0;

    [Required]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(2000)]
    public string? Description { get; set; }

    [Required]
    public DateTime StartDate { get; set; }

    [Required]
    public DateTime EndDate { get; set; }

    // Computed property (not persisted)
    public int Duration => (EndDate - StartDate).Days + 1;

    [Required]
    public int ResponsibleUserId { get; set; }
    public User? ResponsibleUser { get; set; }

    [Required]
    [MaxLength(20)]
    public string Status { get; set; } = "NotStarted";  // NotStarted, InProgress, Blocked, Completed

    [Required]
    [Range(0, 100)]
    public int Progress { get; set; } = 0;

    [Required]
    public int Order { get; set; } = 0;

    [Required]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Required]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public ICollection<ProjectTask> ChildTasks { get; set; } = new List<ProjectTask>();

    // Helper properties
    public bool IsLeafTask => !ChildTasks.Any();
    public bool HasChildren => ChildTasks.Any();

    // Computed progress (for validation)
    public int CalculatedProgress =>
        HasChildren
            ? (int)Math.Round(ChildTasks.Average(c => c.Progress))
            : Progress;
}
```

---

## Fluent API Configuration

```csharp
// In AppDbContext.OnModelCreating

modelBuilder.Entity<Project>(entity =>
{
    entity.ToTable("Projects");

    entity.HasIndex(e => e.CompanyId)
        .HasDatabaseName("IX_Projects_CompanyId");

    entity.HasIndex(e => e.OwnerId)
        .HasDatabaseName("IX_Projects_OwnerId");

    entity.HasOne(e => e.Company)
        .WithMany()
        .HasForeignKey(e => e.CompanyId)
        .OnDelete(DeleteBehavior.Restrict);

    entity.HasOne(e => e.Owner)
        .WithMany()
        .HasForeignKey(e => e.OwnerId)
        .OnDelete(DeleteBehavior.Restrict);

    entity.Property(e => e.Status)
        .HasDefaultValue("Draft");

    entity.Property(e => e.OverallProgress)
        .HasDefaultValue(0);
});

modelBuilder.Entity<ProjectTask>(entity =>
{
    entity.ToTable("ProjectTasks");

    entity.HasIndex(e => e.ProjectId)
        .HasDatabaseName("IX_ProjectTasks_ProjectId");

    entity.HasIndex(e => new { e.ProjectId, e.Path })
        .HasDatabaseName("IX_ProjectTasks_ProjectId_Path");

    entity.HasIndex(e => e.ParentTaskId)
        .HasDatabaseName("IX_ProjectTasks_ParentTaskId");

    entity.HasIndex(e => e.ResponsibleUserId)
        .HasDatabaseName("IX_ProjectTasks_ResponsibleUserId");

    entity.HasOne(e => e.Project)
        .WithMany(p => p.Tasks)
        .HasForeignKey(e => e.ProjectId)
        .OnDelete(DeleteBehavior.Cascade);

    entity.HasOne(e => e.ParentTask)
        .WithMany(t => t.ChildTasks)
        .HasForeignKey(e => e.ParentTaskId)
        .OnDelete(DeleteBehavior.Restrict);  // Prevent orphaning

    entity.HasOne(e => e.ResponsibleUser)
        .WithMany()
        .HasForeignKey(e => e.ResponsibleUserId)
        .OnDelete(DeleteBehavior.Restrict);

    entity.Property(e => e.Path)
        .HasDefaultValue("/");

    entity.Property(e => e.Level)
        .HasDefaultValue(0);

    entity.Property(e => e.Status)
        .HasDefaultValue("NotStarted");

    entity.Property(e => e.Progress)
        .HasDefaultValue(0);

    entity.Property(e => e.Order)
        .HasDefaultValue(0);
});
```

---

## Migration Script Preview

```csharp
public partial class AddProjectManagement : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Projects",
            columns: table => new
            {
                Id = table.Column<int>(nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                CompanyId = table.Column<int>(nullable: false),
                Name = table.Column<string>(maxLength: 200, nullable: false),
                Description = table.Column<string>(maxLength: 2000, nullable: true),
                OwnerId = table.Column<int>(nullable: false),
                StartDate = table.Column<DateTime>(type: "date", nullable: false),
                EndDate = table.Column<DateTime>(type: "date", nullable: false),
                Status = table.Column<string>(maxLength: 20, nullable: false, defaultValue: "Draft"),
                OverallProgress = table.Column<int>(nullable: false, defaultValue: 0),
                CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "GETUTCDATE()"),
                UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "GETUTCDATE()")
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Projects", x => x.Id);
                table.ForeignKey("FK_Projects_Company", x => x.CompanyId, "Companies", "Id", onDelete: ReferentialAction.Restrict);
                table.ForeignKey("FK_Projects_Owner", x => x.OwnerId, "Users", "Id", onDelete: ReferentialAction.Restrict);
                table.CheckConstraint("CK_Projects_DateRange", "[EndDate] >= [StartDate]");
                table.CheckConstraint("CK_Projects_OverallProgress", "[OverallProgress] BETWEEN 0 AND 100");
            });

        migrationBuilder.CreateTable(
            name: "ProjectTasks",
            columns: table => new
            {
                Id = table.Column<int>(nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                ProjectId = table.Column<int>(nullable: false),
                ParentTaskId = table.Column<int>(nullable: true),
                Path = table.Column<string>(maxLength: 500, nullable: false, defaultValue: "/"),
                Level = table.Column<int>(nullable: false, defaultValue: 0),
                Name = table.Column<string>(maxLength: 200, nullable: false),
                Description = table.Column<string>(maxLength: 2000, nullable: true),
                StartDate = table.Column<DateTime>(type: "date", nullable: false),
                EndDate = table.Column<DateTime>(type: "date", nullable: false),
                ResponsibleUserId = table.Column<int>(nullable: false),
                Status = table.Column<string>(maxLength: 20, nullable: false, defaultValue: "NotStarted"),
                Progress = table.Column<int>(nullable: false, defaultValue: 0),
                Order = table.Column<int>(nullable: false, defaultValue: 0),
                CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "GETUTCDATE()"),
                UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "GETUTCDATE()")
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_ProjectTasks", x => x.Id);
                table.ForeignKey("FK_ProjectTasks_Project", x => x.ProjectId, "Projects", "Id", onDelete: ReferentialAction.Cascade);
                table.ForeignKey("FK_ProjectTasks_ParentTask", x => x.ParentTaskId, "ProjectTasks", "Id", onDelete: ReferentialAction.Restrict);
                table.ForeignKey("FK_ProjectTasks_ResponsibleUser", x => x.ResponsibleUserId, "Users", "Id", onDelete: ReferentialAction.Restrict);
                table.CheckConstraint("CK_ProjectTasks_DateRange", "[EndDate] >= [StartDate]");
                table.CheckConstraint("CK_ProjectTasks_MaxDepth", "[Level] <= 2");
                table.CheckConstraint("CK_ProjectTasks_Progress", "[Progress] BETWEEN 0 AND 100");
            });

        migrationBuilder.CreateIndex(
            name: "IX_Projects_CompanyId",
            table: "Projects",
            column: "CompanyId");

        migrationBuilder.CreateIndex(
            name: "IX_Projects_OwnerId",
            table: "Projects",
            column: "OwnerId");

        migrationBuilder.CreateIndex(
            name: "IX_ProjectTasks_ProjectId",
            table: "ProjectTasks",
            column: "ProjectId");

        migrationBuilder.CreateIndex(
            name: "IX_ProjectTasks_ProjectId_Path",
            table: "ProjectTasks",
            columns: new[] { "ProjectId", "Path" });

        migrationBuilder.CreateIndex(
            name: "IX_ProjectTasks_ParentTaskId",
            table: "ProjectTasks",
            column: "ParentTaskId");

        migrationBuilder.CreateIndex(
            name: "IX_ProjectTasks_ResponsibleUserId",
            table: "ProjectTasks",
            column: "ResponsibleUserId");
    }
}
```

---

## Summary

- **2 new tables**: `Projects`, `ProjectTasks`
- **Hierarchical structure**: Self-referencing `ProjectTask` with materialized path pattern
- **Multi-tenancy**: Column-based isolation via `CompanyId`
- **Performance**: Indexed queries for tenant, owner, hierarchy, path-based subtrees
- **Validation**: CHECK constraints for date ranges, progress bounds, hierarchy depth
- **Cascading**: Project deletion cascades to tasks; task deletion restricted if has children
- **Progress**: Cached in columns, recalculated in application layer (not triggers)

All entities follow existing SaasFlow conventions (CompanyId scoping, nullable reference types, UTC timestamps, identity PKs).
