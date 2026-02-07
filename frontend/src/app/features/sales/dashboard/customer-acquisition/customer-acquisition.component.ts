import { Component, Input, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AcquisitionStatsResponse, MonthlyAcquisitionStats } from '../../../../core/models/sales/dashboard.model';

@Component({
  selector: 'app-customer-acquisition',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 mt-5">
      <div class="flex justify-between items-center mb-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white">New Customer Acquisition</h3>
        <div class="flex items-center space-x-2 text-sm">
          <div class="flex items-center">
            <span class="w-3 h-3 rounded-full bg-blue-500 mr-1"></span>
            <span class="text-gray-600 dark:text-gray-400">Contacted</span>
          </div>
          <div class="flex items-center">
            <span class="w-3 h-3 rounded-full bg-green-500 mr-1"></span>
            <span class="text-gray-600 dark:text-gray-400">Feedback</span>
          </div>
          <div class="flex items-center">
            <span class="w-3 h-3 rounded-full bg-gray-400 mr-1"></span>
            <span class="text-gray-600 dark:text-gray-400">Unlikely</span>
          </div>
        </div>
      </div>
      
      <div class="relative h-64">
        <!-- Grid lines -->
        <div class="absolute inset-0 flex flex-col justify-between text-xs text-gray-400 dark:text-gray-500 pointer-events-none">
          <div class="border-b border-gray-100 dark:border-gray-700 w-full h-[1px]"></div>
          <div class="border-b border-gray-100 dark:border-gray-700 w-full h-[1px]"></div>
          <div class="border-b border-gray-100 dark:border-gray-700 w-full h-[1px]"></div>
          <div class="border-b border-gray-100 dark:border-gray-700 w-full h-[1px]"></div>
          <div class="border-b border-gray-100 dark:border-gray-700 w-full h-[1px]"></div>
        </div>

        <div class="absolute inset-0 flex items-end justify-between px-2 pt-6">
          @for (month of stats.monthlyStats; track month.month) {
          <div class="flex flex-col items-center flex-1 group relative">
            <!-- Tooltip -->
            <div class="absolute bottom-full mb-2 hidden group-hover:block z-10 p-2 bg-gray-900 text-white text-xs rounded shadow-lg whitespace-nowrap">
              <div class="font-bold">{{ month.monthName }}</div>
              <div>Contacted: {{ month.contactedCount }}</div>
              <div>Feedback: {{ month.feedbackCount }}</div>
              <div>Unlikely: {{ month.unlikelyCount }}</div>
              <div class="border-t border-gray-700 mt-1 pt-1">Total: {{ getTotal(month) }}</div>
            </div>

            <!-- Stacked Bar (Full height container based on max value) -->
            <div class="w-4 sm:w-8 md:w-10 rounded-t-sm flex flex-col justify-end overflow-hidden transition-all duration-300 hover:opacity-90"
                 [style.height.%]="getBarHeight(month)">
              
              <!-- Unlikely -->
              <div class="bg-gray-400 transition-all duration-300" 
                   [style.height.%]="getSegmentHeight(month.unlikelyCount, month)"
                   [class.h-0]="month.unlikelyCount === 0"></div>
              
              <!-- Contacted -->
              <div class="bg-blue-500 transition-all duration-300" 
                   [style.height.%]="getSegmentHeight(month.contactedCount, month)"
                   [class.h-0]="month.contactedCount === 0"></div>

              <!-- Feedback -->
              <div class="bg-green-500 transition-all duration-300" 
                   [style.height.%]="getSegmentHeight(month.feedbackCount, month)"
                   [class.h-0]="month.feedbackCount === 0"></div>
            </div>
            
            <!-- X Axis Label -->
            <div class="mt-2 text-xs text-gray-500 dark:text-gray-400 rotate-0 truncate px-1">{{ month.monthName.substring(0, 3) }}</div>
          </div>
          }
        </div>
      </div>
    </div>
  `
})
export class CustomerAcquisitionComponent {
  @Input({ required: true }) stats!: AcquisitionStatsResponse;

  maxCount = computed(() => {
    if (!this.stats?.monthlyStats?.length) return 10;
    const max = Math.max(...this.stats.monthlyStats.map(m => this.getTotal(m)));
    return max > 0 ? max : 10;
  });

  getTotal(month: MonthlyAcquisitionStats): number {
    return month.contactedCount + month.feedbackCount + month.unlikelyCount;
  }

  getBarHeight(month: MonthlyAcquisitionStats): number {
    const total = this.getTotal(month);
    // Add 10% buffer to max so bars don't hit the absolute top
    const max = this.maxCount() * 1.1;
    return (total / max) * 100;
  }

  getSegmentHeight(value: number, month: MonthlyAcquisitionStats): number {
    const total = this.getTotal(month);
    if (total === 0) return 0;
    return (value / total) * 100;
  }
}
