using System.ComponentModel.DataAnnotations;
using SaasFlow.Core.Entities;

namespace SaasFlow.Core.Entities.TaskTracking;

public class TaskNote
{
    public int Id { get; set; }

    public int TaskId { get; set; }
    public TaskItem Task { get; set; } = null!;

    [Required]
    public string Content { get; set; } = string.Empty;

    public int CreatedById { get; set; }
    public User CreatedBy { get; set; } = null!;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
