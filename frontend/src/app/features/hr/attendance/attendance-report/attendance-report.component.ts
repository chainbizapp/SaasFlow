import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AttendanceService, AttendanceSummary } from '../../../../core/services/attendance.service';
import { DepartmentService, Department } from '../../../../core/services/department.service';

@Component({
    selector: 'app-attendance-report',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="report-container">
      <header class="page-header">
        <div>
          <h1>Attendance Reports</h1>
          <p>Generate attendance reports and analytics</p>
        </div>
      </header>

      <!-- Report Configuration -->
      <div class="config-panel">
        <div class="config-row">
          <div class="config-group">
            <label>Report Period</label>
            <div class="period-buttons">
              <button [class.active]="period === 'week'" (click)="setPeriod('week')">This Week</button>
              <button [class.active]="period === 'month'" (click)="setPeriod('month')">This Month</button>
              <button [class.active]="period === 'quarter'" (click)="setPeriod('quarter')">This Quarter</button>
              <button [class.active]="period === 'year'" (click)="setPeriod('year')">This Year</button>
              <button [class.active]="period === 'custom'" (click)="period = 'custom'">Custom</button>
            </div>
          </div>

          @if (period === 'custom') {
            <div class="config-group">
              <label>Custom Range</label>
              <div class="date-range">
                <input type="date" [(ngModel)]="startDate" (ngModelChange)="loadReport()">
                <span>to</span>
                <input type="date" [(ngModel)]="endDate" (ngModelChange)="loadReport()">
              </div>
            </div>
          }

          <div class="config-group">
            <label>Department</label>
            <select [(ngModel)]="departmentId" (ngModelChange)="loadReport()">
              <option [ngValue]="null">All Departments</option>
              @for (dept of departments(); track dept.id) {
                <option [ngValue]="dept.id">{{ dept.name }}</option>
              }
            </select>
          </div>
        </div>

        <div class="period-display">
          <span class="period-label">Showing data for:</span>
          <span class="period-dates">{{ startDate }} to {{ endDate }}</span>
        </div>
      </div>

      @if (loading()) {
        <div class="loading">Loading report data...</div>
      } @else if (summary()) {
        <!-- Summary Cards -->
        <div class="summary-section">
          <h2>Attendance Overview</h2>
          <div class="summary-grid">
            <div class="summary-card total">
              <div class="card-icon">👥</div>
              <div class="card-content">
                <span class="card-value">{{ summary()!.totalEmployees }}</span>
                <span class="card-label">Total Employees</span>
              </div>
            </div>
            <div class="summary-card days">
              <div class="card-icon">📅</div>
              <div class="card-content">
                <span class="card-value">{{ summary()!.totalWorkDays }}</span>
                <span class="card-label">Work Days</span>
              </div>
            </div>
            <div class="summary-card rate">
              <div class="card-icon">📈</div>
              <div class="card-content">
                <span class="card-value">{{ summary()!.attendanceRate.toFixed(1) }}%</span>
                <span class="card-label">Attendance Rate</span>
              </div>
            </div>
            <div class="summary-card hours">
              <div class="card-icon">⏰</div>
              <div class="card-content">
                <span class="card-value">{{ summary()!.averageWorkedHours.toFixed(1) }}h</span>
                <span class="card-label">Avg Hours/Day</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Status Breakdown -->
        <div class="breakdown-section">
          <h2>Status Breakdown</h2>
          <div class="status-grid">
            <div class="status-card present">
              <div class="status-bar" [style.width]="getPercentage(summary()!.presentCount) + '%'"></div>
              <div class="status-content">
                <span class="status-icon">✓</span>
                <span class="status-label">Present</span>
                <span class="status-value">{{ summary()!.presentCount }}</span>
                <span class="status-percent">{{ getPercentage(summary()!.presentCount).toFixed(1) }}%</span>
              </div>
            </div>
            <div class="status-card late">
              <div class="status-bar" [style.width]="getPercentage(summary()!.lateCount) + '%'"></div>
              <div class="status-content">
                <span class="status-icon">⚠️</span>
                <span class="status-label">Late</span>
                <span class="status-value">{{ summary()!.lateCount }}</span>
                <span class="status-percent">{{ getPercentage(summary()!.lateCount).toFixed(1) }}%</span>
              </div>
            </div>
            <div class="status-card absent">
              <div class="status-bar" [style.width]="getPercentage(summary()!.absentCount) + '%'"></div>
              <div class="status-content">
                <span class="status-icon">✗</span>
                <span class="status-label">Absent</span>
                <span class="status-value">{{ summary()!.absentCount }}</span>
                <span class="status-percent">{{ getPercentage(summary()!.absentCount).toFixed(1) }}%</span>
              </div>
            </div>
            <div class="status-card wfh">
              <div class="status-bar" [style.width]="getPercentage(summary()!.wfhCount) + '%'"></div>
              <div class="status-content">
                <span class="status-icon">🏠</span>
                <span class="status-label">WFH</span>
                <span class="status-value">{{ summary()!.wfhCount }}</span>
                <span class="status-percent">{{ getPercentage(summary()!.wfhCount).toFixed(1) }}%</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Export Section -->
        <div class="export-section">
          <h2>Export Report</h2>
          <div class="export-options">
            <button class="export-btn excel" (click)="exportExcel()" [disabled]="exporting()">
              <span class="btn-icon">📊</span>
              <span class="btn-text">{{ exporting() ? 'Exporting...' : 'Download Excel Report' }}</span>
            </button>
          </div>
        </div>
      }
    </div>
  `,
    styles: [`
    .report-container {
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

    .config-panel {
      background: white;
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      margin-bottom: 24px;
    }

    .config-row {
      display: flex;
      gap: 24px;
      flex-wrap: wrap;
      margin-bottom: 16px;
    }

    .config-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .config-group label {
      font-size: 13px;
      color: #64748b;
      font-weight: 500;
    }

    .period-buttons {
      display: flex;
      gap: 8px;
    }

    .period-buttons button {
      padding: 10px 16px;
      background: #f1f5f9;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 13px;
      color: #64748b;
    }

    .period-buttons button.active {
      background: #6366f1;
      color: white;
    }

    .date-range {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .date-range input {
      padding: 10px 12px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
    }

    .config-group select {
      padding: 10px 12px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      min-width: 200px;
    }

    .period-display {
      padding-top: 16px;
      border-top: 1px solid #f1f5f9;
    }

    .period-label {
      color: #64748b;
      font-size: 13px;
    }

    .period-dates {
      margin-left: 8px;
      font-weight: 600;
      color: #1e293b;
    }

    .summary-section, .breakdown-section, .export-section {
      background: white;
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      margin-bottom: 24px;
    }

    h2 {
      margin: 0 0 20px;
      font-size: 18px;
      color: #1e293b;
    }

    .summary-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
    }

    .summary-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      border-radius: 12px;
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
    }

    .summary-card.total { background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%); }
    .summary-card.days { background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%); }
    .summary-card.rate { background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); }
    .summary-card.hours { background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%); }

    .card-icon {
      font-size: 32px;
    }

    .card-content {
      display: flex;
      flex-direction: column;
    }

    .card-value {
      font-size: 28px;
      font-weight: 700;
      color: #1e293b;
    }

    .card-label {
      font-size: 13px;
      color: #64748b;
    }

    .status-grid {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .status-card {
      position: relative;
      background: #f8fafc;
      border-radius: 8px;
      overflow: hidden;
    }

    .status-bar {
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      opacity: 0.3;
    }

    .status-card.present .status-bar { background: #10b981; }
    .status-card.late .status-bar { background: #f59e0b; }
    .status-card.absent .status-bar { background: #ef4444; }
    .status-card.wfh .status-bar { background: #3b82f6; }

    .status-content {
      position: relative;
      display: flex;
      align-items: center;
      padding: 16px 20px;
      gap: 12px;
    }

    .status-icon {
      font-size: 20px;
    }

    .status-label {
      font-weight: 500;
      color: #1e293b;
      min-width: 80px;
    }

    .status-value {
      font-size: 24px;
      font-weight: 700;
      color: #1e293b;
      margin-left: auto;
    }

    .status-percent {
      width: 60px;
      text-align: right;
      font-size: 14px;
      color: #64748b;
    }

    .export-options {
      display: flex;
      gap: 16px;
    }

    .export-btn {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 32px;
      border: none;
      border-radius: 12px;
      cursor: pointer;
      font-size: 16px;
      font-weight: 500;
    }

    .export-btn.excel {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
    }

    .export-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .btn-icon {
      font-size: 24px;
    }

    .loading {
      text-align: center;
      padding: 60px;
      color: #64748b;
    }

    @media (max-width: 768px) {
      .summary-grid {
        grid-template-columns: repeat(2, 1fr);
      }

      .period-buttons {
        flex-wrap: wrap;
      }
    }
  `]
})
export class AttendanceReportComponent implements OnInit {
    private readonly attendanceService = inject(AttendanceService);
    private readonly departmentService = inject(DepartmentService);

    summary = signal<AttendanceSummary | null>(null);
    departments = signal<Department[]>([]);
    loading = signal(true);
    exporting = signal(false);

    period = 'month';
    startDate = '';
    endDate = '';
    departmentId: number | null = null;

    ngOnInit(): void {
        this.loadDepartments();
        this.setPeriod('month');
    }

    loadDepartments(): void {
        this.departmentService.getAll().subscribe({
            next: (depts) => this.departments.set(depts)
        });
    }

    setPeriod(period: string): void {
        this.period = period;
        const now = new Date();
        this.endDate = now.toISOString().split('T')[0];

        switch (period) {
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
            case 'year':
                this.startDate = new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0];
                break;
        }

        this.loadReport();
    }

    loadReport(): void {
        if (!this.startDate || !this.endDate) return;

        this.loading.set(true);
        this.attendanceService.getSummary(this.startDate, this.endDate, this.departmentId ?? undefined).subscribe({
            next: (summary) => {
                this.summary.set(summary);
                this.loading.set(false);
            },
            error: () => this.loading.set(false)
        });
    }

    getPercentage(count: number): number {
        if (!this.summary()) return 0;
        const total = this.summary()!.presentCount + this.summary()!.lateCount +
            this.summary()!.absentCount + this.summary()!.wfhCount;
        return total > 0 ? (count / total) * 100 : 0;
    }

    exportExcel(): void {
        this.exporting.set(true);
        this.attendanceService.export(this.startDate, this.endDate, this.departmentId ?? undefined).subscribe({
            next: (blob) => {
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `attendance-report-${this.startDate}-${this.endDate}.xlsx`;
                a.click();
                window.URL.revokeObjectURL(url);
                this.exporting.set(false);
            },
            error: () => this.exporting.set(false)
        });
    }
}
