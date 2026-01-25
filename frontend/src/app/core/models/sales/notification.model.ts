/**
 * Sales Notification Models
 */

export type NotificationType = 'FollowUp' | 'QuotationExpiry' | 'ProjectMilestone';

export interface Notification {
    id: number;
    type: NotificationType;
    title: string;
    message: string;
    entityType: 'Customer' | 'Quotation' | 'Project';
    entityId: number;
    entityName?: string;
    isRead: boolean;
    scheduledDate: string;
    createdAt: string;
}

export interface NotificationListResponse {
    items: Notification[];
    totalCount: number;
    page: number;
    pageSize: number;
    unreadCount: number;
}

export interface UnreadCountResponse {
    count: number;
}

export interface NotificationPreferences {
    emailEnabled: boolean;
    followUpReminders: boolean;
    quotationExpiry: boolean;
    projectMilestones: boolean;
}

export interface NotificationFilters {
    isRead?: boolean;
    type?: NotificationType;
    page?: number;
    pageSize?: number;
}
