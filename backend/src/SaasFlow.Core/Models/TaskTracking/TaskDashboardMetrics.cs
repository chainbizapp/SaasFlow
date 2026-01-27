namespace SaasFlow.Core.Models.TaskTracking;

public class TaskDashboardMetrics
{
    public int TotalTasks { get; set; }
    public int CompletedTasks { get; set; }
    public int InProgressTasks { get; set; }
    public int BlockedTasks { get; set; }
    
    // Outcome-based metrics (No time tracking!)
    public double CompletionRate { get; set; } // Percentage
    
    // Maybe breakdown by size
    public int SmallTasksCompleted { get; set; }
    public int MediumTasksCompleted { get; set; }
    public int LargeTasksCompleted { get; set; }

    public List<MemberPerformance> MemberPerformance { get; set; } = new();
    public List<DailyMetric> RecentCompletedTasks { get; set; } = new();
}

public class MemberPerformance
{
    public string MemberName { get; set; } = string.Empty;
    public int CompletedCount { get; set; }
    public int InProgressCount { get; set; }
    public int BlockedCount { get; set; }
    public int SmallCount { get; set; }
    public int MediumCount { get; set; }
    public int LargeCount { get; set; }
}

public class DailyMetric
{
    public DateTime Date { get; set; }
    public int Count { get; set; }
}
