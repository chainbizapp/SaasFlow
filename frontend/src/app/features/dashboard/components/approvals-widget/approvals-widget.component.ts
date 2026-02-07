import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { RequestsService } from '../../../../core/services/requests.service';
import { LeaveRequest } from '../../../../core/models/leave-request.model';

@Component({
  selector: 'app-approvals-widget',
  standalone: true,
  imports: [CommonModule, TranslateModule, DatePipe],
  template: `
    <div class="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm h-full" *ngIf="pendingRequests.length > 0">
      <h3 class="text-lg font-bold text-gray-800 mb-6 flex items-center">
        <span>{{ 'DASHBOARD.PENDING_APPROVALS' | translate }}</span>
        <span class="ml-2 bg-yellow-100 text-yellow-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
            {{ pendingRequests.length }}
        </span>
      </h3>

      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{{ 'COMMON.EMPLOYEE' | translate }}</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{{ 'DASHBOARD.LEAVE_TYPE' | translate }}</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{{ 'DASHBOARD.DATES' | translate }}</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{{ 'COMMON.REASON' | translate }}</th>
              <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">{{ 'COMMON.ACTIONS' | translate }}</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr *ngFor="let req of pendingRequests" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">{{ req.userName }}</div>
                <div class="text-xs text-gray-500">{{ 'DASHBOARD.REQUESTED' | translate }}: {{ req.createdAt | date:'shortDate' }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                  {{ 'LEAVE.TYPES.' + req.type.toUpperCase() | translate }}
                </span>
                <div *ngIf="req.isHalfDay" class="text-xs text-gray-500 mt-1">
                   {{ 'DASHBOARD.HALF_DAY' | translate }} ({{ req.halfDaySession }})
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div class="flex items-center">
                    <span>{{ req.startDate | date:'mediumDate' }}</span>
                    <span *ngIf="req.startDate !== req.endDate" class="mx-1">-</span>
                    <span *ngIf="req.startDate !== req.endDate">{{ req.endDate | date:'mediumDate' }}</span>
                </div>
              </td>
              <td class="px-6 py-4 text-sm text-gray-500 max-w-xs truncate" title="{{ req.reason }}">
                {{ req.reason || '-' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div class="flex justify-end space-x-2">
                    <button (click)="reject(req.id)" [disabled]="actionLoading === req.id"
                        class="text-red-600 hover:text-red-900 disabled:opacity-50 transition-colors">
                        {{ 'COMMON.REJECT' | translate }}
                    </button>
                    <span class="text-gray-300">|</span>
                    <button (click)="approve(req.id)" [disabled]="actionLoading === req.id"
                        class="text-blue-600 hover:text-blue-900 disabled:opacity-50 font-medium transition-colors">
                        {{ 'COMMON.APPROVE' | translate }}
                    </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class ApprovalsWidgetComponent implements OnInit {
  private requestsService = inject(RequestsService);

  pendingRequests: LeaveRequest[] = [];
  actionLoading: string | null = null;
  error: string | null = null;

  ngOnInit() {
    this.loadApprovals();
  }

  loadApprovals() {
    this.requestsService.getApprovalQueue().subscribe({
      next: (requests) => {
        this.pendingRequests = requests;
      },
      error: (err) => console.error('Failed to load approvals', err)
    });
  }

  approve(id: string) {
    if (!confirm('Are you sure you want to approve this request?')) return;

    this.actionLoading = id;
    this.requestsService.approveRequest(id).subscribe({
      next: () => {
        this.pendingRequests = this.pendingRequests.filter(r => r.id !== id);
        this.actionLoading = null;
      },
      error: (err) => {
        alert('Failed to approve request: ' + (err.error?.message || err.message));
        this.actionLoading = null;
      }
    });
  }

  reject(id: string) {
    if (!confirm('Are you sure you want to reject this request?')) return;

    this.actionLoading = id;
    this.requestsService.rejectRequest(id).subscribe({
      next: () => {
        this.pendingRequests = this.pendingRequests.filter(r => r.id !== id);
        this.actionLoading = null;
      },
      error: (err) => {
        alert('Failed to reject request: ' + (err.error?.message || err.message));
        this.actionLoading = null;
      }
    });
  }
}
