using System.ComponentModel.DataAnnotations;
using SaasFlow.Core.Enums;

namespace SaasFlow.Core.Entities.ProjectManagement;

/// <summary>
/// Represents a managed project with a defined timeline.
/// </summary>
public class PMProject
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

    /// <summary>
    /// Computed property: Calendar days between start and end (inclusive).
    /// </summary>
    public int Duration => (EndDate.Date - StartDate.Date).Days + 1;

    [Required]
    public PMProjectStatus Status { get; set; } = PMProjectStatus.Draft;

    /// <summary>
    /// Cached overall progress (0-100%). Updated when task progress changes.
    /// </summary>
    [Required]
    [Range(0, 100)]
    public int OverallProgress { get; set; } = 0;

    [Required]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Required]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public ICollection<PMProjectTask> Tasks { get; set; } = new List<PMProjectTask>();
    public ICollection<PMProjectMember> Members { get; set; } = new List<PMProjectMember>();

    // Helper property for top-level tasks
    public IEnumerable<PMProjectTask> TopLevelTasks => Tasks.Where(t => t.ParentTaskId == null);
}
