import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ScheduleService, WorkSchedule, CreateScheduleRequest } from '../../../../core/services/schedule.service';
import { EmployeeService, EmployeeSummary } from '../../../../core/services/employee.service';

@Component({
  selector: 'app-schedule-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="schedule-container">
      <header class="page-header">
        <div class="header-content">
          <h1>Work Schedules</h1>
          <p>Define working hours and assign employees to schedules</p>
        </div>
        <button class="btn-primary" (click)="showCreateForm = true">
          <span class="icon">+</span> Add Schedule
        </button>
      </header>

      <!-- Create/Edit Form Modal -->
      @if (showCreateForm) {
        <div class="modal-overlay" (click)="closeForm()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <h2>{{ editingSchedule ? 'Edit' : 'Create' }} Work Schedule</h2>
            <form (ngSubmit)="saveSchedule()">
              <div class="form-group">
                <label for="name">Schedule Name *</label>
                <input id="name" type="text" [(ngModel)]="formData.name" name="name" required
                       placeholder="e.g., Standard 9-6, Night Shift">
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label for="startTime">Start Time *</label>
                  <input id="startTime" type="time" [(ngModel)]="formData.startTime" name="startTime" required>
                </div>
                <div class="form-group">
                  <label for="endTime">End Time *</label>
                  <input id="endTime" type="time" [(ngModel)]="formData.endTime" name="endTime" required>
                </div>
              </div>
              <div class="form-group">
                <label>Working Days *</label>
                <div class="day-selector">
                  @for (day of weekDays; track day.value) {
                    <label class="day-checkbox">
                      <input type="checkbox" 
                             [checked]="selectedDays.includes(day.value)"
                             (change)="toggleDay(day.value)">
                      <span>{{ day.label }}</span>
                    </label>
                  }
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label for="breakMinutes">Break Duration (min)</label>
                  <input id="breakMinutes" type="number" [(ngModel)]="formData.breakDurationMinutes" name="breakMinutes">
                </div>
                <div class="form-group">
                  <label for="graceMinutes">Grace Period (min)</label>
                  <input id="graceMinutes" type="number" [(ngModel)]="formData.gracePeriodMinutes" name="graceMinutes">
                </div>
              </div>
              <div class="form-group checkbox-group">
                <label class="checkbox-label">
                  <input type="checkbox" [(ngModel)]="formData.isNightShift" name="isNightShift">
                  <span>Night Shift (crosses midnight)</span>
                </label>
              </div>
              <div class="form-actions">
                <button type="button" class="btn-secondary" (click)="closeForm()">Cancel</button>
                <button type="submit" class="btn-primary" [disabled]="!formData.name || !formData.startTime || !formData.endTime">
                  Save Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Schedule Grid -->
      <div class="schedule-grid">
        @if (loading()) {
          <div class="loading">Loading schedules...</div>
        } @else if (schedules().length === 0) {
          <div class="empty-state">
            <p>No work schedules defined. Create your first schedule to get started.</p>
          </div>
        } @else {
          @for (schedule of schedules(); track schedule.id) {
            <div class="schedule-card" [class.default]="schedule.isDefault" [class.inactive]="!schedule.isActive">
              <div class="card-header">
                <h3>{{ schedule.name }}</h3>
                @if (schedule.isDefault) {
                  <span class="default-badge">Default</span>
                }
              </div>
              <div class="card-body">
                <div class="time-display">
                  <span class="time">{{ schedule.startTime }}</span>
                  <span class="separator">→</span>
                  <span class="time">{{ schedule.endTime }}</span>
                </div>
                <div class="schedule-details">
                  <div class="detail">
                    <span class="label">Working Days</span>
                    <span class="value">{{ formatDays(schedule.workingDays) }}</span>
                  </div>
                  <div class="detail">
                    <span class="label">Break</span>
                    <span class="value">{{ schedule.breakDurationMinutes }} min</span>
                  </div>
                  <div class="detail">
                    <span class="label">Employees</span>
                    <span class="value">{{ schedule.employeeCount }}</span>
                  </div>
                </div>
              </div>
              <div class="card-actions">
                @if (!schedule.isDefault) {
                  <button class="btn-text" (click)="setDefault(schedule)">Set Default</button>
                }
                <button class="btn-text" (click)="openAssignDialog(schedule)">👥 Assign</button>
                <button class="btn-icon" (click)="editSchedule(schedule)">✏️</button>
                <button class="btn-icon" (click)="deleteSchedule(schedule)" 
                        [disabled]="schedule.isDefault || schedule.employeeCount > 0">🗑️</button>
              </div>
            </div>
          }
        }
      </div>

      <!-- Assign Employees Dialog -->
      @if (showAssignDialog) {
        <div class="modal-overlay" (click)="closeAssignDialog()">
          <div class="modal-content assign-modal" (click)="$event.stopPropagation()">
            <h2>Assign Employees to {{ assigningSchedule?.name }}</h2>
            <p class="dialog-hint">Select employees to assign to this schedule</p>
            
            <div class="search-box">
              <input type="text" [(ngModel)]="employeeSearch" placeholder="Search employees...">
            </div>

            <div class="employee-list">
              @for (emp of filteredEmployees(); track emp.id) {
                <label class="employee-item" [class.selected]="selectedEmployeeIds.has(emp.id)">
                  <input type="checkbox" 
                         [checked]="selectedEmployeeIds.has(emp.id)"
                         (change)="toggleEmployee(emp.id)">
                  <div class="emp-avatar" [style.background-color]="getAvatarColor(emp.fullName)">
                    {{ getInitials(emp.fullName) }}
                  </div>
                  <div class="emp-info">
                    <span class="emp-name">{{ emp.fullName }}</span>
                    <span class="emp-dept">{{ emp.department || 'No department' }}</span>
                  </div>
                  @if (emp.currentSchedule) {
                    <span class="current-schedule">{{ emp.currentSchedule }}</span>
                  }
                </label>
              }
            </div>

            <div class="form-actions">
              <span class="selection-count">{{ selectedEmployeeIds.size }} selected</span>
              <button class="btn-secondary" (click)="closeAssignDialog()">Cancel</button>
              <button class="btn-primary" (click)="saveAssignment()" [disabled]="selectedEmployeeIds.size === 0">
                Assign Employees
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .schedule-container {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .header-content h1 {
      margin: 0;
      font-size: 24px;
      color: #1e293b;
    }

    .header-content p {
      margin: 4px 0 0;
      color: #64748b;
    }

    .btn-primary {
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .btn-secondary {
      background: #e2e8f0;
      color: #475569;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      cursor: pointer;
    }

    .btn-text {
      background: none;
      border: none;
      color: #6366f1;
      cursor: pointer;
      font-size: 14px;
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
      max-width: 500px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }

    .form-group {
      margin-bottom: 16px;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .form-group label {
      display: block;
      margin-bottom: 6px;
      font-weight: 500;
      color: #374151;
    }

    .form-group input[type="text"],
    .form-group input[type="time"],
    .form-group input[type="number"] {
      width: 100%;
      padding: 12px;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 14px;
      box-sizing: border-box;
    }

    .day-selector {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .day-checkbox {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 8px 12px;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s;
    }

    .day-checkbox:has(input:checked) {
      background: #eef2ff;
      border-color: #6366f1;
    }

    .day-checkbox input {
      display: none;
    }

    .checkbox-group {
      margin-top: 16px;
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
    }

    .form-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      margin-top: 24px;
    }

    .schedule-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 20px;
    }

    .schedule-card {
      background: white;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      border: 2px solid transparent;
      transition: border-color 0.2s;
    }

    .schedule-card.default {
      border-color: #6366f1;
    }

    .schedule-card.inactive {
      opacity: 0.6;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .card-header h3 {
      margin: 0;
      color: #1e293b;
    }

    .default-badge {
      background: #eef2ff;
      color: #6366f1;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 500;
    }

    .time-display {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      margin-bottom: 16px;
    }

    .time-display .time {
      font-size: 24px;
      font-weight: 600;
      color: #1e293b;
    }

    .time-display .separator {
      color: #94a3b8;
    }

    .schedule-details {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      text-align: center;
    }

    .detail .label {
      display: block;
      font-size: 11px;
      color: #64748b;
      text-transform: uppercase;
    }

    .detail .value {
      display: block;
      font-size: 14px;
      color: #1e293b;
      font-weight: 500;
    }

    .card-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 16px;
      padding-top: 16px;
      border-top: 1px solid #e2e8f0;
    }

    .btn-icon {
      background: none;
      border: none;
      cursor: pointer;
      padding: 4px 8px;
      font-size: 16px;
    }

    .btn-icon:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }

    .loading, .empty-state {
      grid-column: 1 / -1;
      text-align: center;
      padding: 48px;
      color: #64748b;
    }

    .assign-modal {
      max-width: 600px;
    }

    .dialog-hint {
      color: #64748b;
      margin-bottom: 16px;
    }

    .search-box {
      margin-bottom: 16px;
    }

    .search-box input {
      width: 100%;
      padding: 12px;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 14px;
      box-sizing: border-box;
    }

    .employee-list {
      max-height: 350px;
      overflow-y: auto;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
    }

    .employee-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      cursor: pointer;
      border-bottom: 1px solid #f1f5f9;
    }

    .employee-item:hover {
      background: #f8fafc;
    }

    .employee-item.selected {
      background: #eef2ff;
    }

    .employee-item input {
      display: none;
    }

    .emp-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
      font-size: 13px;
    }

    .emp-info {
      flex: 1;
    }

    .emp-name {
      display: block;
      font-weight: 500;
      color: #1e293b;
    }

    .emp-dept {
      font-size: 12px;
      color: #64748b;
    }

    .current-schedule {
      font-size: 12px;
      color: #6366f1;
      background: #eef2ff;
      padding: 4px 8px;
      border-radius: 4px;
    }

    .selection-count {
      flex: 1;
      font-size: 13px;
      color: #64748b;
    }
  `]
})
export class ScheduleListComponent implements OnInit {
  private readonly scheduleService = inject(ScheduleService);
  private readonly employeeService = inject(EmployeeService);

  schedules = signal<WorkSchedule[]>([]);
  employees = signal<(EmployeeSummary & { currentSchedule?: string })[]>([]);
  loading = signal(true);
  showCreateForm = false;
  editingSchedule: WorkSchedule | null = null;

  // Assignment dialog
  showAssignDialog = false;
  assigningSchedule: WorkSchedule | null = null;
  selectedEmployeeIds = new Set<number>();
  employeeSearch = '';

  weekDays = [
    { value: 'Mon', label: 'Mon' },
    { value: 'Tue', label: 'Tue' },
    { value: 'Wed', label: 'Wed' },
    { value: 'Thu', label: 'Thu' },
    { value: 'Fri', label: 'Fri' },
    { value: 'Sat', label: 'Sat' },
    { value: 'Sun', label: 'Sun' }
  ];

  selectedDays: string[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

  formData: CreateScheduleRequest = {
    name: '',
    startTime: '09:00',
    endTime: '18:00',
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    breakDurationMinutes: 60,
    gracePeriodMinutes: 15,
    isNightShift: false
  };

  ngOnInit(): void {
    this.loadSchedules();
  }

  loadSchedules(): void {
    this.loading.set(true);
    this.scheduleService.getAll(true).subscribe({
      next: (data) => {
        this.schedules.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  toggleDay(day: string): void {
    const index = this.selectedDays.indexOf(day);
    if (index > -1) {
      this.selectedDays.splice(index, 1);
    } else {
      this.selectedDays.push(day);
    }
    this.formData.workingDays = this.selectedDays.join(',');
  }

  editSchedule(schedule: WorkSchedule): void {
    this.editingSchedule = schedule;
    this.formData = {
      name: schedule.name,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      workingDays: schedule.workingDays,
      breakDurationMinutes: schedule.breakDurationMinutes,
      gracePeriodMinutes: schedule.gracePeriodMinutes,
      isNightShift: schedule.isNightShift
    };
    this.selectedDays = schedule.workingDays.split(',');
    this.showCreateForm = true;
  }

  saveSchedule(): void {
    this.formData.workingDays = this.selectedDays.join(',');

    if (this.editingSchedule) {
      this.scheduleService.update(this.editingSchedule.id, this.formData).subscribe({
        next: () => {
          this.closeForm();
          this.loadSchedules();
        }
      });
    } else {
      this.scheduleService.create(this.formData).subscribe({
        next: () => {
          this.closeForm();
          this.loadSchedules();
        }
      });
    }
  }

  setDefault(schedule: WorkSchedule): void {
    this.scheduleService.setDefault(schedule.id).subscribe({
      next: () => this.loadSchedules()
    });
  }

  deleteSchedule(schedule: WorkSchedule): void {
    if (confirm(`Are you sure you want to delete "${schedule.name}"?`)) {
      this.scheduleService.delete(schedule.id).subscribe({
        next: () => this.loadSchedules()
      });
    }
  }

  closeForm(): void {
    this.showCreateForm = false;
    this.editingSchedule = null;
    this.formData = {
      name: '',
      startTime: '09:00',
      endTime: '18:00',
      workingDays: 'Mon,Tue,Wed,Thu,Fri',
      breakDurationMinutes: 60,
      gracePeriodMinutes: 15,
      isNightShift: false
    };
    this.selectedDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  }

  formatDays(days: string): string {
    const dayMap: { [key: string]: string } = {
      'Mon': 'M', 'Tue': 'T', 'Wed': 'W', 'Thu': 'T', 'Fri': 'F', 'Sat': 'S', 'Sun': 'S'
    };
    return days.split(',').map(d => dayMap[d] || d).join(' ');
  }

  // Assignment Dialog Methods
  openAssignDialog(schedule: WorkSchedule): void {
    this.assigningSchedule = schedule;
    this.selectedEmployeeIds = new Set();
    this.employeeSearch = '';
    this.loadEmployees();
    this.showAssignDialog = true;
  }

  loadEmployees(): void {
    this.employeeService.getAll({ includeInactive: false, page: 1, pageSize: 1000 }).subscribe({
      next: (result) => {
        const scheduleMap = new Map<number, string>();
        this.schedules().forEach(s => scheduleMap.set(s.id, s.name));

        this.employees.set(result.items.map(emp => ({
          ...emp,
          currentSchedule: (emp as any).workScheduleId ? scheduleMap.get((emp as any).workScheduleId) : undefined
        })));
      }
    });
  }

  filteredEmployees(): (EmployeeSummary & { currentSchedule?: string })[] {
    if (!this.employeeSearch) return this.employees();
    const search = this.employeeSearch.toLowerCase();
    return this.employees().filter(e =>
      e.fullName.toLowerCase().includes(search) ||
      e.employeeCode.toLowerCase().includes(search)
    );
  }

  toggleEmployee(id: number): void {
    if (this.selectedEmployeeIds.has(id)) {
      this.selectedEmployeeIds.delete(id);
    } else {
      this.selectedEmployeeIds.add(id);
    }
    this.selectedEmployeeIds = new Set(this.selectedEmployeeIds);
  }

  saveAssignment(): void {
    if (!this.assigningSchedule || this.selectedEmployeeIds.size === 0) return;

    this.scheduleService.assignEmployees(
      this.assigningSchedule.id,
      Array.from(this.selectedEmployeeIds)
    ).subscribe({
      next: () => {
        this.closeAssignDialog();
        this.loadSchedules();
      }
    });
  }

  closeAssignDialog(): void {
    this.showAssignDialog = false;
    this.assigningSchedule = null;
    this.selectedEmployeeIds = new Set();
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  }

  getAvatarColor(name: string): string {
    const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#f97316', '#10b981', '#06b6d4'];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  }
}
