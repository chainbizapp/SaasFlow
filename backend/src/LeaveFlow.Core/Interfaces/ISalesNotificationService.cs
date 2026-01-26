using LeaveFlow.Core.Entities.Sales;
using LeaveFlow.Core.Enums;

namespace LeaveFlow.Core.Interfaces;

/// <summary>
/// Service interface for managing sales notifications
/// </summary>
public interface ISalesNotificationService
{
    /// <summary>
    /// Get paginated notifications for a user
    /// </summary>
    Task<(IEnumerable<SalesNotification> Items, int TotalCount, int UnreadCount)> GetUserNotificationsAsync(
        int userId, 
        int companyId,
        bool? isRead = null,
        NotificationType? type = null,
        int page = 1, 
        int pageSize = 20);
    
    /// <summary>
    /// Get unread notification count for a user
    /// </summary>
    Task<int> GetUnreadCountAsync(int userId, int companyId);
    
    /// <summary>
    /// Mark a notification as read
    /// </summary>
    Task<bool> MarkAsReadAsync(int notificationId, int userId, int companyId);
    
    /// <summary>
    /// Mark all notifications as read for a user
    /// </summary>
    Task MarkAllAsReadAsync(int userId, int companyId);
    
    /// <summary>
    /// Create a notification
    /// </summary>
    Task<SalesNotification> CreateNotificationAsync(SalesNotification notification);
    
    /// <summary>
    /// Create notification for follow-up reminder
    /// </summary>
    Task<SalesNotification> CreateFollowUpNotificationAsync(
        int userId, 
        int companyId, 
        int customerId, 
        string customerName, 
        string message,
        DateTime scheduledDate);
    
    /// <summary>
    /// Create notification for quotation expiry
    /// </summary>
    Task<SalesNotification> CreateQuotationExpiryNotificationAsync(
        int userId, 
        int companyId, 
        int quotationId, 
        string quotationNo, 
        DateTime expiryDate);
    
    /// <summary>
    /// Create notification for project milestone
    /// </summary>
    Task<SalesNotification> CreateProjectMilestoneNotificationAsync(
        int userId, 
        int companyId, 
        int projectId, 
        string projectName, 
        string milestoneDescription);
    
    /// <summary>
    /// Get pending notifications ready for delivery
    /// </summary>
    Task<IEnumerable<SalesNotification>> GetPendingNotificationsAsync(DateTime asOfDate);
    
    /// <summary>
    /// Mark notification as delivered
    /// </summary>
    Task MarkAsDeliveredAsync(int notificationId);
}
