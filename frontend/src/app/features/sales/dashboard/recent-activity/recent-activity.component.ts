import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ActivityItem } from '../../../../core/models/sales/dashboard.model';

@Component({
    selector: 'app-recent-activity',
    standalone: true,
    imports: [CommonModule, RouterModule],
    template: `
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
      <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Activity</h3>
      
      @if (activities.length === 0) {
      <div class="text-center py-8 text-gray-500 dark:text-gray-400">
        <svg class="mx-auto h-10 w-10 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
        <p class="text-sm">No recent activity</p>
      </div>
      } @else {
      <div class="space-y-4 max-h-80 overflow-y-auto">
        @for (activity of activities; track activity.entityId + activity.timestamp) {
        <div class="flex items-start gap-3">
          <!-- Icon -->
          <div class="flex-shrink-0 p-2 rounded-full" [ngClass]="getActivityBgClass(activity.type)">
            <svg class="w-4 h-4" [ngClass]="getActivityIconClass(activity.type)" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="getActivityIcon(activity.type)"/>
            </svg>
          </div>
          
          <!-- Content -->
          <div class="flex-1 min-w-0">
            <p class="text-sm text-gray-900 dark:text-white">
              <span class="font-medium">{{ activity.userName }}</span>
              <span class="text-gray-500 dark:text-gray-400"> {{ getActivityVerb(activity.type) }} </span>
              <a [routerLink]="getActivityLink(activity)" class="font-medium text-blue-600 hover:underline">{{ activity.entityName }}</a>
            </p>
            <p class="text-xs text-gray-500 dark:text-gray-400">{{ formatTime(activity.timestamp) }}</p>
          </div>
        </div>
        }
      </div>
      }
    </div>
  `
})
export class RecentActivityComponent {
    @Input() activities: ActivityItem[] = [];

    getActivityIcon(type: string): string {
        switch (type) {
            case 'QuotationCreated':
                return 'M12 4v16m8-8H4';
            case 'QuotationAccepted':
                return 'M5 13l4 4L19 7';
            case 'ProjectCompleted':
                return 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z';
            case 'CustomerAdded':
                return 'M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z';
            default:
                return 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z';
        }
    }

    getActivityBgClass(type: string): string {
        switch (type) {
            case 'QuotationCreated':
                return 'bg-blue-100 dark:bg-blue-900/30';
            case 'QuotationAccepted':
                return 'bg-green-100 dark:bg-green-900/30';
            case 'ProjectCompleted':
                return 'bg-purple-100 dark:bg-purple-900/30';
            case 'CustomerAdded':
                return 'bg-teal-100 dark:bg-teal-900/30';
            default:
                return 'bg-gray-100 dark:bg-gray-700';
        }
    }

    getActivityIconClass(type: string): string {
        switch (type) {
            case 'QuotationCreated':
                return 'text-blue-600 dark:text-blue-400';
            case 'QuotationAccepted':
                return 'text-green-600 dark:text-green-400';
            case 'ProjectCompleted':
                return 'text-purple-600 dark:text-purple-400';
            case 'CustomerAdded':
                return 'text-teal-600 dark:text-teal-400';
            default:
                return 'text-gray-600 dark:text-gray-400';
        }
    }

    getActivityVerb(type: string): string {
        switch (type) {
            case 'QuotationCreated':
                return 'created quotation';
            case 'QuotationAccepted':
                return 'quotation accepted:';
            case 'ProjectCompleted':
                return 'completed project';
            case 'CustomerAdded':
                return 'added customer';
            default:
                return 'updated';
        }
    }

    getActivityLink(activity: ActivityItem): string {
        switch (activity.entityType) {
            case 'Quotation':
                return `/app/sales/quotations/${activity.entityId}`;
            case 'Project':
                return `/app/sales/projects/${activity.entityId}`;
            case 'Customer':
                return `/app/sales/customers/${activity.entityId}`;
            default:
                return '/app/sales';
        }
    }

    formatTime(timestamp: string): string {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now.getTime() - date.getTime();

        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 60) {
            return `${minutes}m ago`;
        } else if (hours < 24) {
            return `${hours}h ago`;
        } else if (days < 7) {
            return `${days}d ago`;
        } else {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
    }
}
