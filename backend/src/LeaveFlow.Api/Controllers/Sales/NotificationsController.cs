using LeaveFlow.Core.Entities.Sales;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace LeaveFlow.Api.Controllers.Sales;

/// <summary>
/// Controller for managing sales notifications
/// </summary>
[ApiController]
[Route("api/sales/notifications")]
[Authorize(Policy = "Sales")]
public class NotificationsController : ControllerBase
{
    private readonly ISalesNotificationService _notificationService;

    public NotificationsController(ISalesNotificationService notificationService)
    {
        _notificationService = notificationService;
    }

    private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private int GetCompanyId() => int.Parse(User.FindFirstValue("companyId")!);

    /// <summary>
    /// Get user's notifications with pagination and filtering
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<NotificationListResponse>> GetNotifications(
        [FromQuery] bool? isRead = null,
        [FromQuery] NotificationType? type = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var userId = GetUserId();
        var companyId = GetCompanyId();

        var (items, totalCount, unreadCount) = await _notificationService.GetUserNotificationsAsync(
            userId, companyId, isRead, type, page, pageSize);

        var response = new NotificationListResponse
        {
            Items = items.Select(MapToDto).ToList(),
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize,
            UnreadCount = unreadCount
        };

        return Ok(response);
    }

    /// <summary>
    /// Get unread notification count
    /// </summary>
    [HttpGet("unread-count")]
    public async Task<ActionResult<UnreadCountResponse>> GetUnreadCount()
    {
        var userId = GetUserId();
        var companyId = GetCompanyId();

        var count = await _notificationService.GetUnreadCountAsync(userId, companyId);

        return Ok(new UnreadCountResponse { Count = count });
    }

    /// <summary>
    /// Mark a notification as read
    /// </summary>
    [HttpPost("{id}/read")]
    public async Task<IActionResult> MarkAsRead(int id)
    {
        var userId = GetUserId();
        var companyId = GetCompanyId();

        var success = await _notificationService.MarkAsReadAsync(id, userId, companyId);

        if (!success)
        {
            return NotFound();
        }

        return NoContent();
    }

    /// <summary>
    /// Mark all notifications as read
    /// </summary>
    [HttpPost("mark-all-read")]
    public async Task<IActionResult> MarkAllAsRead()
    {
        var userId = GetUserId();
        var companyId = GetCompanyId();

        await _notificationService.MarkAllAsReadAsync(userId, companyId);

        return NoContent();
    }

    /// <summary>
    /// Get user notification preferences
    /// </summary>
    [HttpGet("preferences")]
    public ActionResult<NotificationPreferences> GetPreferences()
    {
        // TODO: Implement user-specific preferences stored in database
        // For now, return default preferences
        return Ok(new NotificationPreferences
        {
            EmailEnabled = true,
            FollowUpReminders = true,
            QuotationExpiry = true,
            ProjectMilestones = true
        });
    }

    /// <summary>
    /// Update user notification preferences
    /// </summary>
    [HttpPut("preferences")]
    public ActionResult<NotificationPreferences> UpdatePreferences([FromBody] NotificationPreferences preferences)
    {
        // TODO: Persist user-specific preferences to database
        // For now, just return the provided preferences
        return Ok(preferences);
    }

    private static NotificationDto MapToDto(SalesNotification notification)
    {
        return new NotificationDto
        {
            Id = notification.Id,
            Type = notification.Type,
            Title = notification.Title,
            Message = notification.Message,
            EntityType = notification.EntityType,
            EntityId = notification.EntityId,
            EntityName = notification.EntityName,
            IsRead = notification.IsRead,
            ScheduledDate = notification.ScheduledDate,
            CreatedAt = notification.CreatedAt
        };
    }
}

// DTOs
public class NotificationDto
{
    public int Id { get; set; }
    public NotificationType Type { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string EntityType { get; set; } = string.Empty;
    public int EntityId { get; set; }
    public string? EntityName { get; set; }
    public bool IsRead { get; set; }
    public DateTime ScheduledDate { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class NotificationListResponse
{
    public List<NotificationDto> Items { get; set; } = new();
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int UnreadCount { get; set; }
}

public class UnreadCountResponse
{
    public int Count { get; set; }
}

public class NotificationPreferences
{
    public bool EmailEnabled { get; set; } = true;
    public bool FollowUpReminders { get; set; } = true;
    public bool QuotationExpiry { get; set; } = true;
    public bool ProjectMilestones { get; set; } = true;
}
