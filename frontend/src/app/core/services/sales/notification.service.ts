import { Injectable, signal, computed } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, interval, switchMap, tap, startWith } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
    Notification,
    NotificationListResponse,
    UnreadCountResponse,
    NotificationPreferences,
    NotificationFilters
} from '../../models/sales/notification.model';

@Injectable({
    providedIn: 'root'
})
export class NotificationService {
    private apiUrl = `${environment.apiUrl}/sales/notifications`;

    // Signals for reactive state management
    private _unreadCount = signal<number>(0);
    private _notifications = signal<Notification[]>([]);
    private _isPolling = signal<boolean>(false);

    /** Public readonly computed signals */
    readonly unreadCount = computed(() => this._unreadCount());
    readonly notifications = computed(() => this._notifications());
    readonly hasUnread = computed(() => this._unreadCount() > 0);

    constructor(private http: HttpClient) { }

    /**
     * Get notifications with pagination and filtering
     */
    getNotifications(filters?: NotificationFilters): Observable<NotificationListResponse> {
        let params = new HttpParams();

        if (filters) {
            if (filters.isRead !== undefined) {
                params = params.set('isRead', filters.isRead.toString());
            }
            if (filters.type) {
                params = params.set('type', filters.type);
            }
            if (filters.page) {
                params = params.set('page', filters.page.toString());
            }
            if (filters.pageSize) {
                params = params.set('pageSize', filters.pageSize.toString());
            }
        }

        return this.http.get<NotificationListResponse>(this.apiUrl, { params }).pipe(
            tap(response => {
                this._notifications.set(response.items);
                this._unreadCount.set(response.unreadCount);
            })
        );
    }

    /**
     * Get unread notification count
     */
    getUnreadCount(): Observable<UnreadCountResponse> {
        return this.http.get<UnreadCountResponse>(`${this.apiUrl}/unread-count`).pipe(
            tap(response => this._unreadCount.set(response.count))
        );
    }

    /**
     * Mark a notification as read
     */
    markAsRead(id: number): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/${id}/read`, {}).pipe(
            tap(() => {
                // Update local state
                const notifications = this._notifications();
                const index = notifications.findIndex(n => n.id === id);
                if (index !== -1 && !notifications[index].isRead) {
                    notifications[index] = { ...notifications[index], isRead: true };
                    this._notifications.set([...notifications]);
                    this._unreadCount.update(count => Math.max(0, count - 1));
                }
            })
        );
    }

    /**
     * Mark all notifications as read
     */
    markAllAsRead(): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/mark-all-read`, {}).pipe(
            tap(() => {
                const notifications = this._notifications().map(n => ({ ...n, isRead: true }));
                this._notifications.set(notifications);
                this._unreadCount.set(0);
            })
        );
    }

    /**
     * Get notification preferences
     */
    getPreferences(): Observable<NotificationPreferences> {
        return this.http.get<NotificationPreferences>(`${this.apiUrl}/preferences`);
    }

    /**
     * Update notification preferences
     */
    updatePreferences(preferences: NotificationPreferences): Observable<NotificationPreferences> {
        return this.http.put<NotificationPreferences>(`${this.apiUrl}/preferences`, preferences);
    }

    /**
     * Start polling for unread count updates
     * Poll every 60 seconds
     */
    startPolling(): void {
        if (this._isPolling()) return;
        this._isPolling.set(true);

        interval(60000).pipe(
            startWith(0),
            switchMap(() => this.getUnreadCount())
        ).subscribe();
    }

    /**
     * Stop polling
     */
    stopPolling(): void {
        this._isPolling.set(false);
    }

    /**
     * Get icon class for notification type
     */
    getNotificationIcon(type: string): string {
        switch (type) {
            case 'FollowUp':
                return 'fa-bell';
            case 'QuotationExpiry':
                return 'fa-file-invoice';
            case 'ProjectMilestone':
                return 'fa-flag-checkered';
            default:
                return 'fa-bell';
        }
    }

    /**
     * Get color class for notification type
     */
    getNotificationColor(type: string): string {
        switch (type) {
            case 'FollowUp':
                return 'text-blue-500';
            case 'QuotationExpiry':
                return 'text-orange-500';
            case 'ProjectMilestone':
                return 'text-green-500';
            default:
                return 'text-gray-500';
        }
    }
}
