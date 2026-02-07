import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NotificationService } from '../../../../core/services/sales/notification.service';
import { Notification, NotificationType, NotificationFilters } from '../../../../core/models/sales/notification.model';

@Component({
  selector: 'app-notification-center',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './notification-center.component.html',
  styleUrls: ['./notification-center.component.css']
})
export class NotificationCenterComponent implements OnInit {
  notifications = signal<Notification[]>([]);
  totalCount = signal<number>(0);
  unreadCount = signal<number>(0);
  isLoading = signal<boolean>(false);
  error = signal<string | null>(null);

  // Filter state
  filterType = signal<NotificationType | ''>('');
  filterIsRead = signal<boolean | null>(null);
  currentPage = signal<number>(1);
  pageSize = signal<number>(20);

  // Computed
  totalPages = computed(() => Math.ceil(this.totalCount() / this.pageSize()));
  hasMore = computed(() => this.currentPage() < this.totalPages());

  constructor(private notificationService: NotificationService) { }

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.isLoading.set(true);
    this.error.set(null);

    const filters: NotificationFilters = {
      page: this.currentPage(),
      pageSize: this.pageSize()
    };

    if (this.filterType()) {
      filters.type = this.filterType() as NotificationType;
    }

    if (this.filterIsRead() !== null) {
      filters.isRead = this.filterIsRead()!;
    }

    this.notificationService.getNotifications(filters).subscribe({
      next: (response) => {
        this.notifications.set(response.items);
        this.totalCount.set(response.totalCount);
        this.unreadCount.set(response.unreadCount);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load notifications', err);
        this.error.set('Failed to load notifications');
        this.isLoading.set(false);
      }
    });
  }

  onFilterChange(): void {
    this.currentPage.set(1);
    this.loadNotifications();
  }

  markAsRead(notification: Notification): void {
    if (notification.isRead) return;

    this.notificationService.markAsRead(notification.id).subscribe({
      next: () => {
        const notifications = this.notifications();
        const index = notifications.findIndex(n => n.id === notification.id);
        if (index !== -1) {
          notifications[index] = { ...notifications[index], isRead: true };
          this.notifications.set([...notifications]);
          this.unreadCount.update(count => Math.max(0, count - 1));
        }
      },
      error: (err) => console.error('Failed to mark as read', err)
    });
  }

  markAllAsRead(): void {
    this.notificationService.markAllAsRead().subscribe({
      next: () => {
        const notifications = this.notifications().map(n => ({ ...n, isRead: true }));
        this.notifications.set(notifications);
        this.unreadCount.set(0);
      },
      error: (err) => console.error('Failed to mark all as read', err)
    });
  }

  getEntityRoute(notification: Notification): string[] {
    switch (notification.entityType) {
      case 'Customer':
        return ['/app/sales/customers', notification.entityId.toString()];
      case 'Quotation':
        return ['/app/sales/quotations', notification.entityId.toString()];
      case 'Project':
        return ['/app/sales/projects', notification.entityId.toString()];
      default:
        return ['/app/sales'];
    }
  }

  getNotificationIcon(type: string): string {
    return this.notificationService.getNotificationIcon(type);
  }

  getNotificationColor(type: string): string {
    return this.notificationService.getNotificationColor(type);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    // Less than 1 minute
    if (diff < 60000) {
      return 'Just now';
    }

    // Less than 1 hour
    if (diff < 3600000) {
      const minutes = Math.floor(diff / 60000);
      return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    }

    // Less than 24 hours
    if (diff < 86400000) {
      const hours = Math.floor(diff / 3600000);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    }

    // Less than 7 days
    if (diff < 604800000) {
      const days = Math.floor(diff / 86400000);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    }

    // Older
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  }

  previousPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.update(p => p - 1);
      this.loadNotifications();
    }
  }

  nextPage(): void {
    if (this.hasMore()) {
      this.currentPage.update(p => p + 1);
      this.loadNotifications();
    }
  }
}
