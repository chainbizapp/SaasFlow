using System.ComponentModel.DataAnnotations;
using SaasFlow.Core.Entities.TaskTracking;
using SaasFlow.Core.Enums;

namespace SaasFlow.Core.Entities.ProjectManagement;

/// <summary>
/// Represents a task within a project, supporting hierarchical structure via self-reference.
/// </summary>
public class PMProjectTask
{
    public int Id { get; set; }

    [Required]
    public int ProjectId { get; set; }
    public PMProject? Project { get; set; }

    /// <summary>
    /// Parent task ID for hierarchy. NULL for top-level tasks.
    /// </summary>
    public int? ParentTaskId { get; set; }
    public PMProjectTask? ParentTask { get; set; }

    /// <summary>
    /// Materialized path for efficient hierarchy queries (e.g., "/1/5/12/").
    /// </summary>
    [Required]
    [MaxLength(500)]
    public string Path { get; set; } = "/";

    /// <summary>
    /// Depth in hierarchy (0=root, 1=child, 2=grandchild). Max 3 levels (0, 1, 2).
    /// </summary>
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

    /// <summary>
    /// Computed property: Calendar days (inclusive).
    /// </summary>
    public int Duration => (EndDate.Date - StartDate.Date).Days + 1;

    public int? ResponsibleUserId { get; set; }
    public User? ResponsibleUser { get; set; }

    /// <summary>
    /// Optional link to a TaskItem on the kanban board. Auto-created on PM task creation.
    /// </summary>
    public int? LinkedTaskItemId { get; set; }
    public TaskItem? LinkedTaskItem { get; set; }

    [Required]
    public PMTaskStatus Status { get; set; } = PMTaskStatus.Backlog;

    /// <summary>
    /// Task progress (0-100%). For parent tasks, this is cached from child average.
    /// </summary>
    [Required]
    [Range(0, 100)]
    public int Progress { get; set; } = 0;

    /// <summary>
    /// Sort order within siblings.
    /// </summary>
    [Required]
    public int Order { get; set; } = 0;

    [Required]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Required]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public ICollection<PMProjectTask> ChildTasks { get; set; } = new List<PMProjectTask>();

    // Helper properties
    public bool IsLeafTask => !ChildTasks.Any();
    public bool HasChildren => ChildTasks.Any();

    /// <summary>
    /// Computes progress based on children if parent, or returns stored progress if leaf.
    /// </summary>
    public int CalculatedProgress =>
        HasChildren
            ? (ChildTasks.Any() ? (int)Math.Round(ChildTasks.Average(c => c.Progress)) : 0)
            : Progress;
}
