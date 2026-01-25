import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AttendanceService, AttendanceRecord } from '../../../../core/services/attendance.service';

interface TodayStatus {
  isCheckedIn: boolean;
  isCheckedOut: boolean;
  checkInTime?: string;
  checkOutTime?: string;
  workedHours?: number;
  status?: string;
}

@Component({
  selector: 'app-check-in',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="check-in-container">
      <div class="clock-card">
        <div class="current-time">{{ currentTime() }}</div>
        <div class="current-date">{{ currentDate() }}</div>
      </div>

      <div class="status-card">
        <h2>Today's Attendance</h2>
        
        @if (loading()) {
          <div class="loading">Loading...</div>
        } @else {
          <div class="status-grid">
            <div class="status-item">
              <span class="label">Status</span>
              <span class="value status-badge" [class]="getStatusClass()">
                {{ getStatusText() }}
              </span>
            </div>
            <div class="status-item">
              <span class="label">Check In</span>
              <span class="value">{{ todayStatus()?.checkInTime || '--:--' }}</span>
            </div>
            <div class="status-item">
              <span class="label">Check Out</span>
              <span class="value">{{ todayStatus()?.checkOutTime || '--:--' }}</span>
            </div>
            <div class="status-item">
              <span class="label">Worked Hours</span>
<span class="value">{{ todayStatus()?.workedHours != null ? todayStatus()?.workedHours?.toFixed(2) + 'h' : '--' }}</span>
            </div>
          </div>
        }

        <div class="action-buttons">
          @if (!todayStatus()?.isCheckedIn) {
            <button class="btn-check-in" (click)="checkIn()" [disabled]="processing()">
              <span class="icon">🕐</span>
              {{ processing() ? 'Processing...' : 'Check In' }}
            </button>
          } @else if (!todayStatus()?.isCheckedOut) {
            <button class="btn-check-out" (click)="checkOut()" [disabled]="processing()">
              <span class="icon">🏁</span>
              {{ processing() ? 'Processing...' : 'Check Out' }}
            </button>
          } @else {
            <div class="completed-message">
              <span class="check-icon">✓</span>
              Day Complete!
            </div>
          }
        </div>

        @if (error()) {
          <div class="error-message">{{ error() }}</div>
        }
        
        @if (successMessage()) {
          <div class="success-message">{{ successMessage() }}</div>
        }
      </div>

      <!-- Recent History -->
      <div class="history-card">
        <h3>Recent Attendance</h3>
        @if (recentHistory().length) {
          <table class="history-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>In</th>
                <th>Out</th>
                <th>Hours</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (record of recentHistory(); track record.id) {
                <tr>
                  <td>{{ formatDate(record.date) }}</td>
                  <td>{{ record.checkInTime || '--:--' }}</td>
                  <td>{{ record.checkOutTime || '--:--' }}</td>
                  <td>{{ record.workedHours ? record.workedHours.toFixed(2) : '--' }}</td>
                  <td>
                    <span class="status-pill" [class]="record.status.toLowerCase()">
                      {{ record.status }}
                    </span>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        } @else {
          <p class="no-history">No recent attendance records</p>
        }
      </div>
    </div>
  `,
  styles: [`
    .check-in-container {
      padding: 24px;
      max-width: 600px;
      margin: 0 auto;
    }

    .clock-card {
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      color: white;
      border-radius: 20px;
      padding: 40px;
      text-align: center;
      margin-bottom: 24px;
    }

    .current-time {
      font-size: 64px;
      font-weight: 700;
      letter-spacing: 2px;
      font-variant-numeric: tabular-nums;
    }

    .current-date {
      font-size: 18px;
      opacity: 0.9;
      margin-top: 8px;
    }

    .status-card {
      background: white;
      border-radius: 20px;
      padding: 32px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      margin-bottom: 24px;
    }

    .status-card h2 {
      margin: 0 0 24px;
      font-size: 20px;
      color: #1e293b;
    }

    .status-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
      margin-bottom: 32px;
    }

    .status-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .status-item .label {
      font-size: 12px;
      color: #64748b;
      text-transform: uppercase;
      font-weight: 500;
    }

    .status-item .value {
      font-size: 24px;
      font-weight: 600;
      color: #1e293b;
    }

    .status-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 14px !important;
    }

    .status-badge.not-checked-in {
      background: #fee2e2;
      color: #991b1b;
    }

    .status-badge.working {
      background: #dcfce7;
      color: #166534;
    }

    .status-badge.completed {
      background: #e0e7ff;
      color: #4f46e5;
    }

    .action-buttons {
      text-align: center;
    }

    .btn-check-in, .btn-check-out {
      padding: 20px 48px;
      border-radius: 16px;
      font-size: 20px;
      font-weight: 600;
      border: none;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 12px;
      transition: all 0.3s;
    }

    .btn-check-in {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
    }

    .btn-check-in:hover:not(:disabled) {
      transform: scale(1.05);
      box-shadow: 0 8px 25px rgba(16, 185, 129, 0.4);
    }

    .btn-check-out {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: white;
    }

    .btn-check-out:hover:not(:disabled) {
      transform: scale(1.05);
      box-shadow: 0 8px 25px rgba(245, 158, 11, 0.4);
    }

    .btn-check-in:disabled, .btn-check-out:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .icon {
      font-size: 24px;
    }

    .completed-message {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 20px;
      background: #f0fdf4;
      border-radius: 12px;
      color: #166534;
      font-size: 20px;
      font-weight: 600;
    }

    .check-icon {
      width: 32px;
      height: 32px;
      background: #10b981;
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
    }

    .error-message {
      margin-top: 16px;
      padding: 12px 16px;
      background: #fee2e2;
      color: #dc2626;
      border-radius: 8px;
      text-align: center;
    }

    .success-message {
      margin-top: 16px;
      padding: 12px 16px;
      background: #dcfce7;
      color: #166534;
      border-radius: 8px;
      text-align: center;
    }

    .history-card {
      background: white;
      border-radius: 20px;
      padding: 24px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    }

    .history-card h3 {
      margin: 0 0 16px;
      font-size: 16px;
      color: #64748b;
    }

    .history-table {
      width: 100%;
      border-collapse: collapse;
    }

    .history-table th {
      text-align: left;
      padding: 12px;
      font-size: 12px;
      color: #64748b;
      text-transform: uppercase;
      border-bottom: 1px solid #e2e8f0;
    }

    .history-table td {
      padding: 12px;
      font-size: 14px;
      color: #1e293b;
      border-bottom: 1px solid #f1f5f9;
    }

    .status-pill {
      padding: 4px 10px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
    }

    .status-pill.present { background: #dcfce7; color: #166534; }
    .status-pill.late { background: #fef3c7; color: #92400e; }
    .status-pill.absent { background: #fee2e2; color: #991b1b; }
    .status-pill.wfh { background: #e0f2fe; color: #0369a1; }

    .no-history {
      text-align: center;
      color: #94a3b8;
      padding: 24px;
    }

    .loading {
      text-align: center;
      padding: 24px;
      color: #64748b;
    }
  `]
})
export class CheckInComponent implements OnInit {
  private readonly attendanceService = inject(AttendanceService);

  todayStatus = signal<TodayStatus | null>(null);
  recentHistory = signal<AttendanceRecord[]>([]);
  loading = signal(true);
  processing = signal(false);
  error = signal<string>('');
  successMessage = signal<string>('');

  currentTime = signal('');
  currentDate = signal('');

  ngOnInit(): void {
    this.updateClock();
    setInterval(() => this.updateClock(), 1000);
    this.loadTodayStatus();
    this.loadRecentHistory();
  }

  updateClock(): void {
    const now = new Date();
    this.currentTime.set(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }));
    this.currentDate.set(now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
  }

  loadTodayStatus(): void {
    this.loading.set(true);
    this.attendanceService.getToday().subscribe({
      next: (status) => {
        if (status) {
          this.todayStatus.set({
            isCheckedIn: !!status.checkInTime,
            isCheckedOut: !!status.checkOutTime,
            checkInTime: status.checkInTime,
            checkOutTime: status.checkOutTime,
            workedHours: status.workedHours,
            status: status.status
          });
        } else {
          this.todayStatus.set({
            isCheckedIn: false,
            isCheckedOut: false
          });
        }
        this.loading.set(false);
      },
      error: () => {
        this.todayStatus.set({ isCheckedIn: false, isCheckedOut: false });
        this.loading.set(false);
      }
    });
  }

  loadRecentHistory(): void {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);

    this.attendanceService.getMyHistory(
      startDate.toISOString().split('T')[0],
      endDate.toISOString().split('T')[0]
    ).subscribe({
      next: (history) => this.recentHistory.set(history.slice(0, 5))
    });
  }

  checkIn(): void {
    this.processing.set(true);
    this.error.set('');
    this.successMessage.set('');

    this.attendanceService.checkIn().subscribe({
      next: (record) => {
        this.todayStatus.set({
          isCheckedIn: true,
          isCheckedOut: false,
          checkInTime: record.checkInTime,
          status: record.status
        });
        this.successMessage.set('Checked in successfully!');
        this.processing.set(false);
        setTimeout(() => this.successMessage.set(''), 3000);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to check in');
        this.processing.set(false);
      }
    });
  }

  checkOut(): void {
    this.processing.set(true);
    this.error.set('');
    this.successMessage.set('');

    this.attendanceService.checkOut().subscribe({
      next: (record) => {
        this.todayStatus.set({
          isCheckedIn: true,
          isCheckedOut: true,
          checkInTime: this.todayStatus()?.checkInTime,
          checkOutTime: record.checkOutTime,
          workedHours: record.workedHours,
          status: record.status
        });
        this.successMessage.set(`Checked out! Worked ${record.workedHours?.toFixed(2)} hours`);
        this.processing.set(false);
        this.loadRecentHistory();
        setTimeout(() => this.successMessage.set(''), 3000);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to check out');
        this.processing.set(false);
      }
    });
  }

  getStatusClass(): string {
    if (!this.todayStatus()?.isCheckedIn) return 'not-checked-in';
    if (!this.todayStatus()?.isCheckedOut) return 'working';
    return 'completed';
  }

  getStatusText(): string {
    if (!this.todayStatus()?.isCheckedIn) return 'Not Checked In';
    if (!this.todayStatus()?.isCheckedOut) return 'Working';
    return 'Completed';
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }
}
