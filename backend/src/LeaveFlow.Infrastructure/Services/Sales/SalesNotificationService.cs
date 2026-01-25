using LeaveFlow.Core.Entities.Sales;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Infrastructure.Services.Sales;

/// <summary>
/// Service for managing sales notifications
/// </summary>
public class SalesNotificationService : ISalesNotificationService
{
    private readonly AppDbContext _context;

    public SalesNotificationService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<(IEnumerable<SalesNotification> Items, int TotalCount, int UnreadCount)> GetUserNotificationsAsync(
        int userId,
        int companyId,
        bool? isRead = null,
        NotificationType? type = null,
        int page = 1,
        int pageSize = 20)
    {
        var query = _context.SalesNotifications
            .Where(n => n.UserId == userId && n.CompanyId == companyId && n.IsDelivered)
            .AsQueryable();

        if (isRead.HasValue)
        {
            query = query.Where(n => n.IsRead == isRead.Value);
        }

        if (type.HasValue)
        {
            query = query.Where(n => n.Type == type.Value);
        }

        var totalCount = await query.CountAsync();
        var unreadCount = await _context.SalesNotifications
            .Where(n => n.UserId == userId && n.CompanyId == companyId && n.IsDelivered && !n.IsRead)
            .CountAsync();

        var items = await query
            .OrderByDescending(n => n.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, totalCount, unreadCount);
    }

    public async Task<int> GetUnreadCountAsync(int userId, int companyId)
    {
        return await _context.SalesNotifications
            .Where(n => n.UserId == userId && n.CompanyId == companyId && n.IsDelivered && !n.IsRead)
            .CountAsync();
    }

    public async Task<bool> MarkAsReadAsync(int notificationId, int userId, int companyId)
    {
        var notification = await _context.SalesNotifications
            .FirstOrDefaultAsync(n => n.Id == notificationId && n.UserId == userId && n.CompanyId == companyId);

        if (notification == null)
        {
            return false;
        }

        notification.IsRead = true;
        notification.ReadAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return true;
    }

    public async Task MarkAllAsReadAsync(int userId, int companyId)
    {
        var unreadNotifications = await _context.SalesNotifications
            .Where(n => n.UserId == userId && n.CompanyId == companyId && n.IsDelivered && !n.IsRead)
            .ToListAsync();

        var now = DateTime.UtcNow;
        foreach (var notification in unreadNotifications)
        {
            notification.IsRead = true;
            notification.ReadAt = now;
        }

        await _context.SaveChangesAsync();
    }

    public async Task<SalesNotification> CreateNotificationAsync(SalesNotification notification)
    {
        notification.CreatedAt = DateTime.UtcNow;
        _context.SalesNotifications.Add(notification);
        await _context.SaveChangesAsync();
        return notification;
    }

    public async Task<SalesNotification> CreateFollowUpNotificationAsync(
        int userId,
        int companyId,
        int customerId,
        string customerName,
        string message,
        DateTime scheduledDate)
    {
        var notification = new SalesNotification
        {
            CompanyId = companyId,
            UserId = userId,
            Type = NotificationType.FollowUp,
            Title = $"Follow-up Reminder: {customerName}",
            Message = message,
            EntityType = "Customer",
            EntityId = customerId,
            EntityName = customerName,
            ScheduledDate = scheduledDate,
            IsDelivered = false,
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };

        return await CreateNotificationAsync(notification);
    }

    public async Task<SalesNotification> CreateQuotationExpiryNotificationAsync(
        int userId,
        int companyId,
        int quotationId,
        string quotationNo,
        DateTime expiryDate)
    {
        var notification = new SalesNotification
        {
            CompanyId = companyId,
            UserId = userId,
            Type = NotificationType.QuotationExpiry,
            Title = $"Quotation Expiring: {quotationNo}",
            Message = $"Quotation {quotationNo} will expire on {expiryDate:yyyy-MM-dd}. Please follow up with the customer.",
            EntityType = "Quotation",
            EntityId = quotationId,
            EntityName = quotationNo,
            ScheduledDate = expiryDate.AddDays(-3), // Notify 3 days before expiry
            IsDelivered = false,
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };

        return await CreateNotificationAsync(notification);
    }

    public async Task<SalesNotification> CreateProjectMilestoneNotificationAsync(
        int userId,
        int companyId,
        int projectId,
        string projectName,
        string milestoneDescription)
    {
        var notification = new SalesNotification
        {
            CompanyId = companyId,
            UserId = userId,
            Type = NotificationType.ProjectMilestone,
            Title = $"Project Milestone: {projectName}",
            Message = milestoneDescription,
            EntityType = "Project",
            EntityId = projectId,
            EntityName = projectName,
            ScheduledDate = DateTime.UtcNow,
            IsDelivered = true, // Immediate delivery
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };

        return await CreateNotificationAsync(notification);
    }

    public async Task<IEnumerable<SalesNotification>> GetPendingNotificationsAsync(DateTime asOfDate)
    {
        return await _context.SalesNotifications
            .Where(n => !n.IsDelivered && n.ScheduledDate <= asOfDate)
            .OrderBy(n => n.ScheduledDate)
            .ToListAsync();
    }

    public async Task MarkAsDeliveredAsync(int notificationId)
    {
        var notification = await _context.SalesNotifications.FindAsync(notificationId);
        if (notification != null)
        {
            notification.IsDelivered = true;
            notification.DeliveredAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }
    }
}
