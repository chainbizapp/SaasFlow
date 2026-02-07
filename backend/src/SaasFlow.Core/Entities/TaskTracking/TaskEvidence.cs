using System.ComponentModel.DataAnnotations;
using SaasFlow.Core.Enums;

namespace SaasFlow.Core.Entities.TaskTracking;

public class TaskEvidence
{
    public int Id { get; set; }

    public int TaskId { get; set; }
    public TaskItem Task { get; set; } = null!;

    public TaskEvidenceType Type { get; set; }
    
    [Required]
    public string Value { get; set; } = string.Empty; // URL or File Path

    [Required]
    public int UploadedBy { get; set; } // UserId

    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
}
