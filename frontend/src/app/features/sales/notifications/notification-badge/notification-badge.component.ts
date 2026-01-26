import { Component, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NotificationService } from '../../../../core/services/sales/notification.service';
import { Subscription, interval, switchMap, startWith } from 'rxjs';

@Component({
    selector: 'app-notification-badge',
    standalone: true,
    imports: [CommonModule, RouterModule],
    template: `
    <a 
      routerLink="/app/sales/notifications"
      class="notification-badge relative inline-flex items-center justify-center p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
      [attr.aria-label]="'Notifications' + (unreadCount() > 0 ? ', ' + unreadCount() + ' unread' : '')">
      
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
          d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
      </svg>
      
      <!-- Badge -->
      <span 
        *ngIf="unreadCount() > 0"
        class="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-xs font-bold text-white bg-red-500 rounded-full animate-pulse">
        {{ unreadCount() > 99 ? '99+' : unreadCount() }}
      </span>
    </a>
  `,
    styles: [`
    .notification-badge {
      position: relative;
    }
    
    .notification-badge span.animate-pulse {
      animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }
    
    @keyframes pulse {
      0%, 100% {
        opacity: 1;
      }
      50% {
        opacity: 0.7;
      }
    }
  `]
})
export class NotificationBadgeComponent implements OnInit, OnDestroy {
    private pollingSubscription?: Subscription;
    private pollInterval = 60000; // 60 seconds

    unreadCount = signal<number>(0);

    constructor(private notificationService: NotificationService) { }

    ngOnInit(): void {
        // Initial load
        this.loadUnreadCount();

        // Start polling
        this.pollingSubscription = interval(this.pollInterval).pipe(
            startWith(0),
            switchMap(() => this.notificationService.getUnreadCount())
        ).subscribe({
            next: (response) => this.unreadCount.set(response.count),
            error: (err) => console.error('Failed to load unread count', err)
        });
    }

    ngOnDestroy(): void {
        this.pollingSubscription?.unsubscribe();
    }

    private loadUnreadCount(): void {
        this.notificationService.getUnreadCount().subscribe({
            next: (response) => this.unreadCount.set(response.count),
            error: (err) => console.error('Failed to load unread count', err)
        });
    }
}
