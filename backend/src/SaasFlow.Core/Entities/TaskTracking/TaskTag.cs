using System.ComponentModel.DataAnnotations;

namespace SaasFlow.Core.Entities.TaskTracking;

public class TaskTag
{
    public int Id { get; set; }
    public int CompanyId { get; set; }
    
    [Required]
    [MaxLength(50)]
    public string Name { get; set; } = string.Empty;
}
