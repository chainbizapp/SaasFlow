using System.ComponentModel.DataAnnotations;

namespace SaasFlow.Core.Entities.TaskTracking;

public class TaskActivityLog
{
    public int Id { get; set; }

    public int TaskId { get; set; }
    public TaskItem Task { get; set; } = null!;

    [Required]
    public string Action { get; set; } = string.Empty; // e.g., "Moved", "Blocked"

    public string? Details { get; set; } // e.g., "From In Progress to Review"

    [Required]
    public int ActorId { get; set; } // UserId

    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}
