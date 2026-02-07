using SaasFlow.Core.Enums;

namespace SaasFlow.Core.Models.TaskTracking;

public class TaskBoardItem
{
    public int Id { get; set; }
    public int BoardId { get; set; }
    
    public int ColumnId { get; set; }
    public TaskBoardColumnSummary Column { get; set; } = new();

    public int? OwnerId { get; set; }
    public TaskBoardOwnerSummary? Owner { get; set; }

    public string Objective { get; set; } = string.Empty;
    public TaskEvidenceType EvidenceType { get; set; }
    public TaskSize Size { get; set; }
    
    public bool IsBlocked { get; set; }
    public DateTime? TargetDate { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? ProjectName { get; set; }
    
    public List<string> Tags { get; set; } = new();
    public double OrderIndex { get; set; }
    
    public int EvidenceCount { get; set; }
}

public class TaskBoardColumnSummary
{
    public string Name { get; set; } = string.Empty;
    public TaskColumnType SystemType { get; set; }
}

public class TaskBoardOwnerSummary
{
    public string FullName { get; set; } = string.Empty;
    public string? TaskNickName { get; set; }
}
