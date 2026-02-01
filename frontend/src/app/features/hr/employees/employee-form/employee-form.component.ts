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
    <div class="h-full flex flex-col bg-gray-50/50">
      
      <!-- Top Bar / Header -->
      <div class="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200 flex-shrink-0">
        <div class="flex items-center gap-4">
           <button (click)="goBack()" class="p-2 -ml-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors">
              <i class="bi bi-arrow-left text-lg"></i>
           </button>
           <div>
              <h1 class="text-xl font-bold text-gray-900 tracking-tight leading-none">Add New Employee</h1>
              <p class="text-xs text-gray-500 mt-1">Onboard a new team member to the organization</p>
           </div>
        </div>
      </div>

      <!-- Stepper Header -->
      <div class="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0">
        <div class="max-w-3xl mx-auto w-full">
            <div class="flex items-center justify-between relative">
                <!-- Connectors Line -->
                <div class="absolute left-0 right-0 top-1/2 h-0.5 bg-gray-100 -z-0"></div>
                
                @for (step of steps; track step.id; let i = $index) {
                   <div class="relative z-10 flex flex-col items-center group cursor-pointer" 
                        [class.pointer-events-none]="i > currentStep"
                        (click)="i < currentStep ? currentStep = i : null">
                      <div class="flex items-center justify-center w-8 h-8 rounded-full border-2 transition-all duration-200 bg-white"
                           [class.border-blue-600]="i === currentStep"
                           [class.text-blue-600]="i === currentStep"
                           [class.border-green-500]="i < currentStep"
                           [class.bg-green-500]="i < currentStep"
                           [class.text-white]="i < currentStep"
                           [class.border-gray-300]="i > currentStep"
                           [class.text-gray-400]="i > currentStep">
                         @if (i < currentStep) {
                            <i class="bi bi-check lg"></i>
                         } @else {
                            <span class="text-sm font-semibold">{{ step.id }}</span>
                         }
                      </div>
                      <span class="absolute top-10 text-xs font-medium whitespace-nowrap transition-colors"
                            [class.text-blue-600]="i === currentStep"
                            [class.text-green-600]="i < currentStep"
                            [class.text-gray-400]="i > currentStep">
                         {{ step.title }}
                      </span>
                   </div>
                }
            </div>
        </div>
      </div>

      <!-- Main Scrollable Content -->
      <div class="flex-grow overflow-y-auto p-6">
         <div class="max-w-3xl mx-auto">
            
            <!-- Error Alert -->
            @if (error()) {
                <div class="mb-6 rounded-lg bg-red-50 p-4 border-l-4 border-red-500 flex items-start gap-3">
                   <i class="bi bi-exclamation-triangle-fill text-red-400 mt-0.5"></i>
                   <div class="flex-1 text-sm text-red-700 whitespace-pre-wrap">{{ error() }}</div>
                </div>
            }

            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-8 min-h-[400px]">
                
                 <!-- STEP 1: PERSONAL INFO -->
                 @if (currentStep === 0) {
                     <div class="space-y-6">
                        <div class="pb-4 border-b border-gray-100">
                           <h2 class="text-lg font-semibold text-gray-900">Personal Information</h2>
                           <p class="text-sm text-gray-500">Basic details about the employee.</p>
                        </div>
                        
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div class="md:col-span-2">
                               <label class="block text-xs font-medium text-gray-700 uppercase mb-1">Employee ID</label>
                               <div class="flex gap-2">
                                  <input type="text" [(ngModel)]="form.employeeCode" [placeholder]="suggestedCode() || 'Loading...'"
                                         class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                                  <button type="button" (click)="useSuggestedCode()" 
                                          class="px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-100 whitespace-nowrap">
                                      Use Suggested
                                  </button>
                               </div>
                               <p class="mt-1 text-xs text-gray-400">Leave blank to auto-generate based on pattern.</p>
                            </div>

                            <div>
                               <label class="block text-xs font-medium text-gray-700 uppercase mb-1">Full Name *</label>
                               <input type="text" [(ngModel)]="form.fullName" required
                                      class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                            </div>

                            <div>
                               <label class="block text-xs font-medium text-gray-700 uppercase mb-1">Email Address *</label>
                               <input type="email" [(ngModel)]="form.email" required
                                      class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                            </div>

                            <div>
                               <label class="block text-xs font-medium text-gray-700 uppercase mb-1">Phone Number</label>
                               <input type="tel" [(ngModel)]="form.phone"
                                      class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                            </div>

                            <div>
                               <label class="block text-xs font-medium text-gray-700 uppercase mb-1">Date of Birth</label>
                               <input type="date" [(ngModel)]="form.dateOfBirth"
                                      class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                            </div>

                            <div>
                               <label class="block text-xs font-medium text-gray-700 uppercase mb-1">Gender</label>
                               <select [(ngModel)]="form.gender" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                                  <option value="">Select...</option>
                                  <option value="Male">Male</option>
                                  <option value="Female">Female</option>
                                  <option value="Other">Other</option>
                               </select>
                            </div>

                            <div class="md:col-span-2">
                               <label class="block text-xs font-medium text-gray-700 uppercase mb-1">Address</label>
                               <textarea [(ngModel)]="form.address" rows="3"
                                         class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"></textarea>
                            </div>
                        </div>
                     </div>
                 }

                 <!-- STEP 2: EMPLOYMENT DETAILS -->
                 @if (currentStep === 1) {
                     <div class="space-y-6">
                        <div class="pb-4 border-b border-gray-100">
                           <h2 class="text-lg font-semibold text-gray-900">Employment Details</h2>
                           <p class="text-sm text-gray-500">Role, department, and schedule information.</p>
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                               <label class="block text-xs font-medium text-gray-700 uppercase mb-1">Hire Date *</label>
                               <input type="date" [(ngModel)]="form.hireDate" required
                                      class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                            </div>

                            <div>
                               <label class="block text-xs font-medium text-gray-700 uppercase mb-1">Employment Type *</label>
                               <select [(ngModel)]="form.employmentType" required class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                                  <option value="FullTime">Full-Time</option>
                                  <option value="PartTime">Part-Time</option>
                                  <option value="Contract">Contract</option>
                                  <option value="Intern">Intern</option>
                               </select>
                            </div>

                            <div>
                               <label class="block text-xs font-medium text-gray-700 uppercase mb-1">Department</label>
                               <select [(ngModel)]="form.departmentId" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                                  <option [ngValue]="null">Select...</option>
                                  @for (dept of departments(); track dept.id) {
                                    <option [ngValue]="dept.id">{{ dept.name }}</option>
                                  }
                               </select>
                            </div>

                            <div>
                               <label class="block text-xs font-medium text-gray-700 uppercase mb-1">Job Title</label>
                               <input type="text" [(ngModel)]="form.jobTitle"
                                      class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                            </div>

                            <div>
                               <label class="block text-xs font-medium text-gray-700 uppercase mb-1">Job Grade</label>
                               <input type="text" [(ngModel)]="form.jobGrade" placeholder="e.g. L1, Senior"
                                      class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                            </div>

                            <div>
                               <label class="block text-xs font-medium text-gray-700 uppercase mb-1">Manager</label>
                               <select [(ngModel)]="form.managerId" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                                  <option [ngValue]="null">No Manager (e.g. CEO)</option>
                                  @for (emp of employees(); track emp.id) {
                                    <option [ngValue]="emp.id">{{ emp.fullName }} - {{ emp.jobTitle }}</option>
                                  }
                               </select>
                            </div>

                            <div class="md:col-span-2">
                               <label class="block text-xs font-medium text-gray-700 uppercase mb-1">Work Schedule</label>
                               <select [(ngModel)]="form.workScheduleId" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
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

                 <!-- STEP 3: DOCUMENTS -->
                 @if (currentStep === 2) {
                     <div class="space-y-6">
                        <div class="pb-4 border-b border-gray-100 flex justify-between items-center">
                           <div>
                               <h2 class="text-lg font-semibold text-gray-900">Documents</h2>
                               <p class="text-sm text-gray-500">Upload required onboarding documents.</p>
                           </div>
                           <button (click)="goToSettings()" class="text-xs text-blue-600 font-medium hover:text-blue-800 flex items-center gap-1 bg-blue-50 px-3 py-1.5 rounded-lg transition-colors">
                              <i class="bi bi-gear-fill"></i> Manage Requirements
                           </button>
                        </div>

                        <!-- Requirements -->
                        <div class="space-y-4">
                            @if (requirements().length > 0) {
                                @for (req of requirements(); track req.id) {
                                    <div class="p-4 rounded-lg border border-gray-200 bg-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div class="flex-1">
                                            <div class="flex items-center gap-2 mb-1">
                                                <span class="font-semibold text-gray-900 text-sm">{{ req.name }}</span>
                                                @if (req.isMandatory) {
                                                    <span class="text-[10px] font-bold text-red-600 bg-red-50 border border-red-100 px-1.5 py-0.5 rounded">Required</span>
                                                }
                                                @if (req.hasTemplate) {
                                                    <button (click)="downloadTemplate(req)" class="text-[10px] text-indigo-600 font-medium hover:text-indigo-800 flex items-center gap-1">
                                                       <i class="bi bi-download"></i> Template
                                                    </button>
                                                }
                                            </div>
                                            @if (req.description) {
                                                <p class="text-xs text-gray-500">{{ req.description }}</p>
                                            }

                                            <!-- File Status -->
                                            @if (requirementFiles.has(req.id)) {
                                                <div class="mt-2 flex items-center gap-2 bg-white px-3 py-1.5 rounded border border-green-200 shadow-sm w-fit">
                                                    <i class="bi bi-check-circle-fill text-green-500"></i>
                                                    <span class="text-xs font-medium text-gray-700 truncate max-w-[150px]">{{ requirementFiles.get(req.id)?.name }}</span>
                                                    <button (click)="removeRequirementFile(req.id)" class="ml-2 text-gray-400 hover:text-red-500 transition-colors">
                                                        <i class="bi bi-x-circle-fill"></i>
                                                    </button>
                                                </div>
                                            }
                                        </div>

                                        @if (!requirementFiles.has(req.id)) {
                                            <div>
                                                 <input type="file" [id]="'req-' + req.id" (change)="onRequirementFileSelect($event, req.id)" 
                                                    class="hidden" accept=".pdf,.docx,.jpg,.png">
                                                 <label [for]="'req-' + req.id" class="cursor-pointer px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 shadow-sm transition-all flex items-center gap-2">
                                                    <i class="bi bi-upload"></i> Upload
                                                 </label>
                                            </div>
                                        }
                                    </div>
                                }
                            } @else {
                                <div class="text-center p-8 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                                    <p class="text-sm text-gray-500">No specific document requirements configured.</p>
                                </div>
                            }
                        </div>

                        <!-- Additional Files -->
                        <div class="pt-6 border-t border-gray-100">
                           <h3 class="text-sm font-semibold text-gray-900 mb-3">Additional Documents</h3>
                           
                           <div class="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-400 hover:bg-blue-50/10 transition-colors relative"
                                (dragover)="onDragOver($event)" 
                                (dragleave)="onDragLeave($event)"
                                (drop)="onDrop($event)"
                                [class.bg-blue-50]="isDragOver">
                             <input type="file" id="additionalFileInput" (change)="onFileSelect($event)" multiple hidden accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" class="absolute inset-0 w-full h-full cursor-pointer opacity-0 z-10">
                             <i class="bi bi-folder-plus text-3xl text-gray-300 mb-2 block"></i>
                             <p class="text-sm font-medium text-gray-900">Drag additional files here</p>
                             <p class="text-xs text-gray-500 mt-1">PDF, JPG, PNG, DOC (max 10MB each)</p>
                           </div>

                           @if (selectedFiles.length > 0) {
                              <div class="mt-4 space-y-2">
                                 @for (file of selectedFiles; track file.name; let i = $index) {
                                    <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                                       <i class="bi bi-file-earmark text-gray-400"></i>
                                       <div class="flex-1 min-w-0">
                                          <p class="text-xs font-medium text-gray-900 truncate">{{ file.name }}</p>
                                          <p class="text-[10px] text-gray-500">{{ formatFileSize(file.size) }}</p>
                                       </div>
                                       <select [(ngModel)]="fileTypes[i]" class="text-xs border-gray-200 rounded py-1 pl-2 pr-6 bg-white focus:ring-blue-500 focus:border-blue-500">
                                          <option value="NationalId">National ID</option>
                                          <option value="Passport">Passport</option>
                                          <option value="Contract">Contract</option>
                                          <option value="Certificate">Certificate</option>
                                          <option value="Photo">Photo</option>
                                          <option value="Other">Other</option>
                                       </select>
                                       <button class="text-gray-400 hover:text-red-500" (click)="removeFile(i)">
                                          <i class="bi bi-x-lg"></i>
                                       </button>
                                    </div>
                                 }
                              </div>
                           }
                        </div>
                     </div>
                 }
            </div>

            <!-- Bottom Navigation -->
            <div class="mt-6 flex items-center justify-between pb-6">
                <button (click)="previousStep()" [disabled]="currentStep === 0"
                        class="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                   Back
                </button>
                
                @if (currentStep < steps.length - 1) {
                  <button (click)="nextStep()" [disabled]="!canProceed()"
                          class="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all">
                     Next Step
                  </button>
                } @else {
                  <button (click)="submitForm()" [disabled]="saving()"
                          class="px-6 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg transition-all flex items-center gap-2">
                     @if (saving()) {
                        <span class="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                        Creating...
                     } @else {
                        <i class="bi bi-check-lg"></i> Create Employee
                     }
                  </button>
                }
            </div>

         </div>
      </div>
      
    </div>
  `,
  styles: [] // Tailwind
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
    // Validation for Step 2 (Documents) - can include check for mandatory
    /*
    if (this.currentStep === 2) {
      // Optional: enforce mandatory docs before submit?
    }
    */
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
              'Other',
              undefined,
              undefined,
              reqId
            ).toPromise(); // Consider switching to lastValueFrom if rxjs version allows, but toPromise is fine for now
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
    const url = this.router.serializeUrl(this.router.createUrlTree(['/app/hr/settings/document-requirements']));
    window.open(url, '_blank');
  }
}
