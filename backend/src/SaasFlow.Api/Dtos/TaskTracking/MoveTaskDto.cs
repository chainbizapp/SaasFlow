namespace SaasFlow.Api.Dtos.TaskTracking;

public class MoveTaskDto
{
    public int TargetColumnId { get; set; }
    public double? OrderIndex { get; set; }
    public string? BlockerReason { get; set; }
}
