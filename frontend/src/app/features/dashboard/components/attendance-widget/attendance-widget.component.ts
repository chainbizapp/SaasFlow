import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AttendanceService } from '../../../../core/services/attendance.service';

interface TodayStatus {
    isCheckedIn: boolean;
    isCheckedOut: boolean;
    checkInTime?: string;
    checkOutTime?: string;
    workedHours?: number;
}

@Component({
    selector: 'app-attendance-widget',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="widget-card">
      <div class="widget-header">
        <h3>Today's Attendance</h3>
        <a routerLink="/app/hr/check-in" class="view-link">View All →</a>
      </div>

      <div class="widget-content">
        <div class="time-display">
          <span class="current-time">{{ currentTime() }}</span>
        </div>

        <div class="status-row">
          <div class="status-item">
            <span class="label">In</span>
            <span class="value">{{ todayStatus()?.checkInTime || '--:--' }}</span>
          </div>
          <div class="status-divider"></div>
          <div class="status-item">
            <span class="label">Out</span>
            <span class="value">{{ todayStatus()?.checkOutTime || '--:--' }}</span>
          </div>
        </div>

        @if (!todayStatus()?.isCheckedIn) {
          <button class="btn-check-in" (click)="checkIn()" [disabled]="processing()">
            {{ processing() ? 'Processing...' : '🕐 Check In' }}
          </button>
        } @else if (!todayStatus()?.isCheckedOut) {
          <button class="btn-check-out" (click)="checkOut()" [disabled]="processing()">
            {{ processing() ? 'Processing...' : '🏁 Check Out' }}
          </button>
        } @else {
          <div class="completed-badge">
            ✓ Day Complete ({{ todayStatus()?.workedHours?.toFixed(1) }}h)
          </div>
        }

        @if (error()) {
          <div class="error">{{ error() }}</div>
        }
      </div>
    </div>
  `,
    styles: [`
    .widget-card {
      background: white;
      border-radius: 16px;
      padding: 20px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
    }

    .widget-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .widget-header h3 {
      margin: 0;
      font-size: 16px;
      color: #1e293b;
      font-weight: 600;
    }

    .view-link {
      font-size: 13px;
      color: #6366f1;
      text-decoration: none;
    }

    .time-display {
      text-align: center;
      margin-bottom: 16px;
    }

    .current-time {
      font-size: 36px;
      font-weight: 700;
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      font-variant-numeric: tabular-nums;
    }

    .status-row {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 24px;
      margin-bottom: 16px;
      padding: 12px;
      background: #f8fafc;
      border-radius: 10px;
    }

    .status-item {
      text-align: center;
    }

    .status-item .label {
      display: block;
      font-size: 11px;
      color: #64748b;
      text-transform: uppercase;
      margin-bottom: 2px;
    }

    .status-item .value {
      font-size: 18px;
      font-weight: 600;
      color: #1e293b;
      font-family: monospace;
    }

    .status-divider {
      width: 1px;
      height: 30px;
      background: #e2e8f0;
    }

    .btn-check-in, .btn-check-out {
      width: 100%;
      padding: 14px;
      border: none;
      border-radius: 10px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-check-in {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
    }

    .btn-check-out {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: white;
    }

    .btn-check-in:hover:not(:disabled), .btn-check-out:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .btn-check-in:disabled, .btn-check-out:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .completed-badge {
      text-align: center;
      padding: 14px;
      background: #f0fdf4;
      color: #166534;
      border-radius: 10px;
      font-weight: 600;
      font-size: 14px;
    }

    .error {
      margin-top: 12px;
      padding: 8px 12px;
      background: #fee2e2;
      color: #dc2626;
      border-radius: 6px;
      font-size: 13px;
      text-align: center;
    }
  `]
})
export class AttendanceWidgetComponent implements OnInit {
    private readonly attendanceService = inject(AttendanceService);

    todayStatus = signal<TodayStatus | null>(null);
    currentTime = signal('');
    processing = signal(false);
    error = signal('');

    ngOnInit(): void {
        this.updateClock();
        setInterval(() => this.updateClock(), 1000);
        this.loadTodayStatus();
    }

    updateClock(): void {
        this.currentTime.set(new Date().toLocaleTimeString('en-US', {
            hour: '2-digit', minute: '2-digit', hour12: false
        }));
    }

    loadTodayStatus(): void {
        this.attendanceService.getToday().subscribe({
            next: (status) => {
                if (status) {
                    this.todayStatus.set({
                        isCheckedIn: !!status.checkInTime,
                        isCheckedOut: !!status.checkOutTime,
                        checkInTime: status.checkInTime,
                        checkOutTime: status.checkOutTime,
                        workedHours: status.workedHours
                    });
                } else {
                    this.todayStatus.set({ isCheckedIn: false, isCheckedOut: false });
                }
            },
            error: () => {
                this.todayStatus.set({ isCheckedIn: false, isCheckedOut: false });
            }
        });
    }

    checkIn(): void {
        this.processing.set(true);
        this.error.set('');

        this.attendanceService.checkIn().subscribe({
            next: (record) => {
                this.todayStatus.set({
                    isCheckedIn: true,
                    isCheckedOut: false,
                    checkInTime: record.checkInTime
                });
                this.processing.set(false);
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

        this.attendanceService.checkOut().subscribe({
            next: (record) => {
                this.todayStatus.set({
                    isCheckedIn: true,
                    isCheckedOut: true,
                    checkInTime: this.todayStatus()?.checkInTime,
                    checkOutTime: record.checkOutTime,
                    workedHours: record.workedHours
                });
                this.processing.set(false);
            },
            error: (err) => {
                this.error.set(err.error?.message || 'Failed to check out');
                this.processing.set(false);
            }
        });
    }
}
