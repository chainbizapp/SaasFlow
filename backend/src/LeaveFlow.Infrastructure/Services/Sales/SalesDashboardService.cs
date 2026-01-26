using LeaveFlow.Core.Entities.Sales;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Infrastructure.Services.Sales;

/// <summary>
/// Service for sales dashboard analytics and metrics
/// </summary>
public class SalesDashboardService : ISalesDashboardService
{
    private readonly AppDbContext _context;

    public SalesDashboardService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<DashboardData> GetDashboardAsync(int companyId, DateTime? fromDate = null, DateTime? toDate = null)
    {
        var now = DateTime.UtcNow;
        var from = fromDate ?? new DateTime(now.Year, now.Month, 1);
        var to = toDate ?? now;
        var period = new DateRange(from, to);

        // Calculate previous period for trends
        var periodDays = (to - from).Days;
        var prevFrom = from.AddDays(-periodDays - 1);
        var prevTo = from.AddDays(-1);

        // Current period metrics
        var quotationsQuery = _context.Quotations
            .Where(q => q.CompanyId == companyId);
        
        var currentQuotations = await quotationsQuery
            .Where(q => q.CreatedAt >= from && q.CreatedAt <= to)
            .ToListAsync();
        
        var prevQuotations = await quotationsQuery
            .Where(q => q.CreatedAt >= prevFrom && q.CreatedAt <= prevTo)
            .ToListAsync();

        var quotationsThisMonth = currentQuotations.Count;
        var acceptedQuotations = currentQuotations.Count(q => q.Status == QuotationStatus.Accepted);
        var conversionRate = quotationsThisMonth > 0 
            ? (decimal)acceptedQuotations / quotationsThisMonth * 100 
            : 0;

        var prevQuotationsCount = prevQuotations.Count;
        var prevAccepted = prevQuotations.Count(q => q.Status == QuotationStatus.Accepted);
        var prevConversionRate = prevQuotationsCount > 0 
            ? (decimal)prevAccepted / prevQuotationsCount * 100 
            : 0;

        // Pipeline value (draft + issued quotations)
        var pipelineValue = await quotationsQuery
            .Where(q => q.Status == QuotationStatus.Draft || q.Status == QuotationStatus.Issued)
            .SumAsync(q => q.GrandTotal);

        var prevPipelineValue = await quotationsQuery
            .Where(q => (q.Status == QuotationStatus.Draft || q.Status == QuotationStatus.Issued) 
                && q.CreatedAt <= prevTo)
            .SumAsync(q => q.GrandTotal);

        // Projects
        var projectsQuery = _context.Projects
            .Where(p => p.CompanyId == companyId);
        
        var activeProjects = await projectsQuery
            .Where(p => p.Status != ProjectStatus.Completed)
            .CountAsync();
        
        var overdueProjects = await projectsQuery
            .Where(p => p.EndDate < now 
                && p.Status != ProjectStatus.Completed)
            .CountAsync();

        // Customers
        var totalCustomers = await _context.Customers
            .Where(c => c.CompanyId == companyId)
            .CountAsync();
        
        var newCustomers = await _context.Customers
            .Where(c => c.CompanyId == companyId 
                && c.CreatedAt >= from && c.CreatedAt <= to)
            .CountAsync();

        var metrics = new DashboardMetrics(
            pipelineValue,
            quotationsThisMonth,
            acceptedQuotations,
            Math.Round(conversionRate, 1),
            activeProjects,
            overdueProjects,
            totalCustomers,
            newCustomers
        );

        // Trends (% change from previous period)
        var quotationsChange = prevQuotationsCount > 0 
            ? (decimal)(quotationsThisMonth - prevQuotationsCount) / prevQuotationsCount * 100 
            : 0;
        var conversionChange = prevConversionRate > 0 
            ? conversionRate - prevConversionRate 
            : 0;
        var pipelineChange = prevPipelineValue > 0 
            ? (pipelineValue - prevPipelineValue) / prevPipelineValue * 100 
            : 0;

        var trends = new DashboardTrends(
            Math.Round(quotationsChange, 1),
            Math.Round(conversionChange, 1),
            Math.Round(pipelineChange, 1)
        );

        // Recent activity
        var recentActivity = await GetRecentActivityAsync(companyId, 10);

        return new DashboardData(period, metrics, trends, recentActivity);
    }

    public async Task<FunnelData> GetFunnelAsync(int companyId, DateTime? fromDate = null, DateTime? toDate = null)
    {
        var now = DateTime.UtcNow;
        var from = fromDate ?? new DateTime(now.Year, now.Month, 1);
        var to = toDate ?? now;

        var quotations = await _context.Quotations
            .Where(q => q.CompanyId == companyId)
            .Where(q => q.CreatedAt >= from && q.CreatedAt <= to)
            .ToListAsync();

        var projects = await _context.Projects
            .Where(p => p.CompanyId == companyId)
            .Where(p => p.CreatedAt >= from && p.CreatedAt <= to)
            .ToListAsync();

        var totalQuotations = quotations.Count;
        var issuedQuotations = quotations.Count(q => q.Status >= QuotationStatus.Issued);
        var acceptedQuotations = quotations.Count(q => q.Status == QuotationStatus.Accepted);
        var activeProjects = projects.Count(p => p.Status != ProjectStatus.Completed);
        var completedProjects = projects.Count(p => p.Status == ProjectStatus.Completed);

        var stages = new List<FunnelStage>
        {
            new("All Quotations", totalQuotations, quotations.Sum(q => q.GrandTotal), 100),
            new("Issued", issuedQuotations, 
                quotations.Where(q => q.Status >= QuotationStatus.Issued).Sum(q => q.GrandTotal),
                totalQuotations > 0 ? (decimal)issuedQuotations / totalQuotations * 100 : 0),
            new("Accepted", acceptedQuotations, 
                quotations.Where(q => q.Status == QuotationStatus.Accepted).Sum(q => q.GrandTotal),
                totalQuotations > 0 ? (decimal)acceptedQuotations / totalQuotations * 100 : 0),
            new("Active Projects", activeProjects, 
                projects.Where(p => p.Status != ProjectStatus.Completed).Sum(p => p.Value),
                totalQuotations > 0 ? (decimal)activeProjects / totalQuotations * 100 : 0),
            new("Completed", completedProjects, 
                projects.Where(p => p.Status == ProjectStatus.Completed).Sum(p => p.Value),
                totalQuotations > 0 ? (decimal)completedProjects / totalQuotations * 100 : 0)
        };

        var summary = new FunnelSummary(
            totalQuotations,
            issuedQuotations,
            acceptedQuotations,
            activeProjects,
            completedProjects
        );

        return new FunnelData(stages, summary);
    }

    public async Task<TeamPerformanceData> GetTeamPerformanceAsync(int companyId, DateTime? fromDate = null, DateTime? toDate = null)
    {
        var now = DateTime.UtcNow;
        var from = fromDate ?? new DateTime(now.Year, now.Month, 1);
        var to = toDate ?? now;
        var period = new DateRange(from, to);

        // Get all users in the company who have created quotations
        var quotationsByUser = await _context.Quotations
            .Where(q => q.CompanyId == companyId)
            .Where(q => q.CreatedAt >= from && q.CreatedAt <= to)
            .GroupBy(q => q.CreatedById)
            .Select(g => new
            {
                UserId = g.Key,
                QuotationsCreated = g.Count(),
                QuotationsAccepted = g.Count(q => q.Status == QuotationStatus.Accepted),
                TotalValue = g.Where(q => q.Status == QuotationStatus.Accepted).Sum(q => q.GrandTotal)
            })
            .ToListAsync();

        // Get projects by creator
        var projectsByUser = await _context.Projects
            .Where(p => p.CompanyId == companyId)
            .Where(p => p.CreatedAt >= from && p.CreatedAt <= to)
            .GroupBy(p => p.CreatedById)
            .Select(g => new
            {
                UserId = g.Key,
                ProjectsWon = g.Count(),
                ProjectsCompleted = g.Count(p => p.Status == ProjectStatus.Completed)
            })
            .ToListAsync();

        // Get user names
        var userIds = quotationsByUser.Select(q => q.UserId)
            .Union(projectsByUser.Select(p => p.UserId))
            .Distinct()
            .ToList();

        var users = await _context.Users
            .Where(u => userIds.Contains(u.Id))
            .ToDictionaryAsync(u => u.Id, u => u.FullName);

        var members = userIds.Select(userId =>
        {
            var quotationData = quotationsByUser.FirstOrDefault(q => q.UserId == userId);
            var projectData = projectsByUser.FirstOrDefault(p => p.UserId == userId);
            
            var created = quotationData?.QuotationsCreated ?? 0;
            var accepted = quotationData?.QuotationsAccepted ?? 0;
            var conversionRate = created > 0 ? (decimal)accepted / created * 100 : 0;

            return new TeamMemberPerformance(
                userId,
                users.GetValueOrDefault(userId, "Unknown"),
                created,
                accepted,
                Math.Round(conversionRate, 1),
                quotationData?.TotalValue ?? 0,
                projectData?.ProjectsWon ?? 0,
                projectData?.ProjectsCompleted ?? 0
            );
        }).OrderByDescending(m => m.TotalValue).ToList();

        return new TeamPerformanceData(period, members);
    }

    public async Task<AcquisitionStatsData> GetAcquisitionStatsAsync(int companyId, int year)
    {
        var fromDate = new DateTime(year, 1, 1);
        var toDate = new DateTime(year, 12, 31, 23, 59, 59);

        var customers = await _context.Customers
            .Where(c => c.CompanyId == companyId && c.CreatedAt >= fromDate && c.CreatedAt <= toDate)
            .Select(c => new { c.CreatedAt.Month, c.Stage })
            .ToListAsync();

        var monthlyStats = new List<MonthlyAcquisitionStats>();
        
        for (int month = 1; month <= 12; month++)
        {
            var monthCustomers = customers.Where(c => c.Month == month).ToList();
            
            // "Started Contacting" -> Prospect & Contacted
            var contacted = monthCustomers.Count(c => c.Stage == CustomerStage.Prospect || c.Stage == CustomerStage.Contacted);
            
            // "Received Feedback" -> Engagement & Active
            var feedback = monthCustomers.Count(c => c.Stage == CustomerStage.Engagement || c.Stage == CustomerStage.Active);
            
            // "Unlikely" -> Inactive
            var unlikely = monthCustomers.Count(c => c.Stage == CustomerStage.Inactive);
            
            var monthName = System.Globalization.CultureInfo.CurrentCulture.DateTimeFormat.GetMonthName(month);
            monthlyStats.Add(new MonthlyAcquisitionStats(month, monthName, contacted, feedback, unlikely));
        }

        return new AcquisitionStatsData(year, monthlyStats);
    }

    private async Task<IEnumerable<ActivityItem>> GetRecentActivityAsync(int companyId, int limit)
    {
        var activities = new List<ActivityItem>();

        // Recent quotations
        var recentQuotations = await _context.Quotations
            .Where(q => q.CompanyId == companyId)
            .OrderByDescending(q => q.CreatedAt)
            .Take(limit)
            .Select(q => new { q.Id, q.QuotationNo, q.Status, q.CreatedAt, q.CreatedById })
            .ToListAsync();

        var userIds = recentQuotations.Select(q => q.CreatedById).Distinct().ToList();
        var userNames = await _context.Users
            .Where(u => userIds.Contains(u.Id))
            .ToDictionaryAsync(u => u.Id, u => u.FullName);

        foreach (var q in recentQuotations)
        {
            var type = q.Status == QuotationStatus.Accepted ? "QuotationAccepted" : "QuotationCreated";
            activities.Add(new ActivityItem(
                type,
                "Quotation",
                q.Id,
                q.QuotationNo,
                q.CreatedAt,
                userNames.GetValueOrDefault(q.CreatedById, "Unknown")
            ));
        }

        // Recent customers
        var recentCustomers = await _context.Customers
            .Where(c => c.CompanyId == companyId)
            .OrderByDescending(c => c.CreatedAt)
            .Take(5)
            .Select(c => new { c.Id, c.CompanyName, c.CreatedAt, c.CreatedById })
            .ToListAsync();

        var customerUserIds = recentCustomers.Select(c => c.CreatedById).Distinct().ToList();
        var customerUserNames = await _context.Users
            .Where(u => customerUserIds.Contains(u.Id))
            .ToDictionaryAsync(u => u.Id, u => u.FullName);

        foreach (var c in recentCustomers)
        {
            activities.Add(new ActivityItem(
                "CustomerAdded",
                "Customer",
                c.Id,
                c.CompanyName,
                c.CreatedAt,
                customerUserNames.GetValueOrDefault(c.CreatedById, "Unknown")
            ));
        }

        // Recent completed projects
        var recentProjects = await _context.Projects
            .Where(p => p.CompanyId == companyId && p.Status == ProjectStatus.Completed)
            .OrderByDescending(p => p.UpdatedAt)
            .Take(5)
            .Select(p => new { p.Id, p.Name, p.UpdatedAt, p.CreatedById })
            .ToListAsync();

        var projectUserIds = recentProjects.Select(p => p.CreatedById).Distinct().ToList();
        var projectUserNames = await _context.Users
            .Where(u => projectUserIds.Contains(u.Id))
            .ToDictionaryAsync(u => u.Id, u => u.FullName);

        foreach (var p in recentProjects)
        {
            activities.Add(new ActivityItem(
                "ProjectCompleted",
                "Project",
                p.Id,
                p.Name,
                p.UpdatedAt ?? DateTime.UtcNow,
                projectUserNames.GetValueOrDefault(p.CreatedById, "Unknown")
            ));
        }

        return activities.OrderByDescending(a => a.Timestamp).Take(limit);
    }
}
