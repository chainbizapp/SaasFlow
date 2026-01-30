using System.ComponentModel.DataAnnotations;

namespace SaasFlow.Api.Dtos.TaskTracking;

public class AddNoteDto
{
    [Required]
    public string Content { get; set; } = string.Empty;
}
