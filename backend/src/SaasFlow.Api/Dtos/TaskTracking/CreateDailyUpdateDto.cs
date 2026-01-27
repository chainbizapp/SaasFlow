using System.ComponentModel.DataAnnotations;

namespace SaasFlow.Api.Dtos.TaskTracking;

public class CreateDailyUpdateDto
{
    [Required]
    public string YesterdayWork { get; set; } = string.Empty;

    [Required]
    public string TodayPlan { get; set; } = string.Empty;

    public string? Blockers { get; set; }
}
