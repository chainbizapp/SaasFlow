import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AttendanceService, AttendanceRecord } from '../../../../core/services/attendance.service';

@Component({
    selector: 'app-my-attendance',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="my-attendance-container">
      <header class="page-header">
        <h1>My Attendance History</h1>
        <p>View your attendance records</p>
      </header>

      <!-- Date Range Filter -->
      <div class="filter-bar">
        <div class="date-range">
          <div class="date-input">
            <label>From</label>
            <input type="date" [(ngModel)]="startDate" (ngModelChange)="loadHistory()">
          </div>
          <div class="date-input">
            <label>To</label>
            <input type="date" [(ngModel)]="endDate" (ngModelChange)="loadHistory()">
          </div>
        </div>
        <div class="quick-filters">
          <button [class.active]="activeFilter === 'week'" (click)="setDateRange('week')">This Week</button>
          <button [class.active]="activeFilter === 'month'" (click)="setDateRange('month')">This Month</button>
          <button [class.active]="activeFilter === 'quarter'" (click)="setDateRange('quarter')">Last 3 Months</button>
        </div>
      </div>

      <!-- Summary Cards -->
      <div class="summary-grid">
        <div class="summary-card">
          <span class="summary-value">{{ summary().totalDays }}</span>
          <span class="summary-label">Total Days</span>
        </div>
        <div class="summary-card present">
          <span class="summary-value">{{ summary().presentDays }}</span>
          <span class="summary-label">Present</span>
        </div>
        <div class="summary-card late">
          <span class="summary-value">{{ summary().lateDays }}</span>
          <span class="summary-label">Late Arrivals</span>
        </div>
        <div class="summary-card hours">
          <span class="summary-value">{{ summary().avgHours }}</span>
          <span class="summary-label">Avg Hours/Day</span>
        </div>
      </div>

      <!-- Attendance Table -->
      <div class="table-container">
        @if (loading()) {
          <div class="loading">Loading attendance history...</div>
        } @else if (!history().length) {
          <div class="empty-state">
            <p>No attendance records found for the selected period.</p>
          </div>
        } @else {
          <table class="attendance-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Day</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Worked Hours</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (record of history(); track record.id) {
                <tr [class.weekend]="isWeekend(record.date)" [class.flagged]="record.isLate || record.isEarlyDeparture">
                  <td class="date-cell">{{ formatDate(record.date) }}</td>
                  <td>{{ getDayName(record.date) }}</td>
                  <td class="time-cell">
                    {{ record.checkInTime || '--:--' }}
                    @if (record.isLate) {
                      <span class="flag late" title="Late Arrival">⚠️</span>
                    }
                  </td>
                  <td class="time-cell">
                    {{ record.checkOutTime || '--:--' }}
                    @if (record.isEarlyDeparture) {
                      <span class="flag early" title="Early Departure">⏰</span>
                    }
                  </td>
                  <td class="hours-cell">
                    @if (record.workedHours) {
                      <span [class]="getHoursClass(record.workedHours)">
                        {{ record.workedHours.toFixed(2) }}h
                      </span>
                    } @else {
                      <span class="na">--</span>
                    }
                  </td>
                  <td>
                    <span class="status-badge" [class]="record.status.toLowerCase()">
                      {{ record.status }}
                    </span>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }
      </div>
    </div>
  `,
    styles: [`
    .my-attendance-container {
      padding: 24px;
      max-width: 1200px;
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

    .filter-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      background: white;
      border-radius: 16px;
      padding: 20px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      margin-bottom: 24px;
      flex-wrap: wrap;
      gap: 16px;
    }

    .date-range {
      display: flex;
      gap: 16px;
    }

    .date-input {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .date-input label {
      font-size: 12px;
      color: #64748b;
      font-weight: 500;
    }

    .date-input input {
      padding: 10px 14px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-size: 14px;
    }

    .quick-filters {
      display: flex;
      gap: 8px;
    }

    .quick-filters button {
      padding: 10px 16px;
      background: #f1f5f9;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 13px;
      color: #64748b;
      transition: all 0.2s;
    }

    .quick-filters button.active,
    .quick-filters button:hover {
      background: #6366f1;
      color: white;
    }

    .summary-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 24px;
    }

    .summary-card {
      background: white;
      border-radius: 14px;
      padding: 20px;
      text-align: center;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }

    .summary-card.present {
      background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%);
    }

    .summary-card.late {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
    }

    .summary-card.hours {
      background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
    }

    .summary-value {
      display: block;
      font-size: 32px;
      font-weight: 700;
      color: #1e293b;
    }

    .summary-label {
      font-size: 13px;
      color: #64748b;
      margin-top: 4px;
    }

    .table-container {
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      overflow: hidden;
    }

    .attendance-table {
      width: 100%;
      border-collapse: collapse;
    }

    .attendance-table th {
      text-align: left;
      padding: 16px 20px;
      background: #f8fafc;
      color: #64748b;
      font-weight: 600;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .attendance-table td {
      padding: 16px 20px;
      border-top: 1px solid #f1f5f9;
      font-size: 14px;
      color: #1e293b;
    }

    .attendance-table tr.weekend td {
      background: #fafafa;
      color: #94a3b8;
    }

    .attendance-table tr.flagged {
      background: #fffbeb;
    }

    .date-cell {
      font-weight: 500;
    }

    .time-cell {
      font-family: monospace;
      font-size: 15px;
    }

    .flag {
      margin-left: 6px;
      font-size: 12px;
    }

    .hours-cell span {
      font-weight: 600;
    }

    .hours-cell .good { color: #16a34a; }
    .hours-cell .warning { color: #d97706; }
    .hours-cell .low { color: #dc2626; }
    .hours-cell .na { color: #94a3b8; }

    .status-badge {
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
    }

    .status-badge.present { background: #dcfce7; color: #166534; }
    .status-badge.late { background: #fef3c7; color: #92400e; }
    .status-badge.absent { background: #fee2e2; color: #991b1b; }
    .status-badge.wfh { background: #e0f2fe; color: #0369a1; }
    .status-badge.holiday { background: #f3e8ff; color: #7c3aed; }

    .loading, .empty-state {
      padding: 60px 24px;
      text-align: center;
      color: #64748b;
    }

    @media (max-width: 768px) {
      .summary-grid {
        grid-template-columns: repeat(2, 1fr);
      }
      
      .filter-bar {
        flex-direction: column;
        align-items: stretch;
      }
    }
  `]
})
export class MyAttendanceComponent implements OnInit {
    private readonly attendanceService = inject(AttendanceService);

    history = signal<AttendanceRecord[]>([]);
    loading = signal(true);

    startDate = '';
    endDate = '';
    activeFilter = 'month';

    summary = signal({
        totalDays: 0,
        presentDays: 0,
        lateDays: 0,
        avgHours: '0.00'
    });

    ngOnInit(): void {
        this.setDateRange('month');
    }

    setDateRange(range: string): void {
        const now = new Date();
        this.endDate = now.toISOString().split('T')[0];
        this.activeFilter = range;

        switch (range) {
            case 'week':
                const weekStart = new Date(now);
                weekStart.setDate(now.getDate() - now.getDay());
                this.startDate = weekStart.toISOString().split('T')[0];
                break;
            case 'month':
                this.startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
                break;
            case 'quarter':
                const quarterStart = new Date(now);
                quarterStart.setMonth(now.getMonth() - 3);
                this.startDate = quarterStart.toISOString().split('T')[0];
                break;
        }

        this.loadHistory();
    }

    loadHistory(): void {
        if (!this.startDate || !this.endDate) return;

        this.loading.set(true);
        this.attendanceService.getMyHistory(this.startDate, this.endDate).subscribe({
            next: (records) => {
                this.history.set(records);
                this.calculateSummary(records);
                this.loading.set(false);
            },
            error: () => this.loading.set(false)
        });
    }

    calculateSummary(records: AttendanceRecord[]): void {
        const totalDays = records.length;
        const presentDays = records.filter(r => r.status !== 'Absent').length;
        const lateDays = records.filter(r => r.isLate).length;
        const workedRecords = records.filter(r => r.workedHours);
        const avgHours = workedRecords.length > 0
            ? (workedRecords.reduce((sum, r) => sum + (r.workedHours || 0), 0) / workedRecords.length).toFixed(2)
            : '0.00';

        this.summary.set({ totalDays, presentDays, lateDays, avgHours });
    }

    formatDate(dateStr: string): string {
        return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    getDayName(dateStr: string): string {
        return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' });
    }

    isWeekend(dateStr: string): boolean {
        const day = new Date(dateStr).getDay();
        return day === 0 || day === 6;
    }

    getHoursClass(hours: number): string {
        if (hours >= 8) return 'good';
        if (hours >= 6) return 'warning';
        return 'low';
    }
}
