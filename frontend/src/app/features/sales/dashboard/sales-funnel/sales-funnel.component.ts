import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FunnelResponse } from '../../../../core/models/sales/dashboard.model';
import { DashboardService } from '../../../../core/services/sales/dashboard.service';

@Component({
    selector: 'app-sales-funnel',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
      <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Sales Funnel</h3>
      
      <!-- Funnel Visualization -->
      <div class="space-y-3">
        @for (stage of funnel.stages; track stage.name; let i = $index) {
        <div class="relative">
          <!-- Stage Bar -->
          <div class="flex items-center gap-3">
            <div class="w-24 text-sm text-gray-600 dark:text-gray-400 text-right">{{ stage.name }}</div>
            <div class="flex-1">
              <div class="h-8 bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden relative">
                <div 
                  class="h-full rounded-lg transition-all duration-500"
                  [style.width.%]="stage.percentage"
                  [ngClass]="getStageColor(i)">
                </div>
                <div class="absolute inset-0 flex items-center justify-between px-3">
                  <span class="text-sm font-medium text-gray-900 dark:text-white">{{ stage.count }}</span>
                  <span class="text-xs text-gray-500 dark:text-gray-400">{{ formatCurrency(stage.value) }}</span>
                </div>
              </div>
            </div>
            <div class="w-12 text-sm text-gray-500 dark:text-gray-400 text-right">{{ stage.percentage | number:'1.0-0' }}%</div>
          </div>
        </div>
        }
      </div>
      
      <!-- Summary Stats -->
      <div class="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700 grid grid-cols-3 gap-4">
        <div class="text-center">
          <p class="text-xl font-bold text-gray-900 dark:text-white">{{ funnel.funnelData.totalQuotations }}</p>
          <p class="text-xs text-gray-500 dark:text-gray-400">Total Quotations</p>
        </div>
        <div class="text-center">
          <p class="text-xl font-bold text-green-600 dark:text-green-400">{{ funnel.funnelData.acceptedQuotations }}</p>
          <p class="text-xs text-gray-500 dark:text-gray-400">Accepted</p>
        </div>
        <div class="text-center">
          <p class="text-xl font-bold text-purple-600 dark:text-purple-400">{{ funnel.funnelData.completedProjects }}</p>
          <p class="text-xs text-gray-500 dark:text-gray-400">Completed</p>
        </div>
      </div>
    </div>
  `
})
export class SalesFunnelComponent {
    @Input() funnel!: FunnelResponse;

    private dashboardService = inject(DashboardService);

    formatCurrency(amount: number): string {
        return this.dashboardService.formatCurrency(amount);
    }

    getStageColor(index: number): string {
        const colors = [
            'bg-blue-500',      // All Quotations
            'bg-blue-400',      // Issued
            'bg-green-500',     // Accepted
            'bg-purple-500',    // Active Projects
            'bg-purple-400'     // Completed
        ];
        return colors[index] || 'bg-gray-400';
    }
}
