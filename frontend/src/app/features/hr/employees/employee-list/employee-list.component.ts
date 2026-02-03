import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { EmployeeService, EmployeeSummary, PagedResult, EmployeeListFilter } from '../../../../core/services/employee.service';
import { DepartmentService, Department } from '../../../../core/services/department.service';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  template: `
    <div class="h-full flex flex-col bg-gray-50/50">
      
      <!-- Top Bar -->
      <div class="flex flex-col md:flex-row justify-between items-center px-6 py-4 bg-white border-b border-gray-200 flex-shrink-0 gap-4">
        
        <!-- Left Title -->
        <div>
          <h1 class="text-3xl font-extrabold text-gray-900 tracking-tight">{{ 'HR.EMPLOYEES.LIST.TITLE' | translate }}</h1>
        </div>

        <!-- Right Controls -->
        <div class="flex items-center gap-4 flex-wrap justify-end flex-1">
          <!-- Search -->
          <div class="relative group">
             <div class="flex items-center h-[36px] bg-white border border-gray-200 rounded-lg shadow-sm hover:border-gray-300 transition-colors px-3 w-64">
                <i class="bi bi-search text-gray-400 text-xs"></i>
                <input 
                  type="text" 
                  [(ngModel)]="filter.search" 
                  (ngModelChange)="onSearchChange()"
                  [placeholder]="'HR.EMPLOYEES.LIST.SEARCH_PLACEHOLDER' | translate" 
                  class="w-full bg-transparent outline-none border-none text-xs font-medium text-gray-700 ml-2 placeholder-gray-400 focus:ring-0">
             </div>
          </div>

          <!-- Divider -->
          <div class="h-6 w-px bg-gray-200 hidden md:block"></div>

          <!-- Actions -->
          <button (click)="exportEmployees()" [disabled]="exporting()" 
            class="h-[36px] px-3 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:text-gray-900 hover:border-gray-300 shadow-sm transition-all flex items-center gap-2">
            <i class="bi bi-download"></i> {{ exporting() ? ('HR.EMPLOYEES.LIST.EXPORTING' | translate) : ('HR.EMPLOYEES.LIST.EXPORT' | translate) }}
          </button>

          <button (click)="addEmployee()" 
            class="h-[36px] bg-blue-600 hover:bg-blue-700 text-white px-4 rounded-lg shadow-md hover:shadow-lg transition-all flex items-center gap-2 font-semibold text-xs active:scale-95">
            <i class="bi bi-plus-lg"></i> {{ 'HR.EMPLOYEES.LIST.ADD_NEW' | translate }}
          </button>
        </div>
      </div>

      <!-- Filters & Stats Bar -->
      <div class="px-6 py-3 bg-white border-b border-gray-100 flex items-center gap-4 overflow-x-auto">
        <!-- Dept Filter -->
        <select [(ngModel)]="filter.departmentId" (ngModelChange)="loadEmployees()" 
          class="text-xs border-gray-200 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 py-1.5 pl-2 pr-8 bg-gray-50 text-gray-600 font-medium cursor-pointer">
          <option [ngValue]="undefined">{{ 'HR.EMPLOYEES.LIST.FILTER_ALL_DEPTS' | translate }}</option>
          @for (dept of departments(); track dept.id) {
            <option [ngValue]="dept.id">{{ dept.name }}</option>
          }
        </select>

        <!-- Status Filter -->
        <select [(ngModel)]="filter.status" (ngModelChange)="loadEmployees()" 
          class="text-xs border-gray-200 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 py-1.5 pl-2 pr-8 bg-gray-50 text-gray-600 font-medium cursor-pointer">
          <option value="">{{ 'HR.EMPLOYEES.LIST.FILTER_ALL_STATUS' | translate }}</option>
          <option value="Active">{{ 'HR.EMPLOYEES.PROFILE.STATUS.ACTIVE' | translate }}</option>
          <option value="OnLeave">{{ 'HR.EMPLOYEES.PROFILE.STATUS.ON_LEAVE' | translate }}</option>
          <option value="Probation">{{ 'HR.EMPLOYEES.PROFILE.STATUS.PROBATION' | translate }}</option>
          <option value="Inactive">{{ 'HR.EMPLOYEES.PROFILE.STATUS.INACTIVE' | translate }}</option>
        </select>

        <!-- Inactive Toggle -->
        <label class="flex items-center gap-2 cursor-pointer text-xs font-medium text-gray-600 select-none">
          <input type="checkbox" [(ngModel)]="filter.includeInactive" (ngModelChange)="loadEmployees()" class="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5">
          <span>{{ 'HR.EMPLOYEES.LIST.INCLUDE_INACTIVE' | translate }}</span>
        </label>

        <div class="flex-grow"></div>

        <!-- Stats Pills -->
        <div class="flex items-center gap-3">
          <div class="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md text-[10px] font-bold border border-blue-100 shadow-sm">
             {{ activeCount() }} {{ 'HR.EMPLOYEES.LIST.ACTIVE' | translate }}
          </div>
          <div class="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-md text-[10px] font-bold border border-gray-200">
             {{ result()?.totalCount || 0 }} {{ 'HR.EMPLOYEES.LIST.TOTAL' | translate }}
          </div>
        </div>
      </div>

      <!-- Main Content List -->
      <div class="flex-grow overflow-y-auto p-6">
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden min-h-[400px]">
          @if (loading()) {
            <div class="flex flex-col items-center justify-center p-12 text-gray-400">
              <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
              <p class="text-xs">{{ 'HR.EMPLOYEES.LIST.LOADING' | translate }}</p>
            </div>
          } @else if (!result()?.items?.length) {
            <div class="flex flex-col items-center justify-center p-12 text-center">
              <div class="bg-gray-100 rounded-full p-4 mb-4">
                <i class="bi bi-people text-2xl text-gray-400"></i>
              </div>
              <h3 class="text-sm font-semibold text-gray-900">{{ 'HR.EMPLOYEES.LIST.NO_EMPLOYEES' | translate }}</h3>
              <p class="text-xs text-gray-500 mt-1 max-w-[200px]">
                @if (filter.search || filter.departmentId || filter.status) {
                  {{ 'HR.EMPLOYEES.LIST.NO_EMPLOYEES_HINT_FILTER' | translate }}
                } @else {
                  {{ 'HR.EMPLOYEES.LIST.NO_EMPLOYEES_HINT_NEW' | translate }}
                }
              </p>
              @if (filter.search || filter.departmentId || filter.status) {
                <button (click)="clearFilters()" class="mt-4 text-xs text-blue-600 font-medium hover:text-blue-800">{{ 'HR.EMPLOYEES.LIST.CLEAR_FILTERS' | translate }}</button>
              }
            </div>
          } @else {
            <table class="w-full text-left border-collapse">
              <thead class="bg-gray-50/80 sticky top-0 z-10">
                <tr>
                  <th (click)="toggleSort('code')" class="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700 group">
                    {{ 'HR.EMPLOYEES.LIST.COLUMNS.ID' | translate }} <span class="ml-1 text-[10px] text-gray-400 group-hover:text-gray-600 transition-colors">{{ getSortIcon('code') }}</span>
                  </th>
                  <th (click)="toggleSort('name')" class="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700 group w-1/3">
                    {{ 'HR.EMPLOYEES.LIST.COLUMNS.NAME' | translate }} <span class="ml-1 text-[10px] text-gray-400 group-hover:text-gray-600 transition-colors">{{ getSortIcon('name') }}</span>
                  </th>
                  <th class="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">{{ 'HR.EMPLOYEES.LIST.COLUMNS.DEPARTMENT' | translate }}</th>
                  <th class="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">{{ 'HR.EMPLOYEES.LIST.COLUMNS.JOB_TITLE' | translate }}</th>
                  <th (click)="toggleSort('hiredate')" class="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700 group">
                    {{ 'HR.EMPLOYEES.LIST.COLUMNS.HIRE_DATE' | translate }} <span class="ml-1 text-[10px] text-gray-400 group-hover:text-gray-600 transition-colors">{{ getSortIcon('hiredate') }}</span>
                  </th>
                  <th class="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">{{ 'HR.EMPLOYEES.LIST.COLUMNS.STATUS' | translate }}</th>
                  <th class="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">{{ 'HR.EMPLOYEES.LIST.COLUMNS.ACTIONS' | translate }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                @for (employee of result()!.items; track employee.id) {
                  <tr (click)="viewEmployee(employee)" class="hover:bg-blue-50/30 cursor-pointer transition-colors group" [class.opacity-60]="employee.status === 'Inactive'">
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="font-mono text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{{ employee.employeeCode }}</span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="flex items-center gap-3">
                         <div class="h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-sm" [style.background-color]="getAvatarColor(employee.fullName)">
                           {{ getInitials(employee.fullName) }}
                         </div>
                         <div>
                           <div class="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">{{ employee.fullName }}</div>
                           <div class="text-xs text-gray-500">{{ employee.email }}</div>
                         </div>
                      </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{{ employee.department || '-' }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{{ employee.jobTitle || '-' }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-xs text-gray-500">{{ formatDate(employee.hireDate) }}</td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                        [ngClass]="{
                          'bg-green-100 text-green-700': employee.status === 'Active',
                          'bg-yellow-100 text-yellow-700': employee.status === 'OnLeave',
                          'bg-blue-100 text-blue-700': employee.status === 'Probation',
                          'bg-red-100 text-red-700': employee.status === 'Inactive'
                        }">
                        {{ getStatusLabel(employee.status) | translate }}
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right">
                      <div class="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button (click)="viewEmployee(employee); $event.stopPropagation()" class="p-1.5 text-gray-400 hover:text-blue-600 rounded hover:bg-blue-50 transition-colors" [title]="'COMMON.VIEW_DETAILS' | translate">
                          <i class="bi bi-eye"></i>
                        </button>
                        <button (click)="editEmployee(employee); $event.stopPropagation()" class="p-1.5 text-gray-400 hover:text-indigo-600 rounded hover:bg-indigo-50 transition-colors" [title]="'COMMON.EDIT' | translate">
                          <i class="bi bi-pencil"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          }
          
          <!-- Pagination Footer -->
          @if (result() && result()!.totalPages > 1) {
             <div class="px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between">
               <span class="text-xs text-gray-500">
                 {{ 'HR.EMPLOYEES.LIST.PAGE' | translate }} <span class="font-medium text-gray-900">{{ filter.page }}</span> {{ 'HR.EMPLOYEES.LIST.OF' | translate }} <span class="font-medium text-gray-900">{{ result()!.totalPages }}</span>
               </span>
               <div class="flex items-center gap-2">
                 <button class="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50 text-xs" (click)="goToPage(filter.page! - 1)" [disabled]="filter.page === 1">
                   <i class="bi bi-chevron-left"></i>
                 </button>
                 <button class="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50 text-xs" (click)="goToPage(filter.page! + 1)" [disabled]="filter.page === result()!.totalPages">
                   <i class="bi bi-chevron-right"></i>
                 </button>
               </div>
             </div>
          }
        </div>
      </div>

    </div>
  `,
  styles: [] // Tailwind handles all styles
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
    return this.filter.sortDir === 'asc' ? '↓' : '↑';
  }

  goToPage(page: number): void {
    this.filter.page = page;
    this.loadEmployees();
  }

  getStatusLabel(status: string): string {
    const keyMap: Record<string, string> = {
      'Active': 'HR.EMPLOYEES.PROFILE.STATUS.ACTIVE',
      'OnLeave': 'HR.EMPLOYEES.PROFILE.STATUS.ON_LEAVE',
      'Probation': 'HR.EMPLOYEES.PROFILE.STATUS.PROBATION',
      'Inactive': 'HR.EMPLOYEES.PROFILE.STATUS.INACTIVE'
    };
    return keyMap[status] || status;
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
    // Using simple format, can be replaced with date pipe in template if preferred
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
