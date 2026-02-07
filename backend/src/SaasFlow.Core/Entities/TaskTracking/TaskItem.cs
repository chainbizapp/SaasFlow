using System.ComponentModel.DataAnnotations;
using SaasFlow.Core.Enums;
using SaasFlow.Core.Entities;

namespace SaasFlow.Core.Entities.TaskTracking;

public class TaskItem
{
    public int Id { get; set; }
    
    public int BoardId { get; set; }
    public TaskBoard Board { get; set; } = null!;

    public int ColumnId { get; set; }
    public TaskColumn Column { get; set; } = null!;

    public int? OwnerId { get; set; }
    public User? Owner { get; set; }

    [Required]
    [MaxLength(200)]
    public string Objective { get; set; } = string.Empty;

    [Required]
    public string DefinitionOfDone { get; set; } = string.Empty;

    public TaskEvidenceType EvidenceType { get; set; }
    public TaskSize Size { get; set; }

    public bool IsBlocked { get; set; }
    public string? BlockerReason { get; set; }

    public DateTime? TargetDate { get; set; }
    public DateTime? StartDate { get; set; }
    
    [MaxLength(100)]
    public string? ProjectName { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }

    public ICollection<TaskEvidence> Evidence { get; set; } = new List<TaskEvidence>();
    public ICollection<TaskActivityLog> ActivityLogs { get; set; } = new List<TaskActivityLog>();
    public ICollection<TaskNote> Notes { get; set; } = new List<TaskNote>();
    
    public List<string> Tags { get; set; } = new();
    public double OrderIndex { get; set; }
}
