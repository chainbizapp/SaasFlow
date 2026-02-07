import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DepartmentService, Department, DepartmentDetail, CreateDepartmentRequest } from '../../../../core/services/department.service';
import { forkJoin, of, Observable, switchMap } from 'rxjs';

@Component({
  selector: 'app-department-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="department-container">
      <header class="page-header">
        <div class="header-content">
          <h1>Department Management</h1>
          <p>Manage organizational structure and departments</p>
        </div>
        <button class="btn-primary" (click)="showCreateForm = true">
          <span class="icon">+</span> Add Department
        </button>
      </header>

      <!-- Create/Edit Form Modal -->
      @if (showCreateForm) {
        <div class="modal-overlay" (click)="closeForm()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <h2>{{ editingDepartment ? 'Edit' : 'Create' }} Department</h2>
            <form (ngSubmit)="saveDepartment()">
              <div class="form-group">
                <label for="name">Name *</label>
                <input id="name" type="text" [(ngModel)]="formData.name" name="name" required>
              </div>
              <div class="form-group">
                <label for="code">Code</label>
                <input id="code" type="text" [(ngModel)]="formData.code" name="code" placeholder="e.g., ENG, HR">
              </div>
              <div class="form-group">
                <label for="parentId">Parent Department</label>
                <select id="parentId" [(ngModel)]="formData.parentId" name="parentId">
                  <option [ngValue]="null">-- Root Level --</option>
                  @for (dept of departments(); track dept.id) {
                    @if (!editingDepartment || dept.id !== editingDepartment.id) {
                      <option [ngValue]="dept.id">{{ dept.name }}</option>
                    }
                  }
                </select>
              </div>
              <div class="form-group">
                <label for="description">Description</label>
                <textarea id="description" [(ngModel)]="formData.description" name="description" rows="3"></textarea>
              </div>
              <div class="form-actions">
                <button type="button" class="btn-secondary" (click)="closeForm()">Cancel</button>
                <button type="submit" class="btn-primary" [disabled]="!formData.name">Save</button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Department List -->
      <div class="department-list">
        @if (loading()) {
          <div class="loading">Loading departments...</div>
        } @else if (departments().length === 0) {
          <div class="empty-state">
            <p>No departments found. Create your first department to get started.</p>
          </div>
        } @else {
          <table class="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Code</th>
                <th>Level</th>
                <th>Employees</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (dept of departments(); track dept.id) {
                <tr [class.inactive]="!dept.isActive">
                  <td>
                    <span [style.paddingLeft.px]="dept.level * 20">
                      @if (dept.level > 0) { ↳ }
                      {{ dept.name }}
                    </span>
                  </td>
                  <td>{{ dept.code || '-' }}</td>
                  <td>{{ dept.level }}</td>
                  <td>{{ dept.employeeCount }}</td>
                  <td>
                    <span class="badge" [class.active]="dept.isActive" [class.inactive]="!dept.isActive">
                      {{ dept.isActive ? 'Active' : 'Inactive' }}
                    </span>
                  </td>
                  <td>
                    <button class="btn-icon" (click)="editDepartment(dept)" title="Edit">✏️</button>
                    <button class="btn-icon" (click)="deleteDepartment(dept)" title="Delete" [disabled]="dept.employeeCount > 0">🗑️</button>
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
    .department-container {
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
    
    .page-header h1 {
      font-size: 24px;
      font-weight: 600;
      color: #1e293b;
      margin: 0;
    }
    
    .page-header p {
      color: #64748b;
      margin: 4px 0 0;
    }
    
    .btn-primary {
      background: #2563eb;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    
    .btn-secondary {
      background: white;
      color: #64748b;
      border: 1px solid #e2e8f0;
      padding: 8px 16px;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
    }

    .btn-icon {
      background: none;
      border: none;
      cursor: pointer;
      padding: 4px;
      font-size: 1.1em;
      opacity: 0.7;
    }
    .btn-icon:hover { opacity: 1; }
    .btn-icon:disabled { opacity: 0.3; cursor: not-allowed; }

    /* Modal */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      padding: 24px;
      border-radius: 8px;
      width: 100%;
      max-width: 500px;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
    }
    
    .modal-content h2 {
      margin-top: 0;
      margin-bottom: 20px;
    }

    .form-group {
      margin-bottom: 16px;
    }
    
    .form-group label {
      display: block;
      margin-bottom: 6px;
      font-weight: 500;
      color: #334155;
    }
    
    .form-group input, .form-group select, .form-group textarea {
      width: 100%;
      padding: 8px 12px;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      font-size: 14px;
    }
    
    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 24px;
    }

    /* Table */
    .data-table {
      width: 100%;
      border-collapse: collapse;
      background: white;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 1px 3px 0 rgba(0,0,0,0.1);
    }
    
    .data-table th, .data-table td {
      padding: 12px 16px;
      text-align: left;
      border-bottom: 1px solid #e2e8f0;
    }
    
    .data-table th {
      background: #f8fafc;
      font-weight: 600;
      color: #475569;
    }
    
    .badge {
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
    }
    .badge.active { background: #dcfce7; color: #166534; }
    .badge.inactive { background: #f1f5f9; color: #475569; }
    tr.inactive { opacity: 0.7; }
    
    .loading, .empty-state {
      text-align: center;
      padding: 48px;
      color: #64748b;
    }
  `]
})
export class DepartmentListComponent implements OnInit {
  private readonly departmentService = inject(DepartmentService);

  departments = signal<Department[]>([]);
  loading = signal(true);
  showCreateForm = false;
  editingDepartment: Department | null = null;

  formData: CreateDepartmentRequest = {
    name: '',
    code: undefined,
    parentId: undefined,
    description: undefined
  };

  ngOnInit(): void {
    this.loadDepartments();
  }

  async loadDepartments(): Promise<void> {
    this.loading.set(true);
    this.departmentService.getAll(true).subscribe({
      next: (data) => {
        this.departments.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  editDepartment(dept: Department): void {
    this.loading.set(true);
    this.departmentService.getById(dept.id).subscribe({
      next: (details) => {
        this.editingDepartment = dept;
        this.formData = {
          name: details.name,
          code: details.code,
          parentId: details.parentId,
          description: details.description
        };
        this.showCreateForm = true;
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load department details', err);
        this.loading.set(false);
      }
    });
  }

  saveDepartment(): void {
    if (this.editingDepartment) {
      let moveTask$: Observable<any> = of(null);

      console.log('Saving Department:', {
        formData: this.formData,
        editingDept: this.editingDepartment,
        parentIdChanged: this.formData.parentId !== this.editingDepartment.parentId
      });

      if (this.formData.parentId !== this.editingDepartment.parentId) {
        console.log('Triggering Move to:', this.formData.parentId);
        moveTask$ = this.departmentService.move(this.editingDepartment.id, this.formData.parentId ?? null);
      }

      moveTask$.pipe(
        switchMap(() => this.departmentService.update(this.editingDepartment!.id, {
          name: this.formData.name,
          code: this.formData.code,
          parentId: this.formData.parentId,
          description: this.formData.description
        }))
      ).subscribe({
        next: () => {
          this.closeForm();
          this.loadDepartments();
        },
        error: (err) => {
          console.error('Failed to save department', err);
          this.loading.set(false);
        }
      });

    } else {
      this.departmentService.create(this.formData).subscribe({
        next: () => {
          this.closeForm();
          this.loadDepartments();
        }
      });
    }
  }

  deleteDepartment(dept: Department): void {
    if (confirm(`Are you sure you want to delete "${dept.name}" ? `)) {
      this.departmentService.delete(dept.id).subscribe({
        next: () => this.loadDepartments()
      });
    }
  }

  closeForm(): void {
    this.showCreateForm = false;
    this.editingDepartment = null;
    this.formData = {
      name: '',
      code: undefined,
      parentId: undefined,
      description: undefined
    };
  }
}
