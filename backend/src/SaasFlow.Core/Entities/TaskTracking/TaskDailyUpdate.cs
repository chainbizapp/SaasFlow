using System.ComponentModel.DataAnnotations;

namespace SaasFlow.Core.Entities.TaskTracking;

public class TaskDailyUpdate
{
    public int Id { get; set; }

    [Required]
    public string UserId { get; set; } = string.Empty;

    public int CompanyId { get; set; }

    [Required]
    public string YesterdayWork { get; set; } = string.Empty;

    [Required]
    public string TodayPlan { get; set; } = string.Empty;

    public string? Blockers { get; set; }

    public DateTime SubmissionDate { get; set; } = DateTime.UtcNow;
}
