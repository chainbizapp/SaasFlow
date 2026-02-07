import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { LeaveType } from '../../../../core/models';

@Component({
  selector: 'app-balance-card',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `
    <div [class]="'p-6 rounded-2xl border relative overflow-hidden transition-all duration-300 hover:shadow-lg ' + themeClasses">
      <div class="flex justify-between items-start mb-4">
        <div>
          <p class="text-sm font-medium opacity-80">{{ 'LEAVE.TYPES.' + type.toUpperCase() | translate }}</p>
          <h3 class="text-4xl font-bold mt-1">{{ remainingDays }}</h3>
          <p class="text-sm mt-1 opacity-70">{{ 'LEAVE.DAYS_AVAILABLE' | translate }}</p>
        </div>
        <div class="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center">
            <!-- Icon placeholder -->
            <span class="text-xl">📅</span>
        </div>
      </div>

      <!-- Progress Bar -->
      <div class="w-full bg-white/20 h-2 rounded-full mb-4 overflow-hidden">
        <div class="bg-white h-full rounded-full" [style.width.%]="(remainingDays / totalDays) * 100"></div>
      </div>
      
      <p class="text-xs opacity-70">{{ usedDays }} {{ 'LEAVE.DAYS_USED_OF' | translate }} {{ totalDays }}</p>

      <!-- Decorative CSS Chart Approximation (FR-004) -->
      <div class="absolute bottom-0 right-0 w-32 h-16 opacity-30 pointer-events-none">
         <svg viewBox="0 0 100 50" class="w-full h-full fill-current">
            <path d="M0,50 Q25,20 50,35 T100,10 V50 H0 Z" />
         </svg>
      </div>
    </div>
  `
})
export class BalanceCardComponent {
  @Input({ required: true }) type!: LeaveType;
  @Input({ required: true }) remainingDays!: number;
  @Input({ required: true }) totalDays!: number;
  @Input({ required: true }) usedDays!: number;

  get themeClasses(): string {
    switch (this.type) {
      case 'Sick':
        return 'bg-blue-600 text-white border-blue-500';
      case 'Vacation':
        return 'bg-emerald-500 text-white border-emerald-400';
      case 'Personal':
        return 'bg-purple-600 text-white border-purple-500';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }
}
