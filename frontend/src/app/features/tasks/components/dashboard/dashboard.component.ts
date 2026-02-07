import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TaskService, ActivityLog } from '../../services/task.service';
import { TranslationService } from '../../../../core/services/translation.service';

@Component({
  selector: 'app-task-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslateModule],
  template: `
    <div class="p-8 max-w-7xl mx-auto bg-gray-50 min-h-screen">
      <div class="flex justify-between items-end mb-8">
        <div>
          <h1 class="text-3xl font-extrabold text-gray-900 tracking-tight">{{ 'TASKS.ADMIN_DASHBOARD.TITLE' | translate }}</h1>
          <p class="text-gray-500 mt-1">{{ 'TASKS.ADMIN_DASHBOARD.SUBTITLE' | translate }}</p>
        </div>
        <div class="text-right flex flex-col items-end gap-2">
            <div class="flex gap-2">
                <a routerLink="/app/tasks" 
                   class="flex items-center gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg shadow-sm text-sm font-bold transition-all decoration-0">
                    <i class="bi bi-kanban"></i>
                    {{ 'TASKS.ADMIN_DASHBOARD.GO_TO_BOARD' | translate }}
                </a>
                <button (click)="generateReport()" 
                        [disabled]="isGeneratingReport"
                        class="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg shadow-sm text-sm font-bold transition-all disabled:opacity-50">
                    <i class="bi" [ngClass]="isGeneratingReport ? 'bi-hourglass-split animate-spin' : 'bi-stars'"></i>
                    {{ isGeneratingReport ? ('TASKS.ADMIN_DASHBOARD.ANALYZING' | translate) : ('TASKS.ADMIN_DASHBOARD.GENERATE_AI_REPORT' | translate) }}
                </button>
            </div>
            <div>
                <span class="text-xs font-bold uppercase text-gray-400 block mb-1">{{ 'TASKS.ADMIN_DASHBOARD.LAST_UPDATED' | translate }}</span>
                <span class="text-sm font-medium text-gray-600">{{ today | date:'medium':undefined:currentLocale }}</span>
            </div>
        </div>
      </div>
      
      <!-- Summary Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col">
          <div class="flex items-center gap-3 mb-4">
            <div class="p-2 bg-blue-50 text-blue-600 rounded-lg"><i class="bi bi-graph-up"></i></div>
            <span class="text-sm font-bold text-gray-400 uppercase tracking-wider">{{ 'TASKS.ADMIN_DASHBOARD.COMPLETION_RATE' | translate }}</span>
          </div>
          <div class="text-4xl font-black text-gray-900">{{ metrics?.completionRate | number:'1.0-1' }}%</div>
          <div class="mt-4 w-full bg-gray-100 rounded-full h-1.5">
            <div class="bg-blue-600 h-1.5 rounded-full transition-all duration-1000" [style.width]="(metrics?.completionRate || 0) + '%'"></div>
          </div>
        </div>
        
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div class="flex items-center gap-3 mb-4">
            <div class="p-2 bg-green-50 text-green-600 rounded-lg"><i class="bi bi-check2-circle"></i></div>
            <span class="text-sm font-bold text-gray-400 uppercase tracking-wider">{{ 'TASKS.ADMIN_DASHBOARD.DONE' | translate }}</span>
          </div>
          <div class="text-4xl font-black text-gray-900">{{ metrics?.completedTasks }}</div>
          <div class="text-xs text-gray-500 mt-2 font-medium">{{ 'TASKS.ADMIN_DASHBOARD.TASKS_CLOSED' | translate }}</div>
        </div>

        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div class="flex items-center gap-3 mb-4">
            <div class="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><i class="bi bi-clock-history"></i></div>
            <span class="text-sm font-bold text-gray-400 uppercase tracking-wider">{{ 'TASKS.ADMIN_DASHBOARD.ACTIVE' | translate }}</span>
          </div>
          <div class="text-4xl font-black text-gray-900">{{ metrics?.inProgressTasks }}</div>
          <div class="text-xs text-gray-500 mt-2 font-medium">{{ 'TASKS.ADMIN_DASHBOARD.IN_PROGRESS_REVIEW' | translate }}</div>
        </div>

        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div class="flex items-center gap-3 mb-4">
            <div class="p-2 bg-red-50 text-red-600 rounded-lg"><i class="bi bi-exclamation-triangle"></i></div>
            <span class="text-sm font-bold text-gray-400 uppercase tracking-wider">{{ 'TASKS.ADMIN_DASHBOARD.BLOCKED' | translate }}</span>
          </div>
          <div class="text-4xl font-black text-gray-900">{{ metrics?.blockedTasks }}</div>
          <div class="text-xs text-gray-500 mt-2 font-medium text-red-500" *ngIf="metrics?.blockedTasks > 0">{{ 'TASKS.ADMIN_DASHBOARD.REQUIRES_ATTENTION' | translate }}</div>
          <div class="text-xs text-gray-400 mt-2 font-medium" *ngIf="metrics?.blockedTasks === 0">{{ 'TASKS.ADMIN_DASHBOARD.CLEAR_PIPELINE' | translate }}</div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Team Throughput Bar Chart -->
        <div class="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
          <div class="p-6 border-b border-gray-50 flex justify-between items-center">
            <div>
              <h2 class="text-lg font-bold text-gray-900">{{ 'TASKS.ADMIN_DASHBOARD.WEEKLY_THROUGHPUT' | translate }}</h2>
              <p class="text-xs text-gray-400 font-medium uppercase mt-1">{{ 'TASKS.ADMIN_DASHBOARD.TASKS_COMPLETED_7DAYS' | translate }}</p>
            </div>
            <span class="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-black rounded-full border border-blue-100 uppercase">{{ 'TASKS.ADMIN_DASHBOARD.PER_MEMBER' | translate }}</span>
          </div>
          
          <div class="p-8 flex-grow flex flex-col gap-8">
            <div *ngFor="let member of metrics?.memberPerformance" class="group">
              <div class="flex justify-between items-center mb-2">
                <div class="flex items-center gap-3">
                  <div class="w-7 h-7 rounded bg-gray-900 text-white flex items-center justify-center font-bold text-[10px]">
                    {{ member.memberName.charAt(0) }}
                  </div>
                  <span class="text-sm font-bold text-gray-700">{{ member.memberName }}</span>
                </div>
                <div class="flex items-center gap-4">
                  <span class="text-xs font-black text-blue-600">{{ member.completedCount }} {{ 'TASKS.ADMIN_DASHBOARD.DONE' | translate }}</span>
                  <span *ngIf="member.blockedCount > 0" class="px-2 py-0.5 bg-red-100 text-red-600 text-[9px] font-black rounded uppercase">{{ 'TASKS.ADMIN_DASHBOARD.BLOCKED' | translate }}</span>
                </div>
              </div>
              <div class="flex w-full bg-gray-50 rounded-full h-4 overflow-hidden border border-gray-100 group-hover:border-blue-200 transition-colors">
                <!-- Stacked Bar segments -->
                <div class="bg-blue-500 h-full transition-all duration-1000 ease-out shadow-[inset_0_1px_1px_rgba(0,0,0,0.1)] flex items-center justify-center" 
                     [style.width]="getMemberSizePercent(member.smallCount || 0)"
                     *ngIf="(member.smallCount || 0) > 0" [title]="'TASKS.ADMIN_DASHBOARD.SMALL_TASKS' | translate">
                  <span class="text-[8px] text-white font-black" *ngIf="(member.smallCount || 0) > 0">{{ member.smallCount }}</span>
                </div>
                <div class="bg-indigo-500 h-full transition-all duration-1000 ease-out shadow-[inset_0_1px_1px_rgba(0,0,0,0.1)] flex items-center justify-center" 
                     [style.width]="getMemberSizePercent(member.mediumCount || 0)"
                     *ngIf="(member.mediumCount || 0) > 0" [title]="'TASKS.ADMIN_DASHBOARD.MEDIUM_TASKS' | translate">
                  <span class="text-[8px] text-white font-black" *ngIf="(member.mediumCount || 0) > 0">{{ member.mediumCount }}</span>
                </div>
                <div class="bg-purple-500 h-full transition-all duration-1000 ease-out shadow-[inset_0_1px_1px_rgba(0,0,0,0.1)] flex items-center justify-center" 
                     [style.width]="getMemberSizePercent(member.largeCount || 0)"
                     *ngIf="(member.largeCount || 0) > 0" [title]="'TASKS.ADMIN_DASHBOARD.LARGE_TASKS' | translate">
                  <span class="text-[8px] text-white font-black" *ngIf="(member.largeCount || 0) > 0">{{ member.largeCount }}</span>
                </div>
              </div>
            </div>

            <div *ngIf="!metrics?.memberPerformance?.length" class="flex-grow flex flex-col items-center justify-center text-gray-400 italic py-12">
              <i class="bi bi-person-dash text-4xl mb-2 opacity-20"></i>
              <span>{{ 'TASKS.ADMIN_DASHBOARD.NO_ACTIVITY' | translate }}</span>
            </div>
          </div>
        </div>

        <div class="flex flex-col gap-8">
          <!-- Size Mix -->
          <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 class="text-lg font-bold text-gray-900 mb-6">{{ 'TASKS.ADMIN_DASHBOARD.VELOCITY_MIX' | translate }}</h2>
            <div class="space-y-6">
              <div>
                <div class="flex justify-between text-xs font-bold mb-2 uppercase tracking-tighter">
                  <span class="text-gray-400">{{ 'TASKS.ADMIN_DASHBOARD.SMALL_TASKS' | translate }}</span>
                  <span class="text-blue-600">{{ metrics?.smallTasksCompleted }}</span>
                </div>
                <div class="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                  <div class="bg-blue-500 h-full transition-all duration-700" [style.width]="getPercent(metrics?.smallTasksCompleted)"></div>
                </div>
              </div>
              <div>
                <div class="flex justify-between text-xs font-bold mb-2 uppercase tracking-tighter">
                  <span class="text-gray-400">{{ 'TASKS.ADMIN_DASHBOARD.MEDIUM_TASKS' | translate }}</span>
                  <span class="text-indigo-600">{{ metrics?.mediumTasksCompleted }}</span>
                </div>
                <div class="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                  <div class="bg-indigo-500 h-full transition-all duration-700" [style.width]="getPercent(metrics?.mediumTasksCompleted)"></div>
                </div>
              </div>
              <div>
                <div class="flex justify-between text-xs font-bold mb-2 uppercase tracking-tighter">
                  <span class="text-gray-400">{{ 'TASKS.ADMIN_DASHBOARD.LARGE_TASKS' | translate }}</span>
                  <span class="text-purple-600">{{ metrics?.largeTasksCompleted }}</span>
                </div>
                <div class="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                  <div class="bg-purple-500 h-full transition-all duration-700" [style.width]="getPercent(metrics?.largeTasksCompleted)"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Weekly Throughput -->
          <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 class="text-lg font-bold text-gray-900 mb-6">{{ 'TASKS.ADMIN_DASHBOARD.RECENT_THROUGHPUT' | translate }}</h2>
            <div class="flex items-end justify-between h-32 gap-2 border-b border-gray-50 pb-2">
              <div *ngFor="let day of metrics?.recentCompletedTasks" class="flex-1 flex flex-col items-center group relative h-full justify-end">
                <div *ngIf="day.count > 0" class="text-[10px] font-black text-blue-600 mb-1">
                  {{ day.count }}
                </div>
                <div class="w-full bg-blue-500 rounded-t-md transition-all duration-500 border-x border-white shadow-sm" 
                     [style.height]="( (day.count / (getMaxCount() || 1)) * 100 ) + '%'"></div>
                <div class="absolute -top-6 bg-gray-900 text-white text-[10px] py-0.5 px-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                   {{ day.date | date:'mediumDate':undefined:currentLocale }}: {{ day.count }} {{ 'TASKS.ADMIN_DASHBOARD.TASKS' | translate }}
                </div>
              </div>
            </div>
            <div class="flex justify-between mt-2">
              <div *ngFor="let day of metrics?.recentCompletedTasks" class="flex-1 text-center text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                {{ day.date | date:'EEE':undefined:currentLocale }}
              </div>
            </div>
          </div>

          <!-- Activity Log -->
          <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex-grow">
            <h2 class="text-lg font-bold text-gray-900 mb-6">{{ 'TASKS.ADMIN_DASHBOARD.RECENT_ACTIVITY' | translate }}</h2>
            <div class="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                <div *ngFor="let log of activityLogs" class="flex gap-3 items-start group">
                    <div class="mt-1 flex-shrink-0">
                        <div class="w-8 h-8 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-500 group-hover:bg-white group-hover:border-gray-200 transition-colors">
                             <i class="bi" [ngClass]="getActionIcon(log.action)"></i>
                        </div>
                    </div>
                    <div>
                        <p class="text-sm font-medium text-gray-900 leading-snug">
                            <span class="font-bold">{{ log.actorName }}</span> 
                            <span class="text-gray-500 font-normal mx-1"> {{ log.action }} </span>
                            <span class="font-bold text-indigo-600 block sm:inline">{{ log.taskObjective }}</span>
                        </p>
                        <p class="text-xs text-gray-500 mt-1 pl-1 border-l-2 border-gray-100">{{ log.details }}</p>
                        <p class="text-[10px] text-gray-400 mt-1 font-mono">{{ log.timestamp | date:'MMM d, HH:mm' }}</p>
                    </div>
                </div>
                 <div *ngIf="activityLogs.length === 0" class="text-center text-gray-400 py-8 text-sm">
                    {{ 'TASKS.ADMIN_DASHBOARD.NO_ACTIVITY' | translate }}
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class TaskDashboardComponent implements OnInit {
  private translationService = inject(TranslationService);

  metrics: any = null;
  activityLogs: ActivityLog[] = [];
  today = new Date();
  isGeneratingReport = false;

  constructor(private taskService: TaskService) { }

  get currentLocale(): string {
    return this.translationService.currentLang() === 'th' ? 'th' : 'en';
  }

  generateReport() {
    this.isGeneratingReport = true;
    this.taskService.generateAiSummaryReport().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Weekly_AI_Summary_${new Date().toISOString().split('T')[0]}.pdf`;
        link.click();
        window.URL.revokeObjectURL(url);
        this.isGeneratingReport = false;
      },
      error: (err) => {
        console.error('Report generation failed', err);
        alert('Failed to generate report. Please try again later.');
        this.isGeneratingReport = false;
      }
    });
  }

  ngOnInit() {
    this.taskService.getBoards().subscribe(boards => {
      if (boards && boards.length > 0) {
        this.loadMetrics(boards[0].id);
      }
    });
    this.loadActivity();
  }

  loadActivity() {
    this.taskService.getRecentActivity().subscribe(logs => {
      this.activityLogs = logs;
    });
  }

  getActionIcon(action: string): string {
    const a = action.toLowerCase();
    if (a.includes('created')) return 'bi-plus-lg text-green-600';
    if (a.includes('moved')) return 'bi-arrow-right text-blue-600';
    if (a.includes('blocked')) return 'bi-exclamation-triangle-fill text-red-500';
    if (a.includes('updated')) return 'bi-pencil text-amber-500';
    if (a.includes('deleted')) return 'bi-trash text-red-600';
    return 'bi-activity text-gray-400';
  }

  loadMetrics(boardId: number) {
    this.taskService.getMetrics(boardId).subscribe(data => {
      this.metrics = data;
    });
  }

  getPercent(val: number): string {
    if (!this.metrics?.completedTasks || this.metrics.completedTasks === 0) return '0%';
    return ((val / this.metrics.completedTasks) * 100) + '%';
  }

  getMemberSizePercent(val: number): string {
    if (!this.metrics?.memberPerformance || this.metrics.memberPerformance.length === 0) return '0%';
    const max = Math.max(...this.metrics.memberPerformance.map((m: any) => m.completedCount), 0);
    if (max === 0) return '0%';
    return ((val / max) * 100) + '%';
  }

  getMaxCount(): number {
    if (!this.metrics?.recentCompletedTasks) return 0;
    return Math.max(...this.metrics.recentCompletedTasks.map((d: any) => d.count), 0);
  }
}
