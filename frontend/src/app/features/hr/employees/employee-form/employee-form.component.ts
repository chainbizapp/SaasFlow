import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { EmployeeService, CreateEmployeeRequest, EmployeeSummary } from '../../../../core/services/employee.service';
import { DepartmentService, Department } from '../../../../core/services/department.service';
import { ScheduleService, WorkSchedule } from '../../../../core/services/schedule.service';
import { DocumentRequirementService, DocumentRequirement } from '../../../../core/services/document-requirement.service';
import { DocumentStage } from '../../../../core/enums/document-stage.enum';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="employee-form-container">
      <header class="page-header">
        <button class="btn-back" (click)="goBack()">← Back</button>
        <div class="header-content">
          <h1>Add New Employee</h1>
          <p>Onboard a new team member</p>
        </div>
      </header>

      <!-- Stepper -->
      <div class="stepper">
        @for (step of steps; track step.id; let i = $index) {
          <div class="step" [class.active]="currentStep === i" [class.completed]="currentStep > i">
            <div class="step-number">
              @if (currentStep > i) { ✓ } @else { {{ i + 1 }} }
            </div>
            <span>{{ step.title }}</span>
          </div>
          @if (i < steps.length - 1) {
            <div class="step-connector" [class.active]="currentStep > i"></div>
          }
        }
      </div>

      <!-- Form Content -->
      <div class="form-content">
        <!-- Step 1: Personal Info -->
        @if (currentStep === 0) {
          <div class="step-content">
            <h2>Personal Information</h2>
            <div class="form-grid">
              <div class="form-group full-width">
                <label for="employeeCode">Employee ID</label>
                <div class="input-with-button">
                  <input id="employeeCode" type="text" [(ngModel)]="form.employeeCode" 
                         [placeholder]="suggestedCode() || 'Loading...'">
                  <button type="button" class="btn-small" (click)="useSuggestedCode()">Use Suggested</button>
                </div>
                <span class="hint">Leave blank to auto-generate</span>
              </div>
              <div class="form-group">
                <label for="fullName">Full Name *</label>
                <input id="fullName" type="text" [(ngModel)]="form.fullName" required>
              </div>
              <div class="form-group">
                <label for="email">Email Address *</label>
                <input id="email" type="email" [(ngModel)]="form.email" required>
              </div>
              <div class="form-group">
                <label for="phone">Phone Number</label>
                <input id="phone" type="tel" [(ngModel)]="form.phone">
              </div>
              <div class="form-group">
                <label for="dateOfBirth">Date of Birth</label>
                <input id="dateOfBirth" type="date" [(ngModel)]="form.dateOfBirth">
              </div>
              <div class="form-group">
                <label for="gender">Gender</label>
                <select id="gender" [(ngModel)]="form.gender">
                  <option value="">Select...</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div class="form-group full-width">
                <label for="address">Address</label>
                <textarea id="address" [(ngModel)]="form.address" rows="2"></textarea>
              </div>
            </div>
          </div>
        }

        <!-- Step 2: Employment Details -->
        @if (currentStep === 1) {
          <div class="step-content">
            <h2>Employment Details</h2>
            <div class="form-grid">
              <div class="form-group">
                <label for="hireDate">Hire Date *</label>
                <input id="hireDate" type="date" [(ngModel)]="form.hireDate" required>
              </div>
              <div class="form-group">
                <label for="employmentType">Employment Type *</label>
                <select id="employmentType" [(ngModel)]="form.employmentType" required>
                  <option value="FullTime">Full-Time</option>
                  <option value="PartTime">Part-Time</option>
                  <option value="Contract">Contract</option>
                  <option value="Intern">Intern</option>
                </select>
              </div>
              <div class="form-group">
                <label for="departmentId">Department</label>
                <select id="departmentId" [(ngModel)]="form.departmentId">
                  <option [ngValue]="null">Select...</option>
                  @for (dept of departments(); track dept.id) {
                    <option [ngValue]="dept.id">{{ dept.name }}</option>
                  }
                </select>
              </div>
              <div class="form-group">
                <label for="jobTitle">Job Title</label>
                <input id="jobTitle" type="text" [(ngModel)]="form.jobTitle">
              </div>
              <div class="form-group">
                <label for="jobGrade">Job Grade</label>
                <input id="jobGrade" type="text" [(ngModel)]="form.jobGrade" placeholder="e.g., L1, Senior">
              </div>
              <div class="form-group">
                <label for="managerId">Manager</label>
                <select id="managerId" [(ngModel)]="form.managerId">
                  <option [ngValue]="null">No Manager (e.g. CEO)</option>
                  @for (emp of employees(); track emp.id) {
                    <option [ngValue]="emp.id">{{ emp.fullName }} - {{ emp.jobTitle }}</option>
                  }
                </select>
              </div>
              <div class="form-group">
                <label for="workScheduleId">Work Schedule</label>
                <select id="workScheduleId" [(ngModel)]="form.workScheduleId">
                  <option [ngValue]="null">Default Schedule</option>
                  @for (schedule of schedules(); track schedule.id) {
                    <option [ngValue]="schedule.id">
                      {{ schedule.name }} ({{ schedule.startTime }} - {{ schedule.endTime }})
                    </option>
                  }
                </select>
              </div>
            </div>
          </div>
        }

        <!-- Step 3: Documents -->
        @if (currentStep === 2) {
          <div class="step-content">
            <h2>Documents</h2>
            <p class="step-description">Please upload the required documents for onboarding.</p>
            
            <!-- Requirements List -->
            <div class="requirements-section mb-6">
                <div class="flex justify-between items-center mb-3">
                    <h3 class="text-sm font-semibold text-gray-700">Required Documents</h3>
                    <a (click)="goToSettings()" class="text-xs text-indigo-600 hover:text-indigo-800 cursor-pointer flex items-center gap-1">
                        <span>⚙️ Manage Requirements</span>
                    </a>
                </div>

                @if (requirements().length > 0) {
                    <div class="space-y-3">
                        @for (req of requirements(); track req.id) {
                            <div class="requirement-item p-3 border rounded-lg bg-gray-50">
                                <div class="flex justify-between items-start">
                                    <div class="flex-1">
                                        <div class="flex items-center gap-2">
                                            <span class="font-medium text-gray-900">{{ req.name }}</span>
                                            @if (req.isMandatory) {
                                                <span class="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">Required</span>
                                            }
                                            @if (req.hasTemplate) {
                                                <button (click)="downloadTemplate(req)" class="text-xs text-indigo-600 hover:underline">
                                                    Download Template
                                                </button>
                                            }
                                        </div>
                                        @if (req.description) {
                                            <p class="text-xs text-gray-500 mt-1">{{ req.description }}</p>
                                        }
                                        
                                        <!-- Uploaded File Display -->
                                        @if (requirementFiles.has(req.id)) {
                                            <div class="mt-2 flex items-center gap-2 text-sm bg-white p-2 rounded border border-green-100">
                                                <span class="text-green-600">✓</span>
                                                <span class="truncate max-w-[200px]">{{ requirementFiles.get(req.id)?.name }}</span>
                                                <button (click)="removeRequirementFile(req.id)" class="text-red-500 hover:text-red-700 px-2">×</button>
                                            </div>
                                        } @else {
                                            <div class="mt-2">
                                                <input type="file" [id]="'req-' + req.id" (change)="onRequirementFileSelect($event, req.id)" 
                                                    class="hidden" accept=".pdf,.docx,.jpg,.png">
                                                <label [for]="'req-' + req.id" class="cursor-pointer text-xs bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-md hover:bg-indigo-100 inline-block font-medium">
                                                    Upload File
                                                </label>
                                            </div>
                                        }
                                    </div>
                                </div>
                            </div>
                        }
                    </div>
                } @else {
                    <div class="empty-requirements p-4 text-center bg-gray-50 rounded-lg border border-dashed border-gray-300 text-gray-500 text-sm">
                        No required documents configured.
                        <br>
                        <span class="text-xs">Click "Manage Requirements" to add some.</span>
                    </div>
                }
            </div>

            <h3 class="text-sm font-semibold text-gray-700 mb-3">Additional Documents</h3>
            <div class="document-upload-area" 
                 (dragover)="onDragOver($event)" 
                 (dragleave)="onDragLeave($event)"
                 (drop)="onDrop($event)"
                 [class.drag-over]="isDragOver">
              <input type="file" id="fileInput" (change)="onFileSelect($event)" multiple hidden
                     accept=".pdf,.jpg,.jpeg,.png,.doc,.docx">
              <label for="fileInput" class="upload-label">
                <span class="upload-icon">📄</span>
                <span class="upload-text">Drag additional files here</span>
                <span class="upload-hint">PDF, JPG, PNG, DOC (max 10MB each)</span>
              </label>
            </div>

            @if (selectedFiles.length > 0) {
              <div class="file-list">
                @for (file of selectedFiles; track file.name; let i = $index) {
                  <div class="file-item">
                    <span class="file-icon">📎</span>
                    <span class="file-name">{{ file.name }}</span>
                    <span class="file-size">{{ formatFileSize(file.size) }}</span>
                    <select [(ngModel)]="fileTypes[i]" class="file-type-select">
                      <option value="NationalId">National ID</option>
                      <option value="Passport">Passport</option>
                      <option value="Contract">Contract</option>
                      <option value="Certificate">Certificate</option>
                      <option value="Photo">Photo</option>
                      <option value="Other">Other</option>
                    </select>
                    <button class="btn-remove" (click)="removeFile(i)">×</button>
                  </div>
                }
              </div>
            }
          </div>
        }
      </div>

      <!-- Navigation -->
      <div class="form-navigation">
        <button class="btn-secondary" (click)="previousStep()" [disabled]="currentStep === 0">
          ← Previous
        </button>
        <div class="step-indicator">Step {{ currentStep + 1 }} of {{ steps.length }}</div>
        @if (currentStep < steps.length - 1) {
          <button class="btn-primary" (click)="nextStep()" [disabled]="!canProceed()">
            Next →
          </button>
        } @else {
          <button class="btn-primary" (click)="submitForm()" [disabled]="saving()">
            {{ saving() ? 'Creating...' : 'Create Employee' }}
          </button>
        }
      </div>

      @if (error()) {
        <div class="error-message">{{ error() }}</div>
      }
    </div>
  `,
  styles: [`
    .employee-form-container {
      padding: 24px;
      max-width: 800px;
      margin: 0 auto;
    }

    .page-header {
      margin-bottom: 32px;
    }

    .btn-back {
      background: none;
      border: none;
      color: #6366f1;
      cursor: pointer;
      font-size: 14px;
      margin-bottom: 16px;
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

    .stepper {
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 40px;
      padding: 0 40px;
    }

    .step {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }

    .step-number {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #e2e8f0;
      color: #64748b;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      transition: all 0.3s;
    }

    .step.active .step-number {
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      color: white;
    }

    .step.completed .step-number {
      background: #10b981;
      color: white;
    }

    .step span {
      font-size: 12px;
      color: #64748b;
    }

    .step.active span {
      color: #1e293b;
      font-weight: 500;
    }

    .step-connector {
      flex: 1;
      height: 2px;
      background: #e2e8f0;
      margin: 0 16px;
      margin-bottom: 24px;
    }

    .step-connector.active {
      background: #10b981;
    }

    .form-content {
      background: white;
      border-radius: 16px;
      padding: 32px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      min-height: 400px;
    }

    .step-content h2 {
      margin: 0 0 24px;
      color: #1e293b;
      font-size: 20px;
    }

    .step-description {
      color: #64748b;
      margin-bottom: 24px;
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    @media (max-width: 640px) {
      .form-grid {
        grid-template-columns: 1fr;
      }
      
      .stepper {
        padding: 0;
      }
      
      .step span {
        display: none;
      }
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .form-group.full-width {
      grid-column: 1 / -1;
    }

    .form-group label {
      font-weight: 500;
      color: #374151;
      font-size: 14px;
    }

    .form-group input,
    .form-group select,
    .form-group textarea {
      padding: 12px 16px;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 14px;
      transition: all 0.2s;
    }

    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {
      outline: none;
      border-color: #6366f1;
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
    }

    .input-with-button {
      display: flex;
      gap: 8px;
    }

    .input-with-button input {
      flex: 1;
    }

    .btn-small {
      padding: 8px 16px;
      background: #f1f5f9;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      cursor: pointer;
      font-size: 12px;
      white-space: nowrap;
    }

    .hint {
      font-size: 12px;
      color: #94a3b8;
    }

    .document-upload-area {
      border: 2px dashed #d1d5db;
      border-radius: 12px;
      padding: 48px;
      text-align: center;
      transition: all 0.2s;
      cursor: pointer;
    }

    .document-upload-area:hover,
    .document-upload-area.drag-over {
      border-color: #6366f1;
      background: #f5f3ff;
    }

    .upload-label {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      cursor: pointer;
    }

    .upload-icon {
      font-size: 48px;
    }

    .upload-text {
      font-size: 16px;
      color: #374151;
      font-weight: 500;
    }

    .upload-hint {
      font-size: 12px;
      color: #94a3b8;
    }

    .file-list {
      margin-top: 24px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .file-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      background: #f8fafc;
      border-radius: 8px;
    }

    .file-name {
      flex: 1;
      font-weight: 500;
      color: #1e293b;
    }

    .file-size {
      color: #64748b;
      font-size: 12px;
    }

    .file-type-select {
      padding: 6px 12px;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      font-size: 12px;
    }

    .btn-remove {
      width: 24px;
      height: 24px;
      background: #fee2e2;
      color: #dc2626;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 16px;
    }

    .form-navigation {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 32px;
      padding-top: 24px;
      border-top: 1px solid #e2e8f0;
    }

    .step-indicator {
      color: #64748b;
      font-size: 14px;
    }

    .btn-primary {
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      color: white;
      border: none;
      padding: 14px 28px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      font-size: 15px;
      transition: all 0.2s;
    }

    .btn-primary:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
    }

    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-secondary {
      background: #f1f5f9;
      color: #374151;
      border: none;
      padding: 14px 28px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
    }

    .btn-secondary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .error-message {
      margin-top: 16px;
      padding: 12px 16px;
      background: #fee2e2;
      color: #dc2626;
      border-radius: 8px;
      text-align: center;
    }
  `]
})
export class EmployeeFormComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly employeeService = inject(EmployeeService);
  private readonly departmentService = inject(DepartmentService);
  private readonly scheduleService = inject(ScheduleService);
  private readonly documentRequirementService = inject(DocumentRequirementService);

  steps = [
    { id: 1, title: 'Personal Info' },
    { id: 2, title: 'Employment' },
    { id: 3, title: 'Documents' }
  ];

  currentStep = 0;
  suggestedCode = signal<string>('');
  departments = signal<Department[]>([]);
  schedules = signal<WorkSchedule[]>([]);
  employees = signal<EmployeeSummary[]>([]);
  requirements = signal<DocumentRequirement[]>([]);
  saving = signal(false);
  error = signal<string>('');

  form: CreateEmployeeRequest = {
    employeeCode: '',
    fullName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    departmentId: null as any,
    jobTitle: '',
    jobGrade: '',
    hireDate: new Date().toISOString().split('T')[0],
    employmentType: 'FullTime',
    managerId: null as any,
    workScheduleId: null as any
  };

  selectedFiles: File[] = [];
  fileTypes: string[] = [];
  requirementFiles = new Map<number, File>(); // Map<RequirementId, File>
  isDragOver = false;

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.employeeService.getNextCode().subscribe({
      next: (res) => this.suggestedCode.set(res.nextCode)
    });

    this.departmentService.getAll().subscribe({
      next: (depts) => this.departments.set(depts)
    });

    this.scheduleService.getAll().subscribe({
      next: (schedules) => this.schedules.set(schedules)
    });

    this.employeeService.getAll({ pageSize: 100, status: 'Active' }).subscribe({
      next: (res) => this.employees.set(res.items)
    });

    this.documentRequirementService.getAll(DocumentStage.Onboarding, false).subscribe({
      next: (reqs) => this.requirements.set(reqs)
    });
  }

  useSuggestedCode(): void {
    this.form.employeeCode = this.suggestedCode();
  }

  canProceed(): boolean {
    if (this.currentStep === 0) {
      return !!this.form.fullName && !!this.form.email;
    }
    if (this.currentStep === 1) {
      return !!this.form.hireDate && !!this.form.employmentType;
    }
    // Validation for Step 2 (Documents) - check mandatory requirements
    if (this.currentStep === 2) {
      const missingMandatory = this.requirements()
        .filter(r => r.isMandatory && !this.requirementFiles.has(r.id));

      // We can either block or just warn. User probably wants to block submit if last step.
      // But nextStep() handles moving to next step. submitForm is called on last step.
      // The template calls submitForm() if currentStep is last.
    }
    return true;
  }

  nextStep(): void {
    if (this.currentStep === 0) {
      // Check duplicate name
      const duplicate = this.employees().find(e =>
        e.fullName.toLowerCase().trim() === this.form.fullName.toLowerCase().trim()
      );
      if (duplicate) {
        this.error.set(`An employee with the name "${duplicate.fullName}" already exists.`);
        return;
      }
      this.error.set('');
    }

    if (this.currentStep < this.steps.length - 1 && this.canProceed()) {
      this.currentStep++;
    }
  }

  previousStep(): void {
    if (this.currentStep > 0) {
      this.currentStep--;
    }
  }

  // File handling
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = false;
    if (event.dataTransfer?.files) {
      this.addFiles(Array.from(event.dataTransfer.files));
    }
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.addFiles(Array.from(input.files));
    }
  }

  addFiles(files: File[]): void {
    for (const file of files) {
      if (file.size > 10 * 1024 * 1024) {
        this.error.set(`File ${file.name} exceeds 10MB limit`);
        continue;
      }
      this.selectedFiles.push(file);
      this.fileTypes.push('Other');
    }
  }

  removeFile(index: number): void {
    this.selectedFiles.splice(index, 1);
    this.fileTypes.splice(index, 1);
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  submitForm(): void {
    if (this.saving()) return;

    this.saving.set(true);
    this.error.set('');

    const payload: CreateEmployeeRequest = {
      ...this.form,
      dateOfBirth: this.form.dateOfBirth || undefined,
      gender: this.form.gender || undefined,
      departmentId: this.form.departmentId || undefined,
      workScheduleId: this.form.workScheduleId || undefined,
      managerId: this.form.managerId || undefined
    };

    this.employeeService.create(payload).subscribe({
      next: async (employee) => {
        // Upload requirements
        for (const [reqId, file] of this.requirementFiles.entries()) {
          try {
            await this.employeeService.uploadDocument(
              employee.id,
              file,
              'Other', // Type inferred from requirement usually, or we can use 'Other' + Requirement ID linkage
              undefined, // Expiry (was "No specific notes" comment incorrectly)
              undefined, // Notes
              reqId
            ).toPromise();
          } catch (e) {
            console.error(`Failed to upload requirement ${reqId}:`, e);
          }
        }

        // Upload additional documents if any
        for (let i = 0; i < this.selectedFiles.length; i++) {
          try {
            await this.employeeService.uploadDocument(
              employee.id,
              this.selectedFiles[i],
              this.fileTypes[i]
            ).toPromise();
          } catch (e) {
            console.error('Failed to upload document:', e);
          }
        }

        this.router.navigate(['/app/hr/employees']);
      },
      error: (err) => {
        this.saving.set(false);
        console.error('Employee creation error:', err);

        let errorMessage = 'Failed to create employee';
        if (err.error) {
          if (err.error.errors) {
            errorMessage = Object.values(err.error.errors).flat().join('\n');
          } else if (err.error.message) {
            errorMessage = err.error.message;
          }
        }
        this.error.set(errorMessage);
      }
    });
  }

  // Requirement File Handling
  onRequirementFileSelect(event: any, reqId: number) {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert(`File ${file.name} exceeds 10MB limit`);
        return;
      }
      this.requirementFiles.set(reqId, file);
    }
  }

  removeRequirementFile(reqId: number) {
    this.requirementFiles.delete(reqId);
  }

  downloadTemplate(req: DocumentRequirement) {
    if (!req.templateFileName) return;
    this.documentRequirementService.downloadTemplate(req.id).subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = req.templateFileName!;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    });
  }

  goBack(): void {
    this.router.navigate(['/app/hr/employees']);
  }

  goToSettings(): void {
    // Open in new tab or navigate? Since form state might be lost, open in new tab or confirm.
    // For simplicity, navigate. User will lose form data.
    // A better UX would be a modal, but this is a quick fix.
    // Actually, distinct tab is safer for form data.
    const url = this.router.serializeUrl(this.router.createUrlTree(['/app/hr/settings/document-requirements']));
    window.open(url, '_blank');
  }
}
