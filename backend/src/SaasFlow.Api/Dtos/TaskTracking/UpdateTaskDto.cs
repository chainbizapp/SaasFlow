using System.ComponentModel.DataAnnotations;
using SaasFlow.Core.Enums;

namespace SaasFlow.Api.Dtos.TaskTracking;

public class UpdateTaskDto
{
    [Required]
    [MaxLength(200)]
    public string Objective { get; set; } = string.Empty;

    [Required]
    public string DefinitionOfDone { get; set; } = string.Empty;

    [Required]
    public TaskEvidenceType EvidenceType { get; set; }

    [Required]
    public TaskSize Size { get; set; }

    public DateTime? TargetDate { get; set; }
    public DateTime? StartDate { get; set; }
    public string? ProjectName { get; set; }

    public int? OwnerId { get; set; }
    
    public List<string> Tags { get; set; } = new();
}
