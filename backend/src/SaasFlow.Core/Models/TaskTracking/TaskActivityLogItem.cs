namespace SaasFlow.Core.Models.TaskTracking;

public class TaskActivityLogItem
{
    public int Id { get; set; }
    public int TaskId { get; set; }
    public string TaskObjective { get; set; } = string.Empty;
    public string Action { get; set; } = string.Empty;
    public string? Details { get; set; }
    public int ActorId { get; set; }
    public string ActorName { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; }
}
