import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HRRequestService, OvertimeRequest, CreateOvertimeRequest } from '../../../../core/services/hr-request.service';

@Component({
    selector: 'app-ot-request',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="ot-request-container">
      <header class="page-header">
        <div>
          <h1>Overtime Requests</h1>
          <p>Submit and track your overtime work requests</p>
        </div>
        <button class="btn-primary" (click)="showForm = true">+ New Request</button>
      </header>

      <!-- New OT Request Form -->
      @if (showForm) {
        <div class="form-card">
          <h2>Submit Overtime Request</h2>
          <form (ngSubmit)="submitRequest()">
            <div class="form-row">
              <div class="form-group">
                <label for="date">Date *</label>
                <input type="date" id="date" [(ngModel)]="form.overtimeDate" name="date" required>
              </div>
              <div class="form-group">
                <label for="hours">Expected Hours *</label>
                <input type="number" id="hours" [(ngModel)]="form.expectedHours" name="hours" 
                       min="0.5" max="12" step="0.5" required>
              </div>
            </div>
            <div class="form-group">
              <label for="reason">Reason *</label>
              <textarea id="reason" [(ngModel)]="form.reason" name="reason" rows="3" 
                        placeholder="Explain why overtime is needed..." required></textarea>
            </div>
            <div class="form-actions">
              <button type="button" class="btn-secondary" (click)="cancelForm()">Cancel</button>
              <button type="submit" class="btn-primary" 
                      [disabled]="!form.overtimeDate || !form.expectedHours || !form.reason || submitting()">
                {{ submitting() ? 'Submitting...' : 'Submit Request' }}
              </button>
            </div>
          </form>
        </div>
      }

      <!-- Quick Stats -->
      <div class="stats-row">
        <div class="stat-item">
          <span class="stat-value">{{ pendingCount() }}</span>
          <span class="stat-label">Pending</span>
        </div>
        <div class="stat-item approved">
          <span class="stat-value">{{ approvedCount() }}</span>
          <span class="stat-label">Approved</span>
        </div>
        <div class="stat-item rejected">
          <span class="stat-value">{{ rejectedCount() }}</span>
          <span class="stat-label">Rejected</span>
        </div>
      </div>

      <!-- Filter tabs -->
      <div class="filter-tabs">
        <button [class.active]="statusFilter === ''" (click)="filterByStatus('')">All</button>
        <button [class.active]="statusFilter === 'Pending'" (click)="filterByStatus('Pending')">Pending</button>
        <button [class.active]="statusFilter === 'Approved'" (click)="filterByStatus('Approved')">Approved</button>
        <button [class.active]="statusFilter === 'Rejected'" (click)="filterByStatus('Rejected')">Rejected</button>
      </div>

      <!-- Requests List -->
      @if (loading()) {
        <div class="loading">Loading your overtime requests...</div>
      } @else if (!filteredRequests().length) {
        <div class="empty-state">
          <p>No overtime requests found.</p>
          <button class="btn-primary" (click)="showForm = true">Submit Your First Request</button>
        </div>
      } @else {
        <div class="requests-list">
          @for (request of filteredRequests(); track request.id) {
            <div class="request-card" [class]="request.status.toLowerCase()">
              <div class="request-header">
                <div class="date-info">
                  <span class="date">{{ formatDate(request.overtimeDate) }}</span>
                  <span class="hours">{{ request.expectedHours }}h expected</span>
                </div>
                <span class="status-badge" [class]="request.status.toLowerCase()">
                  {{ request.status }}
                </span>
              </div>
              <p class="reason">{{ request.reason }}</p>
              <div class="request-footer">
                <span class="submitted">Submitted {{ formatDateTime(request.requestedAt) }}</span>
                @if (request.status === 'Pending') {
                  <button class="btn-cancel" (click)="cancelRequest(request.id)">Cancel</button>
                }
                @if (request.approverComments) {
                  <span class="approver-comment">
                    "{{ request.approverComments }}" - {{ request.approverName }}
                  </span>
                }
              </div>
            </div>
          }
        </div>
      }

      @if (error()) {
        <div class="error-toast">{{ error() }}</div>
      }
    </div>
  `,
    styles: [`
    .ot-request-container {
      padding: 24px;
      max-width: 900px;
      margin: 0 auto;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .page-header h1 {
      margin: 0;
      font-size: 28px;
      color: #1e293b;
    }

    .page-header p {
      margin: 4px 0 0;
      color: #64748b;
    }

    .btn-primary {
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 10px;
      font-weight: 500;
      cursor: pointer;
    }

    .btn-secondary {
      background: #f1f5f9;
      color: #475569;
      border: none;
      padding: 12px 24px;
      border-radius: 10px;
      cursor: pointer;
    }

    .form-card {
      background: white;
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      margin-bottom: 24px;
    }

    .form-card h2 {
      margin: 0 0 20px;
      color: #1e293b;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .form-group {
      margin-bottom: 16px;
    }

    .form-group label {
      display: block;
      font-size: 13px;
      color: #64748b;
      margin-bottom: 6px;
    }

    .form-group input,
    .form-group textarea {
      width: 100%;
      padding: 12px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-size: 14px;
    }

    .form-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
    }

    .stats-row {
      display: flex;
      gap: 16px;
      margin-bottom: 24px;
    }

    .stat-item {
      flex: 1;
      background: white;
      border-radius: 12px;
      padding: 16px;
      text-align: center;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }

    .stat-item.approved { background: #dcfce7; }
    .stat-item.rejected { background: #fee2e2; }

    .stat-value {
      display: block;
      font-size: 28px;
      font-weight: 700;
      color: #1e293b;
    }

    .stat-label {
      font-size: 12px;
      color: #64748b;
    }

    .filter-tabs {
      display: flex;
      gap: 8px;
      margin-bottom: 20px;
    }

    .filter-tabs button {
      padding: 10px 20px;
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      cursor: pointer;
      color: #64748b;
    }

    .filter-tabs button.active {
      background: #6366f1;
      color: white;
      border-color: #6366f1;
    }

    .requests-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .request-card {
      background: white;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      border-left: 4px solid #94a3b8;
    }

    .request-card.pending { border-left-color: #f59e0b; }
    .request-card.approved { border-left-color: #10b981; }
    .request-card.rejected { border-left-color: #ef4444; }

    .request-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 12px;
    }

    .date-info {
      display: flex;
      flex-direction: column;
    }

    .date {
      font-weight: 600;
      font-size: 16px;
      color: #1e293b;
    }

    .hours {
      font-size: 13px;
      color: #6366f1;
      font-weight: 500;
    }

    .status-badge {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
    }

    .status-badge.pending { background: #fef3c7; color: #92400e; }
    .status-badge.approved { background: #dcfce7; color: #166534; }
    .status-badge.rejected { background: #fee2e2; color: #991b1b; }
    .status-badge.cancelled { background: #f1f5f9; color: #64748b; }

    .reason {
      color: #475569;
      margin: 0 0 12px;
      line-height: 1.5;
    }

    .request-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      color: #94a3b8;
    }

    .btn-cancel {
      background: none;
      border: 1px solid #ef4444;
      color: #ef4444;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 12px;
      cursor: pointer;
    }

    .approver-comment {
      font-style: italic;
      color: #64748b;
    }

    .loading, .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #64748b;
    }

    .error-toast {
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: #dc2626;
      color: white;
      padding: 16px 24px;
      border-radius: 8px;
    }
  `]
})
export class OTRequestComponent implements OnInit {
    private readonly requestService = inject(HRRequestService);

    requests = signal<OvertimeRequest[]>([]);
    loading = signal(true);
    submitting = signal(false);
    error = signal('');
    showForm = false;
    statusFilter = '';

    form: CreateOvertimeRequest = {
        overtimeDate: '',
        expectedHours: 2,
        reason: ''
    };

    ngOnInit(): void {
        this.loadRequests();
    }

    loadRequests(): void {
        this.loading.set(true);
        this.requestService.getOvertimeRequests().subscribe({
            next: (result) => {
                this.requests.set(result.items);
                this.loading.set(false);
            },
            error: () => this.loading.set(false)
        });
    }

    filteredRequests(): OvertimeRequest[] {
        if (!this.statusFilter) return this.requests();
        return this.requests().filter(r => r.status === this.statusFilter);
    }

    pendingCount(): number {
        return this.requests().filter(r => r.status === 'Pending').length;
    }

    approvedCount(): number {
        return this.requests().filter(r => r.status === 'Approved').length;
    }

    rejectedCount(): number {
        return this.requests().filter(r => r.status === 'Rejected').length;
    }

    filterByStatus(status: string): void {
        this.statusFilter = status;
    }

    submitRequest(): void {
        if (!this.form.overtimeDate || !this.form.expectedHours || !this.form.reason) return;

        this.submitting.set(true);
        this.requestService.submitOvertimeRequest(this.form).subscribe({
            next: () => {
                this.showForm = false;
                this.resetForm();
                this.loadRequests();
                this.submitting.set(false);
            },
            error: (err) => {
                this.error.set(err.error?.message || 'Failed to submit request');
                this.submitting.set(false);
                setTimeout(() => this.error.set(''), 3000);
            }
        });
    }

    cancelRequest(id: number): void {
        if (!confirm('Are you sure you want to cancel this request?')) return;

        this.requestService.cancelOvertimeRequest(id).subscribe({
            next: () => this.loadRequests(),
            error: (err) => {
                this.error.set(err.error?.message || 'Failed to cancel request');
                setTimeout(() => this.error.set(''), 3000);
            }
        });
    }

    cancelForm(): void {
        this.showForm = false;
        this.resetForm();
    }

    resetForm(): void {
        this.form = { overtimeDate: '', expectedHours: 2, reason: '' };
    }

    formatDate(dateStr: string): string {
        return new Date(dateStr).toLocaleDateString('en-US', {
            weekday: 'short', month: 'short', day: 'numeric'
        });
    }

    formatDateTime(dateStr: string): string {
        return new Date(dateStr).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
        });
    }
}
