import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HRRequestService, OvertimeRequest, WFHRequest } from '../../../../core/services/hr-request.service';

interface PendingRequest {
    id: number;
    type: 'overtime' | 'wfh';
    employeeName: string;
    employeeCode?: string;
    date: string;
    reason: string;
    hours?: number;
    requestedAt: string;
}

@Component({
    selector: 'app-request-approval',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="approval-container">
      <header class="page-header">
        <div>
          <h1>Request Approvals</h1>
          <p>Review and approve pending requests from your team</p>
        </div>
      </header>

      <!-- Summary Cards -->
      <div class="summary-grid">
        <div class="summary-card" [class.active]="activeTab === 'all'" (click)="activeTab = 'all'">
          <span class="count">{{ allPending().length }}</span>
          <span class="label">All Pending</span>
        </div>
        <div class="summary-card overtime" [class.active]="activeTab === 'overtime'" (click)="activeTab = 'overtime'">
          <span class="count">{{ otPending().length }}</span>
          <span class="label">Overtime</span>
        </div>
        <div class="summary-card wfh" [class.active]="activeTab === 'wfh'" (click)="activeTab = 'wfh'">
          <span class="count">{{ wfhPending().length }}</span>
          <span class="label">WFH</span>
        </div>
      </div>

      @if (loading()) {
        <div class="loading">Loading pending requests...</div>
      } @else if (!displayedRequests().length) {
        <div class="empty-state">
          <p>🎉 No pending requests to review!</p>
          <span>All caught up</span>
        </div>
      } @else {
        <div class="requests-list">
          @for (request of displayedRequests(); track request.id + request.type) {
            <div class="request-card">
              <div class="request-header">
                <div class="employee-info">
                  <div class="avatar" [style.background-color]="getAvatarColor(request.employeeName)">
                    {{ getInitials(request.employeeName) }}
                  </div>
                  <div class="emp-details">
                    <span class="name">{{ request.employeeName }}</span>
                    <span class="code">{{ request.employeeCode }}</span>
                  </div>
                </div>
                <span class="request-type" [class]="request.type">
                  {{ request.type === 'overtime' ? '⏰ Overtime' : '🏠 WFH' }}
                </span>
              </div>

              <div class="request-body">
                <div class="date-row">
                  <span class="date">📅 {{ formatDate(request.date) }}</span>
                  @if (request.hours) {
                    <span class="hours">{{ request.hours }}h</span>
                  }
                </div>
                <p class="reason">{{ request.reason }}</p>
                <span class="submitted">Submitted {{ formatDateTime(request.requestedAt) }}</span>
              </div>

              <div class="request-actions">
                <button class="btn-reject" (click)="openRejectDialog(request)">
                  ✕ Reject
                </button>
                <button class="btn-approve" (click)="openApproveDialog(request)">
                  ✓ Approve
                </button>
              </div>
            </div>
          }
        </div>
      }

      <!-- Approval/Rejection Dialog -->
      @if (dialogOpen) {
        <div class="modal-overlay" (click)="closeDialog()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <h2>{{ dialogAction === 'approve' ? 'Approve' : 'Reject' }} Request</h2>
            <p class="dialog-info">
              {{ selectedRequest?.employeeName }}'s 
              {{ selectedRequest?.type === 'overtime' ? 'overtime' : 'WFH' }} request 
              for {{ formatDate(selectedRequest?.date || '') }}
            </p>
            
            <div class="form-group">
              <label for="comments">Comments {{ dialogAction === 'reject' ? '*' : '(optional)' }}</label>
              <textarea id="comments" [(ngModel)]="comments" rows="3"
                        placeholder="{{ dialogAction === 'approve' ? 'Add any notes...' : 'Please provide a reason for rejection...' }}"></textarea>
            </div>

            <div class="form-actions">
              <button class="btn-secondary" (click)="closeDialog()">Cancel</button>
              @if (dialogAction === 'approve') {
                <button class="btn-approve-large" (click)="confirmApprove()" [disabled]="processing()">
                  {{ processing() ? 'Processing...' : '✓ Confirm Approval' }}
                </button>
              } @else {
                <button class="btn-reject-large" (click)="confirmReject()" 
                        [disabled]="!comments || processing()">
                  {{ processing() ? 'Processing...' : '✕ Confirm Rejection' }}
                </button>
              }
            </div>
          </div>
        </div>
      }

      @if (error()) {
        <div class="error-toast">{{ error() }}</div>
      }
      
      @if (success()) {
        <div class="success-toast">{{ success() }}</div>
      }
    </div>
  `,
    styles: [`
    .approval-container {
      padding: 24px;
      max-width: 900px;
      margin: 0 auto;
    }

    .page-header h1 {
      margin: 0;
      font-size: 28px;
      color: #1e293b;
    }

    .page-header p {
      margin: 4px 0 24px;
      color: #64748b;
    }

    .summary-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      margin-bottom: 24px;
    }

    .summary-card {
      background: white;
      border-radius: 12px;
      padding: 20px;
      text-align: center;
      cursor: pointer;
      transition: all 0.2s;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }

    .summary-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    }

    .summary-card.active {
      border: 2px solid #6366f1;
    }

    .summary-card.overtime { background: #fef3c7; }
    .summary-card.wfh { background: #e0f2fe; }

    .summary-card .count {
      display: block;
      font-size: 36px;
      font-weight: 700;
      color: #1e293b;
    }

    .summary-card .label {
      font-size: 13px;
      color: #64748b;
    }

    .requests-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .request-card {
      background: white;
      border-radius: 16px;
      padding: 20px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    }

    .request-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .employee-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .avatar {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
      font-size: 15px;
    }

    .emp-details {
      display: flex;
      flex-direction: column;
    }

    .name {
      font-weight: 600;
      color: #1e293b;
    }

    .code {
      font-size: 12px;
      color: #64748b;
      font-family: monospace;
    }

    .request-type {
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 500;
    }

    .request-type.overtime { background: #fef3c7; color: #92400e; }
    .request-type.wfh { background: #e0f2fe; color: #0369a1; }

    .request-body {
      padding: 16px 0;
      border-top: 1px solid #f1f5f9;
      border-bottom: 1px solid #f1f5f9;
    }

    .date-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 8px;
    }

    .date {
      font-weight: 600;
      color: #1e293b;
    }

    .hours {
      background: #6366f1;
      color: white;
      padding: 2px 10px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: 600;
    }

    .reason {
      color: #475569;
      margin: 8px 0;
      line-height: 1.5;
    }

    .submitted {
      font-size: 12px;
      color: #94a3b8;
    }

    .request-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      margin-top: 16px;
    }

    .btn-approve, .btn-reject {
      padding: 10px 20px;
      border-radius: 8px;
      font-weight: 500;
      cursor: pointer;
      border: none;
      font-size: 14px;
    }

    .btn-approve {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
    }

    .btn-reject {
      background: white;
      border: 1px solid #ef4444;
      color: #ef4444;
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      border-radius: 16px;
      padding: 32px;
      width: 100%;
      max-width: 480px;
    }

    .modal-content h2 {
      margin: 0 0 8px;
      color: #1e293b;
    }

    .dialog-info {
      color: #64748b;
      margin-bottom: 20px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    .form-group label {
      display: block;
      font-size: 13px;
      color: #64748b;
      margin-bottom: 6px;
    }

    .form-group textarea {
      width: 100%;
      padding: 12px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-size: 14px;
      resize: vertical;
    }

    .form-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
    }

    .btn-secondary {
      background: #f1f5f9;
      color: #475569;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      cursor: pointer;
    }

    .btn-approve-large {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
    }

    .btn-reject-large {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
    }

    .btn-approve-large:disabled, .btn-reject-large:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .loading, .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #64748b;
    }

    .empty-state p {
      font-size: 24px;
      margin: 0 0 8px;
    }

    .error-toast, .success-toast {
      position: fixed;
      bottom: 24px;
      right: 24px;
      padding: 16px 24px;
      border-radius: 8px;
      color: white;
    }

    .error-toast { background: #dc2626; }
    .success-toast { background: #10b981; }
  `]
})
export class RequestApprovalComponent implements OnInit {
    private readonly requestService = inject(HRRequestService);

    otRequests = signal<OvertimeRequest[]>([]);
    wfhRequests = signal<WFHRequest[]>([]);
    loading = signal(true);
    processing = signal(false);
    error = signal('');
    success = signal('');
    activeTab: 'all' | 'overtime' | 'wfh' = 'all';

    dialogOpen = false;
    dialogAction: 'approve' | 'reject' = 'approve';
    selectedRequest: PendingRequest | null = null;
    comments = '';

    ngOnInit(): void {
        this.loadPendingRequests();
    }

    loadPendingRequests(): void {
        this.loading.set(true);

        // Load both OT and WFH requests in parallel
        this.requestService.getPendingOvertimeRequests().subscribe({
            next: (requests) => this.otRequests.set(requests),
            error: () => { }
        });

        this.requestService.getPendingWFHRequests().subscribe({
            next: (requests) => {
                this.wfhRequests.set(requests);
                this.loading.set(false);
            },
            error: () => this.loading.set(false)
        });
    }

    allPending(): PendingRequest[] {
        return [...this.otPending(), ...this.wfhPending()]
            .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
    }

    otPending(): PendingRequest[] {
        return this.otRequests().map(r => ({
            id: r.id,
            type: 'overtime' as const,
            employeeName: r.employeeName,
            employeeCode: r.employeeCode,
            date: r.overtimeDate,
            reason: r.reason,
            hours: r.expectedHours,
            requestedAt: r.requestedAt
        }));
    }

    wfhPending(): PendingRequest[] {
        return this.wfhRequests().map(r => ({
            id: r.id,
            type: 'wfh' as const,
            employeeName: r.employeeName,
            employeeCode: r.employeeCode,
            date: r.wfhDate,
            reason: r.reason,
            requestedAt: r.requestedAt
        }));
    }

    displayedRequests(): PendingRequest[] {
        switch (this.activeTab) {
            case 'overtime': return this.otPending();
            case 'wfh': return this.wfhPending();
            default: return this.allPending();
        }
    }

    openApproveDialog(request: PendingRequest): void {
        this.selectedRequest = request;
        this.dialogAction = 'approve';
        this.comments = '';
        this.dialogOpen = true;
    }

    openRejectDialog(request: PendingRequest): void {
        this.selectedRequest = request;
        this.dialogAction = 'reject';
        this.comments = '';
        this.dialogOpen = true;
    }

    closeDialog(): void {
        this.dialogOpen = false;
        this.selectedRequest = null;
        this.comments = '';
    }

    confirmApprove(): void {
        if (!this.selectedRequest) return;

        this.processing.set(true);
        const observable = this.selectedRequest.type === 'overtime'
            ? this.requestService.approveOvertimeRequest(this.selectedRequest.id, this.comments || undefined)
            : this.requestService.approveWFHRequest(this.selectedRequest.id, this.comments || undefined);

        observable.subscribe({
            next: () => {
                this.success.set('Request approved successfully');
                setTimeout(() => this.success.set(''), 3000);
                this.closeDialog();
                this.loadPendingRequests();
                this.processing.set(false);
            },
            error: (err) => {
                this.error.set(err.error?.message || 'Failed to approve request');
                setTimeout(() => this.error.set(''), 3000);
                this.processing.set(false);
            }
        });
    }

    confirmReject(): void {
        if (!this.selectedRequest || !this.comments) return;

        this.processing.set(true);
        const observable = this.selectedRequest.type === 'overtime'
            ? this.requestService.rejectOvertimeRequest(this.selectedRequest.id, this.comments)
            : this.requestService.rejectWFHRequest(this.selectedRequest.id, this.comments);

        observable.subscribe({
            next: () => {
                this.success.set('Request rejected');
                setTimeout(() => this.success.set(''), 3000);
                this.closeDialog();
                this.loadPendingRequests();
                this.processing.set(false);
            },
            error: (err) => {
                this.error.set(err.error?.message || 'Failed to reject request');
                setTimeout(() => this.error.set(''), 3000);
                this.processing.set(false);
            }
        });
    }

    formatDate(dateStr: string): string {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('en-US', {
            weekday: 'short', month: 'short', day: 'numeric'
        });
    }

    formatDateTime(dateStr: string): string {
        return new Date(dateStr).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
        });
    }

    getInitials(name: string): string {
        return name?.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() || '';
    }

    getAvatarColor(name: string): string {
        const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#f97316', '#10b981', '#06b6d4'];
        const index = (name?.charCodeAt(0) || 0) % colors.length;
        return colors[index];
    }
}
