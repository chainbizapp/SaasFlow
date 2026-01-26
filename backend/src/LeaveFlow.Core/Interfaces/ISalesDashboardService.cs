namespace LeaveFlow.Core.Interfaces;

/// <summary>
/// Service interface for sales dashboard and analytics
/// </summary>
public interface ISalesDashboardService
{
    /// <summary>
    /// Get main dashboard metrics and activity
    /// </summary>
    Task<DashboardData> GetDashboardAsync(int companyId, DateTime? fromDate = null, DateTime? toDate = null);
    
    /// <summary>
    /// Get sales funnel data
    /// </summary>
    Task<FunnelData> GetFunnelAsync(int companyId, DateTime? fromDate = null, DateTime? toDate = null);
    
    /// <summary>
    /// Get team performance metrics
    /// </summary>
    Task<TeamPerformanceData> GetTeamPerformanceAsync(int companyId, DateTime? fromDate = null, DateTime? toDate = null);
    
    /// <summary>
    /// Get new customers acquisition stats per month
    /// </summary>
    Task<AcquisitionStatsData> GetAcquisitionStatsAsync(int companyId, int year);
}

public record AcquisitionStatsData(
    int Year,
    IEnumerable<MonthlyAcquisitionStats> MonthlyStats
);

public record MonthlyAcquisitionStats(
    int Month,
    string MonthName,
    int ContactedCount,
    int FeedbackCount,
    int UnlikelyCount
);

// DTOs for dashboard data

public record DashboardData(
    DateRange Period,
    DashboardMetrics Metrics,
    DashboardTrends Trends,
    IEnumerable<ActivityItem> RecentActivity
);

public record DateRange(DateTime FromDate, DateTime ToDate);

public record DashboardMetrics(
    decimal TotalPipelineValue,
    int QuotationsThisMonth,
    int AcceptedQuotations,
    decimal ConversionRate,
    int ActiveProjects,
    int OverdueProjects,
    int TotalCustomers,
    int NewCustomersThisMonth
);

public record DashboardTrends(
    decimal QuotationsChange,
    decimal ConversionChange,
    decimal PipelineChange
);

public record ActivityItem(
    string Type,
    string EntityType,
    int EntityId,
    string EntityName,
    DateTime Timestamp,
    string UserName
);

public record FunnelData(
    IEnumerable<FunnelStage> Stages,
    FunnelSummary FunnelSummary
);

public record FunnelStage(
    string Name,
    int Count,
    decimal Value,
    decimal Percentage
);

public record FunnelSummary(
    int TotalQuotations,
    int IssuedQuotations,
    int AcceptedQuotations,
    int ActiveProjects,
    int CompletedProjects
);

public record TeamPerformanceData(
    DateRange Period,
    IEnumerable<TeamMemberPerformance> Members
);

public record TeamMemberPerformance(
    int UserId,
    string UserName,
    int QuotationsCreated,
    int QuotationsAccepted,
    decimal ConversionRate,
    decimal TotalValue,
    int ProjectsWon,
    int ProjectsCompleted
);
