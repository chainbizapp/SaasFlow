import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { EmployeeService, EmployeeSummary, PagedResult, EmployeeListFilter } from '../../../../core/services/employee.service';
import { DepartmentService, Department } from '../../../../core/services/department.service';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="employee-list-container">
      <header class="page-header">
        <div class="header-content">
          <h1>Employee Directory</h1>
          <p>Manage your organization's workforce</p>
        </div>
        <div class="header-actions">
          <button class="btn-secondary" (click)="exportEmployees()" [disabled]="exporting()">
            {{ exporting() ? 'Exporting...' : 'Export Excel' }}
          </button>
          <button class="btn-primary" (click)="addEmployee()">
            <span class="icon">+</span> Add Employee
          </button>
        </div>
      </header>

      <!-- Filters -->
      <div class="filters-bar">
        <div class="search-box">
          <input type="text" 
                 [(ngModel)]="filter.search" 
                 (ngModelChange)="onSearchChange()"
                 placeholder="Search by name, ID, or email...">
          <span class="search-icon">🔍</span>
        </div>
        <select [(ngModel)]="filter.departmentId" (ngModelChange)="loadEmployees()">
          <option [ngValue]="undefined">All Departments</option>
          @for (dept of departments(); track dept.id) {
            <option [ngValue]="dept.id">{{ dept.name }}</option>
          }
        </select>
        <select [(ngModel)]="filter.status" (ngModelChange)="loadEmployees()">
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="OnLeave">On Leave</option>
          <option value="Probation">Probation</option>
          <option value="Inactive">Inactive</option>
        </select>
        <label class="checkbox-filter">
          <input type="checkbox" [(ngModel)]="filter.includeInactive" (ngModelChange)="loadEmployees()">
          <span>Include Inactive</span>
        </label>
      </div>

      <!-- Stats Cards -->
      <div class="stats">
        <div class="stat-card">
          <span class="stat-value">{{ result()?.totalCount || 0 }}</span>
          <span class="stat-label">Total Employees</span>
        </div>
        <div class="stat-card active">
          <span class="stat-value">{{ activeCount() }}</span>
          <span class="stat-label">Active</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">{{ result()?.items?.length || 0 }}</span>
          <span class="stat-label">This Page</span>
        </div>
      </div>

      <!-- Employee Table -->
      <div class="table-container">
        @if (loading()) {
          <div class="loading">Loading employees...</div>
        } @else if (!result()?.items?.length) {
          <div class="empty-state">
            @if (filter.search || filter.departmentId || filter.status) {
              <p>No employees found matching your filters.</p>
              <button class="btn-secondary" (click)="clearFilters()">Clear Filters</button>
            } @else {
              <p>No employees yet. Add your first team member!</p>
              <button class="btn-primary" (click)="addEmployee()">Add Employee</button>
            }
          </div>
        } @else {
          <table class="data-table">
            <thead>
              <tr>
                <th (click)="toggleSort('code')" class="sortable">
                  ID {{ getSortIcon('code') }}
                </th>
                <th (click)="toggleSort('name')" class="sortable">
                  Name {{ getSortIcon('name') }}
                </th>
                <th>Department</th>
                <th>Job Title</th>
                <th (click)="toggleSort('hiredate')" class="sortable">
                  Hire Date {{ getSortIcon('hiredate') }}
                </th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (employee of result()!.items; track employee.id) {
                <tr [class.inactive]="employee.status !== 'Active'" (click)="viewEmployee(employee)">
                  <td>
                    <span class="employee-code">{{ employee.employeeCode }}</span>
                  </td>
                  <td>
                    <div class="employee-info">
                      <div class="avatar" [style.background-color]="getAvatarColor(employee.fullName)">
                        {{ getInitials(employee.fullName) }}
                      </div>
                      <div class="name-email">
                        <span class="name">{{ employee.fullName }}</span>
                        <span class="email">{{ employee.email }}</span>
                      </div>
                    </div>
                  </td>
                  <td>{{ employee.department || '-' }}</td>
                  <td>{{ employee.jobTitle || '-' }}</td>
                  <td>{{ formatDate(employee.hireDate) }}</td>
                  <td>
                    <span class="status-badge" [class]="employee.status.toLowerCase()">
                      {{ employee.status }}
                    </span>
                  </td>
                  <td>
                    <button class="btn-icon" (click)="viewEmployee(employee); $event.stopPropagation()" title="View">👁️</button>
                    <button class="btn-icon" (click)="editEmployee(employee); $event.stopPropagation()" title="Edit">✏️</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>

          <!-- Pagination -->
          @if (result()!.totalPages > 1) {
            <div class="pagination">
              <button class="btn-page" (click)="goToPage(1)" [disabled]="filter.page === 1">⟪</button>
              <button class="btn-page" (click)="goToPage(filter.page! - 1)" [disabled]="filter.page === 1">←</button>
              <span class="page-info">Page {{ filter.page }} of {{ result()!.totalPages }}</span>
              <button class="btn-page" (click)="goToPage(filter.page! + 1)" [disabled]="filter.page === result()!.totalPages">→</button>
              <button class="btn-page" (click)="goToPage(result()!.totalPages)" [disabled]="filter.page === result()!.totalPages">⟫</button>
            </div>
          }
        }
      </div>
    </div>
  `,
  styles: [`
    .employee-list-container {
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

    .header-content h1 {
      margin: 0;
      font-size: 28px;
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
      padding: 14px 24px;
      border-radius: 10px;
      cursor: pointer;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 15px;
      transition: all 0.2s;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(99, 102, 241, 0.35);
    }

    .filters-bar {
      display: flex;
      gap: 16px;
      margin-bottom: 24px;
      flex-wrap: wrap;
    }

    .search-box {
      position: relative;
      flex: 1;
      min-width: 250px;
    }

    .search-box input {
      width: 100%;
      padding: 12px 16px 12px 44px;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      font-size: 14px;
      background: white;
    }

    .search-box .search-icon {
      position: absolute;
      left: 16px;
      top: 50%;
      transform: translateY(-50%);
      opacity: 0.5;
    }

    .filters-bar select {
      padding: 12px 16px;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      font-size: 14px;
      background: white;
      min-width: 150px;
    }

    .checkbox-filter {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 16px;
      color: #64748b;
      cursor: pointer;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      margin-bottom: 24px;
    }

    .stat-card {
      background: white;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
    }

    .stat-card.active {
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      color: white;
    }

    .stat-label {
      display: block;
      font-size: 13px;
      opacity: 0.8;
      margin-bottom: 8px;
    }

    .stat-value {
      font-size: 28px;
      font-weight: 600;
    }

    .table-container {
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      overflow: hidden;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
    }

    .data-table th {
      text-align: left;
      padding: 16px 20px;
      background: #f8fafc;
      color: #64748b;
      font-weight: 600;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .data-table th.sortable {
      cursor: pointer;
      user-select: none;
    }

    .data-table th.sortable:hover {
      color: #6366f1;
    }

    .data-table td {
      padding: 16px 20px;
      border-top: 1px solid #f1f5f9;
    }

    .data-table tr {
      cursor: pointer;
      transition: background 0.2s;
    }

    .data-table tbody tr:hover {
      background: #f8fafc;
    }

    .data-table tr.inactive {
      opacity: 0.6;
    }

    .employee-code {
      font-family: monospace;
      font-size: 13px;
      color: #6366f1;
      background: #eef2ff;
      padding: 4px 8px;
      border-radius: 4px;
    }

    .employee-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
      font-size: 14px;
    }

    .name-email {
      display: flex;
      flex-direction: column;
    }

    .name {
      font-weight: 500;
      color: #1e293b;
    }

    .email {
      font-size: 13px;
      color: #64748b;
    }

    .status-badge {
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
    }

    .status-badge.active {
      background: #dcfce7;
      color: #166534;
    }

    .status-badge.onleave {
      background: #fef3c7;
      color: #92400e;
    }

    .status-badge.probation {
      background: #e0f2fe;
      color: #0369a1;
    }

    .status-badge.inactive {
      background: #fee2e2;
      color: #991b1b;
    }

    .btn-icon {
      background: none;
      border: none;
      cursor: pointer;
      padding: 6px;
      font-size: 16px;
      opacity: 0.6;
      transition: opacity 0.2s;
    }

    .btn-icon:hover {
      opacity: 1;
    }

    .pagination {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 20px;
      border-top: 1px solid #f1f5f9;
    }

    .btn-page {
      background: #f1f5f9;
      border: none;
      width: 36px;
      height: 36px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
    }

    .btn-page:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .page-info {
      color: #64748b;
      font-size: 14px;
      min-width: 120px;
      text-align: center;
    }

    .loading, .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #64748b;
    }
    .empty-state p {
      margin-bottom: 16px;
    }

    .header-actions {
      display: flex;
      gap: 12px;
    }

    .btn-primary {
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      color: white;
      border: none;
      padding: 14px 24px;
      border-radius: 10px;
      cursor: pointer;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 15px;
      transition: all 0.2s;
    }
  `]
})
export class EmployeeListComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly employeeService = inject(EmployeeService);
  private readonly departmentService = inject(DepartmentService);

  result = signal<PagedResult<EmployeeSummary> | null>(null);
  departments = signal<Department[]>([]);
  loading = signal(true);
  exporting = signal(false);
  activeCount = signal(0);

  filter: EmployeeListFilter = {
    search: '',
    departmentId: undefined,
    status: '',
    includeInactive: false,
    page: 1,
    pageSize: 20,
    sortBy: 'name',
    sortDir: 'asc'
  };

  private searchTimeout: any;

  ngOnInit(): void {
    this.loadDepartments();
    this.loadEmployees();
  }

  loadDepartments(): void {
    this.departmentService.getAll().subscribe({
      next: (depts) => this.departments.set(depts)
    });
  }

  loadEmployees(): void {
    this.loading.set(true);
    this.employeeService.getAll(this.filter).subscribe({
      next: (res) => {
        this.result.set(res);
        this.activeCount.set(res.items.filter(e => e.status === 'Active').length);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onSearchChange(): void {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.filter.page = 1;
      this.loadEmployees();
    }, 300);
  }

  clearFilters(): void {
    this.filter = {
      search: '',
      departmentId: undefined,
      status: '',
      includeInactive: false,
      page: 1,
      pageSize: 20,
      sortBy: 'name',
      sortDir: 'asc'
    };
    this.loadEmployees();
  }

  toggleSort(column: string): void {
    if (this.filter.sortBy === column) {
      this.filter.sortDir = this.filter.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.filter.sortBy = column;
      this.filter.sortDir = 'asc';
    }
    this.loadEmployees();
  }

  getSortIcon(column: string): string {
    if (this.filter.sortBy !== column) return '';
    return this.filter.sortDir === 'asc' ? '↑' : '↓';
  }

  goToPage(page: number): void {
    this.filter.page = page;
    this.loadEmployees();
  }

  addEmployee(): void {
    this.router.navigate(['/app/hr/employees/new']);
  }

  viewEmployee(employee: EmployeeSummary): void {
    this.router.navigate(['/app/hr/employees', employee.id]);
  }

  editEmployee(employee: EmployeeSummary): void {
    this.router.navigate(['/app/hr/employees', employee.id], { queryParams: { edit: true } });
  }

  exportEmployees(): void {
    this.exporting.set(true);
    this.employeeService.export(this.filter).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Employees_${new Date().toISOString().split('T')[0]}.xlsx`;
        link.click();
        window.URL.revokeObjectURL(url);
        this.exporting.set(false);
      },
      error: () => {
        this.exporting.set(false);
        alert('Failed to export employees. Please try again.');
      }
    });
  }

  formatDate(dateString: string): string {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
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
