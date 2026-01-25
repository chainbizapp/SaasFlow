import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AttendanceService, AttendanceRecord, AttendanceSummary, UpdateAttendanceRequest } from '../../../../core/services/attendance.service';
import { DepartmentService, Department } from '../../../../core/services/department.service';

interface EditForm {
    id: number;
    checkInTime: string;
    checkOutTime: string;
    status: string;
    notes: string;
}

interface ManualEntryForm {
    employeeId: number | null;
    date: string;
    checkInTime: string;
    checkOutTime: string;
    status: string;
    notes: string;
}

@Component({
    selector: 'app-attendance-list',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="attendance-container">
      <header class="page-header">
        <div>
          <h1>Attendance Management</h1>
          <p>View and manage employee attendance records</p>
        </div>
        <div class="header-actions">
          <button class="btn-secondary" (click)="showManualEntry = true">+ Manual Entry</button>
          <button class="btn-primary" (click)="exportToExcel()" [disabled]="exporting()">
            {{ exporting() ? 'Exporting...' : '📊 Export' }}
          </button>
        </div>
      </header>

      <!-- Filter Panel -->
      <div class="filter-panel">
        <div class="filter-row">
          <div class="filter-group">
            <label>Date</label>
            <input type="date" [(ngModel)]="filter.date" (ngModelChange)="onDateChange()">
          </div>
          <div class="filter-group">
            <label>Or Date Range</label>
            <div class="date-range">
              <input type="date" [(ngModel)]="filter.startDate" (ngModelChange)="filter.date = ''; loadAttendance()">
              <span>to</span>
              <input type="date" [(ngModel)]="filter.endDate" (ngModelChange)="filter.date = ''; loadAttendance()">
            </div>
          </div>
          <div class="filter-group">
            <label>Department</label>
            <select [(ngModel)]="filter.departmentId" (ngModelChange)="loadAttendance()">
              <option [ngValue]="null">All Departments</option>
              @for (dept of departments(); track dept.id) {
                <option [ngValue]="dept.id">{{ dept.name }}</option>
              }
            </select>
          </div>
          <div class="filter-group">
            <label>Status</label>
            <select [(ngModel)]="filter.status" (ngModelChange)="loadAttendance()">
              <option value="">All</option>
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Absent">Absent</option>
              <option value="WFH">WFH</option>
            </select>
          </div>
          <div class="filter-group">
            <label>&nbsp;</label>
            <label class="checkbox-label">
              <input type="checkbox" [(ngModel)]="filter.flagsOnly" (ngModelChange)="loadAttendance()">
              <span>Flagged Only</span>
            </label>
          </div>
        </div>
      </div>

      <!-- Summary Cards -->
      @if (summary()) {
        <div class="summary-grid">
          <div class="summary-card">
            <span class="value">{{ summary()!.presentCount }}</span>
            <span class="label">Present</span>
          </div>
          <div class="summary-card late">
            <span class="value">{{ summary()!.lateCount }}</span>
            <span class="label">Late</span>
          </div>
          <div class="summary-card absent">
            <span class="value">{{ summary()!.absentCount }}</span>
            <span class="label">Absent</span>
          </div>
          <div class="summary-card wfh">
            <span class="value">{{ summary()!.wfhCount }}</span>
            <span class="label">WFH</span>
          </div>
          <div class="summary-card hours">
            <span class="value">{{ summary()!.averageWorkedHours.toFixed(1) }}h</span>
            <span class="label">Avg Hours</span>
          </div>
          <div class="summary-card rate">
            <span class="value">{{ summary()!.attendanceRate.toFixed(0) }}%</span>
            <span class="label">Rate</span>
          </div>
        </div>
      }

      <!-- Attendance Table -->
      <div class="table-container">
        @if (loading()) {
          <div class="loading">Loading attendance records...</div>
        } @else if (!records().length) {
          <div class="empty-state">No attendance records found for the selected criteria.</div>
        } @else {
          <table class="attendance-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Employee</th>
                <th>Department</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Hours</th>
                <th>Status</th>
                <th>Flags</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (record of records(); track record.id) {
                <tr [class.flagged]="record.isLate || record.isEarlyDeparture" [class.manual]="record.isManualEntry">
                  <td>{{ record.date }}</td>
                  <td>
                    <div class="employee-cell">
                      <span class="employee-name">{{ record.employeeName }}</span>
                      <span class="employee-code">{{ record.employeeCode }}</span>
                    </div>
                  </td>
                  <td>{{ record.department || '-' }}</td>
                  <td class="time-cell">{{ record.checkInTime || '--:--' }}</td>
                  <td class="time-cell">{{ record.checkOutTime || '--:--' }}</td>
                  <td class="hours-cell">
                    <span [class]="getHoursClass(record.workedHours)">
                      {{ record.workedHours ? record.workedHours.toFixed(2) : '--' }}
                    </span>
                  </td>
                  <td>
                    <span class="status-badge" [class]="record.status.toLowerCase()">{{ record.status }}</span>
                  </td>
                  <td>
                    @if (record.isLate) {
                      <span class="flag late" title="Late Arrival">⚠️ Late</span>
                    }
                    @if (record.isEarlyDeparture) {
                      <span class="flag early" title="Early Departure">⏰ Early</span>
                    }
                    @if (record.isManualEntry) {
                      <span class="flag manual" title="Manual Entry">✏️</span>
                    }
                  </td>
                  <td>
                    <button class="btn-icon" (click)="openEditDialog(record)" title="Edit">📝</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>

          <!-- Pagination -->
          <div class="pagination">
            <span class="page-info">
              Showing {{ (filter.page - 1) * filter.pageSize + 1 }} - {{ Math.min(filter.page * filter.pageSize, totalCount()) }} of {{ totalCount() }}
            </span>
            <div class="page-controls">
              <button (click)="prevPage()" [disabled]="filter.page <= 1">Previous</button>
              <span>Page {{ filter.page }} of {{ totalPages() }}</span>
              <button (click)="nextPage()" [disabled]="filter.page >= totalPages()">Next</button>
            </div>
          </div>
        }
      </div>

      <!-- Edit Dialog -->
      @if (showEditDialog) {
        <div class="modal-overlay" (click)="closeEditDialog()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <h2>Edit Attendance Record</h2>
            <form (ngSubmit)="saveEdit()">
              <div class="form-group">
                <label>Check In Time</label>
                <input type="time" [(ngModel)]="editForm.checkInTime" name="checkInTime">
              </div>
              <div class="form-group">
                <label>Check Out Time</label>
                <input type="time" [(ngModel)]="editForm.checkOutTime" name="checkOutTime">
              </div>
              <div class="form-group">
                <label>Status</label>
                <select [(ngModel)]="editForm.status" name="status">
                  <option value="Present">Present</option>
                  <option value="Late">Late</option>
                  <option value="Absent">Absent</option>
                  <option value="WFH">WFH</option>
                  <option value="Holiday">Holiday</option>
                </select>
              </div>
              <div class="form-group">
                <label>Correction Notes *</label>
                <textarea [(ngModel)]="editForm.notes" name="notes" rows="3" 
                          placeholder="Reason for correction..." required></textarea>
              </div>
              <div class="form-actions">
                <button type="button" class="btn-secondary" (click)="closeEditDialog()">Cancel</button>
                <button type="submit" class="btn-primary" [disabled]="!editForm.notes || saving()">
                  {{ saving() ? 'Saving...' : 'Save Changes' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Manual Entry Dialog -->
      @if (showManualEntry) {
        <div class="modal-overlay" (click)="showManualEntry = false">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <h2>Add Manual Entry</h2>
            <form (ngSubmit)="saveManualEntry()">
              <div class="form-group">
                <label>Employee ID *</label>
                <input type="number" [(ngModel)]="manualForm.employeeId" name="employeeId" required>
              </div>
              <div class="form-group">
                <label>Date *</label>
                <input type="date" [(ngModel)]="manualForm.date" name="date" required>
              </div>
              <div class="form-group">
                <label>Check In Time</label>
                <input type="time" [(ngModel)]="manualForm.checkInTime" name="checkInTime">
              </div>
              <div class="form-group">
                <label>Check Out Time</label>
                <input type="time" [(ngModel)]="manualForm.checkOutTime" name="checkOutTime">
              </div>
              <div class="form-group">
                <label>Status *</label>
                <select [(ngModel)]="manualForm.status" name="status" required>
                  <option value="Present">Present</option>
                  <option value="Late">Late</option>
                  <option value="Absent">Absent</option>
                  <option value="WFH">WFH</option>
                  <option value="Holiday">Holiday</option>
                </select>
              </div>
              <div class="form-group">
                <label>Notes</label>
                <textarea [(ngModel)]="manualForm.notes" name="notes" rows="2"></textarea>
              </div>
              <div class="form-actions">
                <button type="button" class="btn-secondary" (click)="showManualEntry = false">Cancel</button>
                <button type="submit" class="btn-primary" 
                        [disabled]="!manualForm.employeeId || !manualForm.date || saving()">
                  {{ saving() ? 'Adding...' : 'Add Entry' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      @if (error()) {
        <div class="error-toast">{{ error() }}</div>
      }
    </div>
  `,
    styles: [`
    .attendance-container {
      padding: 24px;
      max-width: 1400px;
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

    .header-actions {
      display: flex;
      gap: 12px;
    }

    .btn-primary, .btn-secondary {
      padding: 12px 24px;
      border-radius: 8px;
      font-weight: 500;
      cursor: pointer;
      border: none;
    }

    .btn-primary {
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      color: white;
    }

    .btn-secondary {
      background: #f1f5f9;
      color: #475569;
    }

    .filter-panel {
      background: white;
      border-radius: 16px;
      padding: 20px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      margin-bottom: 24px;
    }

    .filter-row {
      display: flex;
      gap: 20px;
      flex-wrap: wrap;
    }

    .filter-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .filter-group label {
      font-size: 12px;
      color: #64748b;
      font-weight: 500;
    }

    .filter-group input,
    .filter-group select {
      padding: 10px 12px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-size: 14px;
    }

    .date-range {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .date-range input {
      width: 140px;
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      padding: 10px 0;
    }

    .summary-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 16px;
      margin-bottom: 24px;
    }

    .summary-card {
      background: white;
      border-radius: 12px;
      padding: 16px;
      text-align: center;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }

    .summary-card .value {
      display: block;
      font-size: 28px;
      font-weight: 700;
      color: #1e293b;
    }

    .summary-card .label {
      font-size: 12px;
      color: #64748b;
    }

    .summary-card.late { background: #fef3c7; }
    .summary-card.absent { background: #fee2e2; }
    .summary-card.wfh { background: #e0f2fe; }
    .summary-card.hours { background: #f0fdf4; }
    .summary-card.rate { background: #e0e7ff; }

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
      padding: 16px;
      background: #f8fafc;
      color: #64748b;
      font-weight: 600;
      font-size: 12px;
      text-transform: uppercase;
    }

    .attendance-table td {
      padding: 16px;
      border-top: 1px solid #f1f5f9;
      font-size: 14px;
    }

    .attendance-table tr.flagged {
      background: #fffbeb;
    }

    .attendance-table tr.manual {
      background: #f0fdf4;
    }

    .employee-cell {
      display: flex;
      flex-direction: column;
    }

    .employee-name {
      font-weight: 500;
      color: #1e293b;
    }

    .employee-code {
      font-size: 12px;
      color: #64748b;
      font-family: monospace;
    }

    .time-cell {
      font-family: monospace;
      font-size: 15px;
    }

    .hours-cell span {
      font-weight: 600;
    }

    .hours-cell .good { color: #16a34a; }
    .hours-cell .warning { color: #d97706; }
    .hours-cell .low { color: #dc2626; }

    .status-badge {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
    }

    .status-badge.present { background: #dcfce7; color: #166534; }
    .status-badge.late { background: #fef3c7; color: #92400e; }
    .status-badge.absent { background: #fee2e2; color: #991b1b; }
    .status-badge.wfh { background: #e0f2fe; color: #0369a1; }

    .flag {
      font-size: 11px;
      padding: 2px 6px;
      border-radius: 4px;
      margin-right: 4px;
    }

    .flag.late { background: #fef3c7; }
    .flag.early { background: #fee2e2; }
    .flag.manual { background: #e0e7ff; }

    .btn-icon {
      background: none;
      border: none;
      cursor: pointer;
      font-size: 16px;
      padding: 4px;
    }

    .pagination {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px;
      border-top: 1px solid #f1f5f9;
    }

    .page-info {
      color: #64748b;
      font-size: 14px;
    }

    .page-controls {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .page-controls button {
      padding: 8px 16px;
      background: #f1f5f9;
      border: none;
      border-radius: 6px;
      cursor: pointer;
    }

    .page-controls button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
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
      padding: 32px;
      border-radius: 16px;
      width: 100%;
      max-width: 480px;
    }

    .modal-content h2 {
      margin: 0 0 24px;
      color: #1e293b;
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
    .form-group select,
    .form-group textarea {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-size: 14px;
    }

    .form-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      margin-top: 24px;
    }

    .loading, .empty-state {
      padding: 60px;
      text-align: center;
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

    @media (max-width: 1024px) {
      .summary-grid {
        grid-template-columns: repeat(3, 1fr);
      }
    }
  `]
})
export class AttendanceListComponent implements OnInit {
    private readonly attendanceService = inject(AttendanceService);
    private readonly departmentService = inject(DepartmentService);

    Math = Math;

    records = signal<AttendanceRecord[]>([]);
    departments = signal<Department[]>([]);
    summary = signal<AttendanceSummary | null>(null);
    loading = signal(true);
    saving = signal(false);
    exporting = signal(false);
    error = signal('');
    totalCount = signal(0);
    totalPages = signal(1);

    showEditDialog = false;
    showManualEntry = false;

    filter = {
        date: new Date().toISOString().split('T')[0],
        startDate: '',
        endDate: '',
        departmentId: null as number | null,
        status: '',
        flagsOnly: false,
        page: 1,
        pageSize: 25
    };

    editForm: EditForm = {
        id: 0,
        checkInTime: '',
        checkOutTime: '',
        status: '',
        notes: ''
    };

    manualForm: ManualEntryForm = {
        employeeId: null,
        date: new Date().toISOString().split('T')[0],
        checkInTime: '',
        checkOutTime: '',
        status: 'Present',
        notes: ''
    };

    ngOnInit(): void {
        this.loadDepartments();
        this.loadAttendance();
    }

    loadDepartments(): void {
        this.departmentService.getAll().subscribe({
            next: (depts) => this.departments.set(depts)
        });
    }

    loadAttendance(): void {
        this.loading.set(true);

        this.attendanceService.getAll({
            date: this.filter.date || undefined,
            startDate: this.filter.startDate || undefined,
            endDate: this.filter.endDate || undefined,
            departmentId: this.filter.departmentId ?? undefined,
            status: this.filter.status || undefined,
            flagsOnly: this.filter.flagsOnly,
            page: this.filter.page,
            pageSize: this.filter.pageSize
        }).subscribe({
            next: (result) => {
                this.records.set(result.items);
                this.totalCount.set(result.totalCount);
                this.totalPages.set(result.totalPages);
                this.loading.set(false);
                this.loadSummary();
            },
            error: () => this.loading.set(false)
        });
    }

    loadSummary(): void {
        const startDate = this.filter.date || this.filter.startDate;
        const endDate = this.filter.date || this.filter.endDate;

        if (!startDate || !endDate) return;

        this.attendanceService.getSummary(startDate, endDate, this.filter.departmentId ?? undefined).subscribe({
            next: (summary) => this.summary.set(summary)
        });
    }

    onDateChange(): void {
        this.filter.startDate = '';
        this.filter.endDate = '';
        this.filter.page = 1;
        this.loadAttendance();
    }

    openEditDialog(record: AttendanceRecord): void {
        this.editForm = {
            id: record.id,
            checkInTime: record.checkInTime || '',
            checkOutTime: record.checkOutTime || '',
            status: record.status,
            notes: ''
        };
        this.showEditDialog = true;
    }

    closeEditDialog(): void {
        this.showEditDialog = false;
        this.editForm = { id: 0, checkInTime: '', checkOutTime: '', status: '', notes: '' };
    }

    saveEdit(): void {
        if (!this.editForm.notes) return;

        this.saving.set(true);
        const request: UpdateAttendanceRequest = {
            checkInTime: this.editForm.checkInTime ? `2000-01-01T${this.editForm.checkInTime}:00Z` : undefined,
            checkOutTime: this.editForm.checkOutTime ? `2000-01-01T${this.editForm.checkOutTime}:00Z` : undefined,
            status: this.editForm.status,
            notes: this.editForm.notes
        };

        this.attendanceService.update(this.editForm.id, request).subscribe({
            next: () => {
                this.closeEditDialog();
                this.loadAttendance();
                this.saving.set(false);
            },
            error: (err) => {
                this.error.set(err.error?.message || 'Failed to update');
                this.saving.set(false);
                setTimeout(() => this.error.set(''), 3000);
            }
        });
    }

    saveManualEntry(): void {
        if (!this.manualForm.employeeId || !this.manualForm.date) return;

        this.saving.set(true);
        this.attendanceService.createManualEntry(this.manualForm.employeeId, {
            date: this.manualForm.date,
            checkInTime: this.manualForm.checkInTime ? `${this.manualForm.date}T${this.manualForm.checkInTime}:00Z` : undefined,
            checkOutTime: this.manualForm.checkOutTime ? `${this.manualForm.date}T${this.manualForm.checkOutTime}:00Z` : undefined,
            status: this.manualForm.status,
            notes: this.manualForm.notes
        }).subscribe({
            next: () => {
                this.showManualEntry = false;
                this.loadAttendance();
                this.saving.set(false);
                this.manualForm = {
                    employeeId: null,
                    date: new Date().toISOString().split('T')[0],
                    checkInTime: '',
                    checkOutTime: '',
                    status: 'Present',
                    notes: ''
                };
            },
            error: (err) => {
                this.error.set(err.error?.message || 'Failed to add entry');
                this.saving.set(false);
                setTimeout(() => this.error.set(''), 3000);
            }
        });
    }

    exportToExcel(): void {
        const startDate = this.filter.date || this.filter.startDate;
        const endDate = this.filter.date || this.filter.endDate;

        if (!startDate || !endDate) {
            this.error.set('Please select a date or date range');
            setTimeout(() => this.error.set(''), 3000);
            return;
        }

        this.exporting.set(true);
        this.attendanceService.export(startDate, endDate, this.filter.departmentId ?? undefined).subscribe({
            next: (blob) => {
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `attendance-${startDate}-${endDate}.xlsx`;
                a.click();
                window.URL.revokeObjectURL(url);
                this.exporting.set(false);
            },
            error: () => {
                this.error.set('Failed to export');
                this.exporting.set(false);
                setTimeout(() => this.error.set(''), 3000);
            }
        });
    }

    prevPage(): void {
        if (this.filter.page > 1) {
            this.filter.page--;
            this.loadAttendance();
        }
    }

    nextPage(): void {
        if (this.filter.page < this.totalPages()) {
            this.filter.page++;
            this.loadAttendance();
        }
    }

    getHoursClass(hours?: number): string {
        if (!hours) return '';
        if (hours >= 8) return 'good';
        if (hours >= 6) return 'warning';
        return 'low';
    }
}
