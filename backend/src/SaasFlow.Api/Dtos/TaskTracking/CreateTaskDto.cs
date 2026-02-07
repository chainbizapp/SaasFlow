using System.ComponentModel.DataAnnotations;
using SaasFlow.Core.Enums;

namespace SaasFlow.Api.Dtos.TaskTracking;

public class CreateTaskDto
{
    public int BoardId { get; set; }
    public int ColumnId { get; set; }

    [Required]
    public string Objective { get; set; } = string.Empty;

    [Required]
    public string DefinitionOfDone { get; set; } = string.Empty;

    public TaskEvidenceType EvidenceType { get; set; }
    public TaskSize Size { get; set; }
    public DateTime? TargetDate { get; set; }
    public DateTime? StartDate { get; set; }
    public string? ProjectName { get; set; }
    public int? OwnerId { get; set; }
    public List<string> Tags { get; set; } = new();
}
