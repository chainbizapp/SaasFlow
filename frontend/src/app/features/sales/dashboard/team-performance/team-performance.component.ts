import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TeamPerformanceResponse, TeamMember } from '../../../../core/models/sales/dashboard.model';
import { DashboardService } from '../../../../core/services/sales/dashboard.service';

@Component({
    selector: 'app-team-performance',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
      <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Team Performance</h3>
      </div>
      
      @if (data && data.members.length > 0) {
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead class="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Team Member</th>
              <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Quotations</th>
              <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Won</th>
              <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Conv. %</th>
              <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Total Value</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
            @for (member of data.members; track member.userId) {
            <tr class="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
              <td class="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{{ member.userName }}</td>
              <td class="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 text-center">{{ member.quotationsCreated }}</td>
              <td class="px-4 py-3 text-sm text-center">
                <span class="text-green-600 dark:text-green-400">{{ member.quotationsAccepted }}</span>
              </td>
              <td class="px-4 py-3 text-sm text-center">
                <span 
                  class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                  [ngClass]="member.conversionRate >= 50 
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'">
                  {{ member.conversionRate }}%
                </span>
              </td>
              <td class="px-4 py-3 text-sm text-gray-900 dark:text-white text-right font-mono">
                {{ formatCurrency(member.totalValue) }}
              </td>
            </tr>
            }
          </tbody>
        </table>
      </div>
      } @else {
      <div class="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
        <p class="text-sm">No team performance data available for this period.</p>
      </div>
      }
    </div>
  `
})
export class TeamPerformanceComponent {
    @Input() data: TeamPerformanceResponse | null = null;

    private dashboardService = inject(DashboardService);

    formatCurrency(amount: number): string {
        return this.dashboardService.formatCurrency(amount);
    }
}
