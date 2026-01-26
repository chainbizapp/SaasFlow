using LeaveFlow.Core.Interfaces;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace LeaveFlow.Infrastructure.Services.Sales;

/// <summary>
/// Background service for processing scheduled notifications
/// </summary>
public class NotificationSchedulerService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<NotificationSchedulerService> _logger;
    private readonly TimeSpan _checkInterval = TimeSpan.FromMinutes(5);

    public NotificationSchedulerService(
        IServiceScopeFactory scopeFactory,
        ILogger<NotificationSchedulerService> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Notification Scheduler Service is starting.");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await ProcessPendingNotificationsAsync(stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred while processing notifications.");
            }

            await Task.Delay(_checkInterval, stoppingToken);
        }

        _logger.LogInformation("Notification Scheduler Service is stopping.");
    }

    private async Task ProcessPendingNotificationsAsync(CancellationToken stoppingToken)
    {
        using var scope = _scopeFactory.CreateScope();
        var notificationService = scope.ServiceProvider.GetRequiredService<ISalesNotificationService>();

        var pendingNotifications = await notificationService.GetPendingNotificationsAsync(DateTime.UtcNow);
        var count = 0;

        foreach (var notification in pendingNotifications)
        {
            if (stoppingToken.IsCancellationRequested)
                break;

            try
            {
                // Mark as delivered (in-app notification delivery)
                await notificationService.MarkAsDeliveredAsync(notification.Id);
                count++;

                _logger.LogDebug(
                    "Delivered notification {NotificationId} of type {Type} to user {UserId}",
                    notification.Id,
                    notification.Type,
                    notification.UserId);

                // TODO: If email notifications are enabled, send email here
                // This would integrate with IEmailService for email delivery
            }
            catch (Exception ex)
            {
                _logger.LogError(ex,
                    "Failed to deliver notification {NotificationId}",
                    notification.Id);
            }
        }

        if (count > 0)
        {
            _logger.LogInformation(
                "Processed {Count} pending notifications",
                count);
        }
    }
}
