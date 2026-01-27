using System.ComponentModel.DataAnnotations;

namespace SaasFlow.Core.Entities.TaskTracking;

public class TaskBoard
{
    public int Id { get; set; }
    public int CompanyId { get; set; }

    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    public ICollection<TaskColumn> Columns { get; set; } = new List<TaskColumn>();
    public ICollection<TaskItem> Tasks { get; set; } = new List<TaskItem>();
}
