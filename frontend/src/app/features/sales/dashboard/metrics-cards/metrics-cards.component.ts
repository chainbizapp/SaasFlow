import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardMetrics, DashboardTrends } from '../../../../core/models/sales/dashboard.model';
import { DashboardService } from '../../../../core/services/sales/dashboard.service';

@Component({
    selector: 'app-metrics-cards',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Pipeline Value -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-5">
        <div class="flex items-center justify-between">
          <div class="p-2 rounded-full bg-blue-100 dark:bg-blue-900/30">
            <svg class="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <span class="text-xs font-medium px-2 py-1 rounded-full"
                [ngClass]="getTrendClass(trends.pipelineChange)">
            {{ formatTrend(trends.pipelineChange) }}
          </span>
        </div>
        <p class="mt-3 text-2xl font-bold text-gray-900 dark:text-white">{{ formatCurrency(metrics.totalPipelineValue) }}</p>
        <p class="text-sm text-gray-500 dark:text-gray-400">Pipeline Value</p>
      </div>

      <!-- Quotations -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-5">
        <div class="flex items-center justify-between">
          <div class="p-2 rounded-full bg-green-100 dark:bg-green-900/30">
            <svg class="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
          </div>
          <span class="text-xs font-medium px-2 py-1 rounded-full"
                [ngClass]="getTrendClass(trends.quotationsChange)">
            {{ formatTrend(trends.quotationsChange) }}
          </span>
        </div>
        <div class="mt-3 flex items-baseline gap-2">
          <p class="text-2xl font-bold text-gray-900 dark:text-white">{{ metrics.quotationsThisMonth }}</p>
          <span class="text-sm text-green-600 dark:text-green-400">{{ metrics.acceptedQuotations }} accepted</span>
        </div>
        <p class="text-sm text-gray-500 dark:text-gray-400">Quotations This Period</p>
      </div>

      <!-- Conversion Rate -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-5">
        <div class="flex items-center justify-between">
          <div class="p-2 rounded-full bg-purple-100 dark:bg-purple-900/30">
            <svg class="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
            </svg>
          </div>
          <span class="text-xs font-medium px-2 py-1 rounded-full"
                [ngClass]="getTrendClass(trends.conversionChange)">
            {{ formatTrend(trends.conversionChange) }}
          </span>
        </div>
        <p class="mt-3 text-2xl font-bold text-gray-900 dark:text-white">{{ metrics.conversionRate }}%</p>
        <p class="text-sm text-gray-500 dark:text-gray-400">Conversion Rate</p>
      </div>

      <!-- Projects -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-5">
        <div class="flex items-center justify-between">
          <div class="p-2 rounded-full bg-orange-100 dark:bg-orange-900/30">
            <svg class="w-5 h-5 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
            </svg>
          </div>
          @if (metrics.overdueProjects > 0) {
          <span class="text-xs font-medium px-2 py-1 rounded-full bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
            {{ metrics.overdueProjects }} overdue
          </span>
          }
        </div>
        <div class="mt-3 flex items-baseline gap-2">
          <p class="text-2xl font-bold text-gray-900 dark:text-white">{{ metrics.activeProjects }}</p>
          <span class="text-sm text-gray-500 dark:text-gray-400">active</span>
        </div>
        <p class="text-sm text-gray-500 dark:text-gray-400">Active Projects</p>
      </div>

      <!-- Total Customers -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-5">
        <div class="flex items-center justify-between">
          <div class="p-2 rounded-full bg-teal-100 dark:bg-teal-900/30">
            <svg class="w-5 h-5 text-teal-600 dark:text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
          </div>
          @if (metrics.newCustomersThisMonth > 0) {
          <span class="text-xs font-medium px-2 py-1 rounded-full bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
            +{{ metrics.newCustomersThisMonth }} new
          </span>
          }
        </div>
        <p class="mt-3 text-2xl font-bold text-gray-900 dark:text-white">{{ metrics.totalCustomers }}</p>
        <p class="text-sm text-gray-500 dark:text-gray-400">Total Customers</p>
      </div>
    </div>
  `
})
export class MetricsCardsComponent {
    @Input() metrics!: DashboardMetrics;
    @Input() trends!: DashboardTrends;

    private dashboardService = inject(DashboardService);

    formatCurrency(amount: number): string {
        return this.dashboardService.formatCurrency(amount);
    }

    formatTrend(value: number): string {
        return this.dashboardService.formatPercentage(value);
    }

    getTrendClass(value: number): string {
        if (value > 0) {
            return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
        } else if (value < 0) {
            return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
        }
        return 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400';
    }
}
