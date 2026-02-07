import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NotificationService } from '../../../../core/services/sales/notification.service';
import { NotificationPreferences } from '../../../../core/models/sales/notification.model';

@Component({
  selector: 'app-notification-preferences',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="container mx-auto px-4 py-6 max-w-2xl">
      <!-- Header -->
      <div class="mb-6">
        <div class="flex items-center gap-2 mb-2">
          <a routerLink="/app/sales/notifications" class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </a>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Notification Preferences</h1>
        </div>
        <p class="text-sm text-gray-500 dark:text-gray-400">Configure how you receive notifications</p>
      </div>
      
      <!-- Loading State -->
      <div *ngIf="isLoading()" class="py-12 text-center">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
        <p class="mt-4 text-gray-500 dark:text-gray-400">Loading preferences...</p>
      </div>
      
      <!-- Preferences Form -->
      <div *ngIf="!isLoading() && preferences()" class="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
        <!-- Email Notifications -->
        <div class="p-6 border-b border-gray-200 dark:border-gray-700">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-lg font-medium text-gray-900 dark:text-white">Email Notifications</h3>
              <p class="text-sm text-gray-500 dark:text-gray-400">Receive notifications via email in addition to in-app</p>
            </div>
            <label class="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                [ngModel]="preferences()!.emailEnabled"
                (ngModelChange)="updatePreference('emailEnabled', $event)"
                class="sr-only peer">
              <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-500 peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>
        
        <!-- Notification Types Section -->
        <div class="p-6">
          <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-4">Notification Types</h3>
          <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">Choose which types of notifications you want to receive</p>
          
          <div class="space-y-6">
            <!-- Follow-up Reminders -->
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                  <i class="fas fa-bell text-blue-500"></i>
                </div>
                <div>
                  <h4 class="text-sm font-medium text-gray-900 dark:text-white">Follow-up Reminders</h4>
                  <p class="text-xs text-gray-500 dark:text-gray-400">Customer follow-up reminders and scheduled callbacks</p>
                </div>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  [ngModel]="preferences()!.followUpReminders"
                  (ngModelChange)="updatePreference('followUpReminders', $event)"
                  class="sr-only peer">
                <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-500 peer-checked:bg-blue-600"></div>
              </label>
            </div>
            
            <!-- Quotation Expiry -->
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center">
                  <i class="fas fa-file-invoice text-orange-500"></i>
                </div>
                <div>
                  <h4 class="text-sm font-medium text-gray-900 dark:text-white">Quotation Expiry</h4>
                  <p class="text-xs text-gray-500 dark:text-gray-400">Alerts when quotations are about to expire</p>
                </div>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  [ngModel]="preferences()!.quotationExpiry"
                  (ngModelChange)="updatePreference('quotationExpiry', $event)"
                  class="sr-only peer">
                <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-500 peer-checked:bg-blue-600"></div>
              </label>
            </div>
            
            <!-- Project Milestones -->
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                  <i class="fas fa-flag-checkered text-green-500"></i>
                </div>
                <div>
                  <h4 class="text-sm font-medium text-gray-900 dark:text-white">Project Milestones</h4>
                  <p class="text-xs text-gray-500 dark:text-gray-400">Updates on project status changes and milestones</p>
                </div>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  [ngModel]="preferences()!.projectMilestones"
                  (ngModelChange)="updatePreference('projectMilestones', $event)"
                  class="sr-only peer">
                <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-500 peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </div>
        
        <!-- Saving Indicator -->
        <div *ngIf="isSaving()" class="px-6 py-3 bg-blue-50 dark:bg-blue-900/20 border-t border-gray-200 dark:border-gray-700">
          <p class="text-sm text-blue-600 dark:text-blue-400 flex items-center gap-2">
            <span class="inline-block w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
            Saving preferences...
          </p>
        </div>
        
        <!-- Saved Indicator -->
        <div *ngIf="showSaved()" class="px-6 py-3 bg-green-50 dark:bg-green-900/20 border-t border-gray-200 dark:border-gray-700">
          <p class="text-sm text-green-600 dark:text-green-400 flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            Preferences saved
          </p>
        </div>
      </div>
    </div>
  `
})
export class NotificationPreferencesComponent implements OnInit {
  preferences = signal<NotificationPreferences | null>(null);
  isLoading = signal<boolean>(true);
  isSaving = signal<boolean>(false);
  showSaved = signal<boolean>(false);

  private saveTimeout?: ReturnType<typeof setTimeout>;

  constructor(private notificationService: NotificationService) { }

  ngOnInit(): void {
    this.loadPreferences();
  }

  loadPreferences(): void {
    this.isLoading.set(true);
    this.notificationService.getPreferences().subscribe({
      next: (prefs) => {
        this.preferences.set(prefs);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load preferences', err);
        // Set defaults on error
        this.preferences.set({
          emailEnabled: true,
          followUpReminders: true,
          quotationExpiry: true,
          projectMilestones: true
        });
        this.isLoading.set(false);
      }
    });
  }

  updatePreference(key: keyof NotificationPreferences, value: boolean): void {
    const current = this.preferences();
    if (!current) return;

    const updated = { ...current, [key]: value };
    this.preferences.set(updated);

    // Debounce save
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
    }

    this.saveTimeout = setTimeout(() => {
      this.savePreferences(updated);
    }, 500);
  }

  private savePreferences(prefs: NotificationPreferences): void {
    this.isSaving.set(true);
    this.showSaved.set(false);

    this.notificationService.updatePreferences(prefs).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.showSaved.set(true);
        setTimeout(() => this.showSaved.set(false), 2000);
      },
      error: (err) => {
        console.error('Failed to save preferences', err);
        this.isSaving.set(false);
      }
    });
  }
}
