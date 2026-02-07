import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TaskItem } from '../../services/task.service';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  styles: [`
    :host {
      display: block;
    }
  `],
  template: `
    <div class="bg-white p-3.5 rounded-lg shadow-sm hover:shadow-md cursor-pointer border border-transparent hover:border-blue-300 transition-all group relative overflow-hidden">
      <!-- Size Indicator Stripe -->
      <div class="absolute left-0 top-0 bottom-0 w-1" 
           [class.bg-blue-400]="task.size === 1"
           [class.bg-indigo-400]="task.size === 2"
           [class.bg-purple-400]="task.size === 3">
      </div>

      <div class="pl-2">
        <div *ngIf="task.projectName" class="mb-1.5 flex items-start">
            <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-100 tracking-tight max-w-full">
                <i class="bi bi-folder2-open text-[9px] opacity-75"></i>
                <span class="truncate">{{ task.projectName }}</span>
            </span>
        </div>

        <!-- Title -->
        <div class="text-[13px] font-semibold text-gray-800 mb-2.5 leading-snug group-hover:text-blue-700 transition-colors">
            {{ task.objective }}
        </div>

        <!-- Tags -->
        <div class="flex flex-wrap gap-1.5 mb-3" *ngIf="task.tags?.length">
            <span *ngFor="let tag of task.tags" class="text-[10px] font-medium px-1.5 py-[2px] rounded border border-gray-100 bg-gray-50 text-gray-500">
                {{ tag }}
            </span>
        </div>
        
        <!-- Footer -->
        <div class="flex justify-between items-end border-t border-gray-50 pt-2 mt-auto">
          <div class="flex items-center gap-1.5">
             <div class="w-5 h-5 rounded bg-gray-100 flex items-center justify-center text-[9px] font-bold text-gray-500">
                {{ (task.owner?.taskNickName || task.owner?.fullName || '?').charAt(0) }}
             </div>
             <span class="text-[11px] text-gray-500 truncate max-w-[80px]">
               {{ task.owner?.taskNickName || ('COMMON.UNASSIGNED' | translate) }}
             </span>
          </div>
          
          <div *ngIf="task.targetDate" class="flex items-center gap-1 text-[10px]" [class.text-red-500]="isDelayed()" [class.font-bold]="isDelayed()" [class.text-gray-400]="!isDelayed()">
            <i class="bi bi-clock"></i>
            {{ getRemainingDaysText() }}
          </div>
        </div>
      </div>
    </div>
  `
})
export class TaskCardComponent {
  @Input() task!: TaskItem;

  private translateService = inject(TranslateService);

  getRemainingDaysText(): string {
    if (!this.task.targetDate) return '';
    const target = new Date(this.task.targetDate);
    target.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return this.translateService.instant('TASKS.DUE.TODAY');
    if (diffDays < 0) return `${Math.abs(diffDays)}d ${this.translateService.instant('TASKS.DUE.OVERDUE')}`;
    return `${diffDays}d ${this.translateService.instant('TASKS.DUE.LEFT')}`;
  }

  isDelayed(): boolean {
    if (!this.task.targetDate) return false;
    if (this.task.column?.systemType === 6) return false;
    const target = new Date(this.task.targetDate);
    target.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return target < today;
  }
}
