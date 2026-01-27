using System.ComponentModel.DataAnnotations;
using SaasFlow.Core.Enums;

namespace SaasFlow.Core.Entities.TaskTracking;

public class TaskColumn
{
    public int Id { get; set; }
    public int BoardId { get; set; }
    public TaskBoard Board { get; set; } = null!;

    [Required]
    [MaxLength(50)]
    public string Name { get; set; } = string.Empty;

    public int OrderIndex { get; set; }
    public int WipLimit { get; set; } // 0 = no limit

    public TaskColumnType SystemType { get; set; }

    public ICollection<TaskItem> Tasks { get; set; } = new List<TaskItem>();
}
