import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EmployeeService, EmployeeDetail, EmploymentHistory, EmployeeDocument, EmergencyContact, UpdateEmployeeRequest } from '../../../../core/services/employee.service';
import { DepartmentService, Department } from '../../../../core/services/department.service';
import { ScheduleService, WorkSchedule } from '../../../../core/services/schedule.service';
import { DocumentRequirementService, DocumentRequirement } from '../../../../core/services/document-requirement.service';
import { DocumentStage } from '../../../../core/enums/document-stage.enum';

interface EmergencyContactForm {
  id?: number;
  name: string;
  relationship: string;
  phone: string;
  alternatePhone?: string;
  isPrimary: boolean;
}

@Component({
  selector: 'app-employee-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="profile-container">
      <header class="page-header">
        <button class="btn-back" (click)="goBack()">← Back to Directory</button>
      </header>

      @if (loading()) {
        <div class="loading">Loading employee profile...</div>
      } @else if (employee()) {
        <!-- Profile Header -->
        <div class="profile-header">
          <div class="avatar-section">
            <div class="avatar" [style.background-color]="getAvatarColor(employee()!.fullName)">
              {{ getInitials(employee()!.fullName) }}
            </div>
            <div class="basic-info">
              <h1>{{ employee()!.fullName }}</h1>
              <p class="job-title">{{ employee()!.jobTitle || 'No title' }}</p>
              <span class="employee-code">{{ employee()!.employeeCode }}</span>
              <span class="status-badge" [class]="employee()!.status.toLowerCase()">
                {{ employee()!.status }}
              </span>
            </div>
          </div>
          <div class="actions">
            @if (employee()!.status === 'Active') {
              <button class="btn-secondary" (click)="viewCV()">📄 View CV</button>
              <button class="btn-secondary" (click)="showOffboardModal = true">Offboard</button>
              <button class="btn-primary" (click)="toggleEditMode()">
                {{ editMode ? 'Cancel Edit' : 'Edit Profile' }}
              </button>
            } @else {
              <span class="readonly-notice">⚠️ Read-only (Inactive)</span>
            }
          </div>
        </div>

        <!-- Tabs -->
        <div class="tabs">
          @for (tab of tabs; track tab.id) {
            <button class="tab" 
                    [class.active]="activeTab === tab.id"
                    (click)="activeTab = tab.id">
              {{ tab.label }}
            </button>
          }
        </div>

        <!-- Tab Content -->
        <div class="tab-content">
          <!-- Personal Tab -->
          @if (activeTab === 'personal') {
            @if (editMode) {
              <form (ngSubmit)="savePersonalInfo()">
                <div class="info-grid">
                  <div class="form-group">
                    <label for="fullName">Full Name</label>
                    <input id="fullName" type="text" [(ngModel)]="editForm.fullName" name="fullName">
                  </div>
                  <div class="form-group">
                    <label for="phone">Phone</label>
                    <input id="phone" type="tel" [(ngModel)]="editForm.phone" name="phone">
                  </div>
                  <div class="form-group">
                    <label for="dateOfBirth">Date of Birth</label>
                    <input id="dateOfBirth" type="date" [(ngModel)]="editForm.dateOfBirth" name="dateOfBirth">
                  </div>
                  <div class="form-group">
                    <label for="gender">Gender</label>
                    <select id="gender" [(ngModel)]="editForm.gender" name="gender">
                      <option value="">Select...</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div class="form-group full-width">
                    <label for="address">Address</label>
                    <textarea id="address" [(ngModel)]="editForm.address" name="address" rows="2"></textarea>
                  </div>
                </div>
                <div class="form-actions">
                  <button type="button" class="btn-secondary" (click)="editMode = false">Cancel</button>
                  <button type="submit" class="btn-primary" [disabled]="saving()">
                    {{ saving() ? 'Saving...' : 'Save Changes' }}
                  </button>
                </div>
              </form>
            } @else {
              <div class="info-grid">
                <div class="info-item">
                  <label>Email</label>
                  <span>{{ employee()!.email || '-' }}</span>
                </div>
                <div class="info-item">
                  <label>Phone</label>
                  <span>{{ employee()!.phone || '-' }}</span>
                </div>
                <div class="info-item">
                  <label>Date of Birth</label>
                  <span>{{ employee()!.dateOfBirth || '-' }}</span>
                </div>
                <div class="info-item">
                  <label>Gender</label>
                  <span>{{ employee()!.gender || '-' }}</span>
                </div>
                <div class="info-item full-width">
                  <label>Address</label>
                  <span>{{ employee()!.address || '-' }}</span>
                </div>
              </div>
            }
          }

          <!-- Employment Tab -->
          @if (activeTab === 'employment') {
            @if (editMode) {
              <form (ngSubmit)="saveEmploymentInfo()">
                <div class="info-grid">
                  <div class="form-group">
                    <label for="departmentId">Department</label>
                    <select id="departmentId" [(ngModel)]="editForm.departmentId" name="departmentId">
                      <option [ngValue]="null">Select...</option>
                      @for (dept of departments(); track dept.id) {
                        <option [ngValue]="dept.id">{{ dept.name }}</option>
                      }
                    </select>
                  </div>
                  <div class="form-group">
                    <label for="jobTitle">Job Title</label>
                    <input id="jobTitle" type="text" [(ngModel)]="editForm.jobTitle" name="jobTitle">
                  </div>
                  <div class="form-group">
                    <label for="jobGrade">Job Grade</label>
                    <input id="jobGrade" type="text" [(ngModel)]="editForm.jobGrade" name="jobGrade">
                  </div>
                  <div class="form-group">
                    <label for="employmentType">Employment Type</label>
                    <select id="employmentType" [(ngModel)]="editForm.employmentType" name="employmentType">
                      <option value="FullTime">Full-Time</option>
                      <option value="PartTime">Part-Time</option>
                      <option value="Contract">Contract</option>
                      <option value="Intern">Intern</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label for="workScheduleId">Work Schedule</label>
                    <select id="workScheduleId" [(ngModel)]="editForm.workScheduleId" name="workScheduleId">
                      <option [ngValue]="null">Default</option>
                      @for (schedule of schedules(); track schedule.id) {
                        <option [ngValue]="schedule.id">{{ schedule.name }}</option>
                      }
                    </select>
                  </div>
                  <div class="form-group">
                    <label for="status">Status</label>
                    <select id="status" [(ngModel)]="editForm.status" name="status">
                      <option value="Active">Active</option>
                      <option value="OnLeave">On Leave</option>
                      <option value="Probation">Probation</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>
                <div class="form-actions">
                  <button type="button" class="btn-secondary" (click)="editMode = false">Cancel</button>
                  <button type="submit" class="btn-primary" [disabled]="saving()">
                    {{ saving() ? 'Saving...' : 'Save Changes' }}
                  </button>
                </div>
              </form>
            } @else {
              <div class="info-grid">
                <div class="info-item">
                  <label>Department</label>
                  <span>{{ employee()!.department || '-' }}</span>
                </div>
                <div class="info-item">
                  <label>Job Title</label>
                  <span>{{ employee()!.jobTitle || '-' }}</span>
                </div>
                <div class="info-item">
                  <label>Job Grade</label>
                  <span>{{ employee()!.jobGrade || '-' }}</span>
                </div>
                <div class="info-item">
                  <label>Employment Type</label>
                  <span>{{ employee()!.employmentType }}</span>
                </div>
                <div class="info-item">
                  <label>Hire Date</label>
                  <span>{{ employee()!.hireDate }}</span>
                </div>
                <div class="info-item">
                  <label>Manager</label>
                  <span>{{ employee()!.managerName || '-' }}</span>
                </div>
                <div class="info-item">
                  <label>Work Schedule</label>
                  <span>{{ employee()!.workScheduleName || 'Default' }}</span>
                </div>
                @if (employee()!.terminationDate) {
                  <div class="info-item">
                    <label>Termination Date</label>
                    <span class="terminated">{{ employee()!.terminationDate }}</span>
                  </div>
                }
              </div>
            }
          }

          <!-- Emergency Contacts Tab -->
          @if (activeTab === 'contacts') {
            <div class="contacts-section">
              <div class="section-header">
                <h3>Emergency Contacts</h3>
                <button class="btn-add" (click)="openContactForm()">+ Add Contact</button>
              </div>
              
              @if (employee()!.emergencyContacts?.length) {
                @for (contact of employee()!.emergencyContacts; track contact.id) {
                  <div class="contact-card" [class.primary]="contact.isPrimary">
                    @if (contact.isPrimary) {
                      <span class="primary-badge">Primary</span>
                    }
                    <div class="contact-info">
                      <h4>{{ contact.name }}</h4>
                      <p class="relationship">{{ contact.relationship }}</p>
                      <p class="phone">📞 {{ contact.phone }}</p>
                      @if (contact.alternatePhone) {
                        <p class="phone">📱 {{ contact.alternatePhone }}</p>
                      }
                    </div>
                    <div class="contact-actions">
                      <button class="btn-icon" (click)="editContact(contact)" title="Edit">✏️</button>
                      <button class="btn-icon" (click)="deleteContact(contact)" title="Delete">🗑️</button>
                    </div>
                  </div>
                }
              } @else {
                <p class="empty-state">No emergency contacts added. Maximum 3 contacts allowed.</p>
              }
            </div>

            <!-- Contact Form Modal -->
            @if (showContactForm) {
              <div class="modal-overlay" (click)="closeContactForm()">
                <div class="modal-content" (click)="$event.stopPropagation()">
                  <h2>{{ editingContact ? 'Edit' : 'Add' }} Emergency Contact</h2>
                  <form (ngSubmit)="saveContact()">
                    <div class="form-group">
                      <label for="contactName">Name *</label>
                      <input id="contactName" type="text" [(ngModel)]="contactForm.name" name="contactName" required>
                    </div>
                    <div class="form-group">
                      <label for="relationship">Relationship *</label>
                      <select id="relationship" [(ngModel)]="contactForm.relationship" name="relationship" required>
                        <option value="">Select...</option>
                        <option value="Spouse">Spouse</option>
                        <option value="Parent">Parent</option>
                        <option value="Sibling">Sibling</option>
                        <option value="Child">Child</option>
                        <option value="Friend">Friend</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div class="form-group">
                      <label for="contactPhone">Phone *</label>
                      <input id="contactPhone" type="tel" [(ngModel)]="contactForm.phone" name="contactPhone" required>
                    </div>
                    <div class="form-group">
                      <label for="alternatePhone">Alternate Phone</label>
                      <input id="alternatePhone" type="tel" [(ngModel)]="contactForm.alternatePhone" name="alternatePhone">
                    </div>
                    <div class="form-group checkbox-group">
                      <label class="checkbox-label">
                        <input type="checkbox" [(ngModel)]="contactForm.isPrimary" name="isPrimary">
                        <span class="checkbox-text">Set as Primary Contact</span>
                      </label>
                      <p class="hint">Primary contact will be notified first in emergencies</p>
                    </div>
                    <div class="form-actions">
                      <button type="button" class="btn-secondary" (click)="closeContactForm()">Cancel</button>
                      <button type="submit" class="btn-primary" [disabled]="!contactForm.name || !contactForm.relationship || !contactForm.phone">
                        {{ editingContact ? 'Update' : 'Add' }} Contact
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            }
          }

          <!-- Documents Tab -->
          @if (activeTab === 'documents') {
            <div class="documents-section">
                <!-- Requirements Section -->
                @if (requirements().length > 0) {
                    <div class="requirements-section mb-6">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4">Required Documents</h3>
                        <div class="space-y-4">
                            @for (req of visibleRequirements(); track req.id) {
                                <div class="requirement-card p-4 border rounded-xl bg-gray-50 flex justify-between items-center gap-4">
                                    <div class="flex-1 min-w-0">
                                        <div class="flex items-center gap-2 mb-1">
                                            <span class="font-medium text-gray-900">{{ req.name }}</span>
                                            <span class="text-xs px-2 py-0.5 rounded-full" 
                                                  [class.bg-blue-100]="req.stage === 'Onboarding'" [class.text-blue-800]="req.stage === 'Onboarding'"
                                                  [class.bg-amber-100]="req.stage === 'Offboarding'" [class.text-amber-800]="req.stage === 'Offboarding'">
                                                {{ req.stage }}
                                            </span>
                                            @if (req.isMandatory) {
                                                <span class="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">Required</span>
                                            }
                                        </div>
                                        <p class="text-sm text-gray-500 m-0">{{ req.description || "No description provided." }}</p>
                                    </div>
                                    
                                    <div class="shrink-0">
                                        @if (getRequirementDocument(req.id); as doc) {
                                            <div class="bg-white p-2 rounded border border-green-200 flex items-center gap-2">
                                                <span class="text-green-500 text-lg">✓</span>
                                                <div class="max-w-[150px] overflow-hidden">
                                                    <p class="text-sm font-medium text-gray-900 truncate" [title]="doc.fileName">{{ doc.fileName }}</p>
                                                    <p class="text-xs text-gray-500">{{ doc.uploadedAt }}</p>
                                                </div>
                                                <a [href]="doc.downloadUrl" class="text-sm text-indigo-600 hover:underline" download>Download</a>
                                                <button (click)="deleteDocument(doc)" class="text-gray-400 hover:text-red-500 px-1">🗑️</button>
                                            </div>
                                        } @else {
                                            <div class="flex items-center gap-3">
                                                @if (req.hasTemplate) {
                                                     <button (click)="downloadTemplate(req)" class="text-xs flex items-center gap-1 text-indigo-600 hover:text-indigo-800">
                                                        <span>⬇️ Template</span>
                                                    </button>
                                                }
                                                <input type="file" [id]="'req-upload-' + req.id" (change)="onRequirementUpload($event, req.id)" class="hidden" accept=".pdf,.docx,.jpg,.png">
                                                <label [for]="'req-upload-' + req.id" class="cursor-pointer px-3 py-1.5 text-xs font-medium bg-white border border-gray-300 rounded hover:bg-gray-50 text-gray-700 whitespace-nowrap">
                                                    Upload Document
                                                </label>
                                            </div>
                                        }
                                    </div>
                                </div>
                            }
                        </div>
                    </div>
                }

              @if (editMode) {
                <div class="upload-section mt-8">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Upload Additional Documents</h3>
                    <div class="document-upload-area" 
                         (dragover)="onDragOver($event)" 
                         (dragleave)="onDragLeave($event)"
                         (drop)="onDrop($event)"
                         [class.drag-over]="isDragOver">
                      <input type="file" id="fileInput" (change)="onFileSelect($event)" multiple hidden
                             accept=".pdf,.jpg,.jpeg,.png,.doc,.docx">
                      <label for="fileInput" class="upload-label">
                        <span class="upload-icon">📄</span>
                        <span class="upload-text">Drag files here or click to browse</span>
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
                        
                        <div class="upload-actions">
                            <button class="btn-primary" (click)="uploadDocuments()" [disabled]="uploading()">
                                {{ uploading() ? 'Uploading...' : 'Upload Selected Documents' }}
                            </button>
                        </div>
                      </div>
                    }
                </div>
                <hr class="divider">
              }
                
               <!-- Other Documents List (Excluding required ones that are already shown above?? or show all?) -->
               <!-- Requirement says "See which documents are missing". So above list shows requirement status. -->
               <!-- Below list shows "Additional / Unlinked" documents. -->
               
              <h3 class="text-lg font-semibold text-gray-800 mb-4 mt-8">Other Documents</h3>
              @if (getAdditionalDocuments().length) {
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    @for (doc of getAdditionalDocuments(); track doc.id) {
                      <div class="document-card">
                        <span class="doc-icon">📄</span>
                        <div class="doc-info">
                          <span class="doc-name">{{ doc.fileName }}</span>
                          <span class="doc-type">{{ doc.documentType }}</span>
                        </div>
                        <span class="doc-date">{{ doc.uploadedAt }}</span>
                        <a [href]="doc.downloadUrl" class="btn-download" download>Download</a>
                        <button class="btn-icon" (click)="deleteDocument(doc)" title="Delete">🗑️</button>
                      </div>
                    }
                </div>
              } @else {
                <p class="empty-state">No additional documents.</p>
              }
            </div>
          }

          <!-- History Tab -->
          @if (activeTab === 'history') {
            <div class="history-section">
              @if (history().length) {
                <div class="timeline">
                  @for (entry of history(); track entry.id) {
                    <div class="timeline-item">
                      <div class="timeline-marker" [class]="getTimelineClass(entry.changeType)"></div>
                      <div class="timeline-content">
                        <span class="change-type" [class]="getTimelineClass(entry.changeType)">{{ entry.changeType }}</span>
                        <span class="effective-date">{{ entry.effectiveDate }}</span>
                        <div class="change-details">
                          @if (entry.newJobTitle || entry.previousJobTitle) {
                            <p>Title: {{ entry.previousJobTitle || '-' }} → {{ entry.newJobTitle || '-' }}</p>
                          }
                          @if (entry.newDepartment || entry.previousDepartment) {
                            <p>Dept: {{ entry.previousDepartment || '-' }} → {{ entry.newDepartment || '-' }}</p>
                          }
                          @if (entry.newStatus && entry.previousStatus) {
                            <p>Status: {{ entry.previousStatus }} → {{ entry.newStatus }}</p>
                          }
                          @if (entry.notes) {
                            <p class="notes">{{ entry.notes }}</p>
                          }
                          @if (entry.createdBy) {
                            <p class="created-by">by {{ entry.createdBy }}</p>
                          }
                        </div>
                      </div>
                    </div>
                  }
                </div>
              } @else {
                <p class="empty-state">No employment history.</p>
              }
            </div>
          }
        </div>

        <!-- Offboard Modal -->
        @if (showOffboardModal) {
          <div class="modal-overlay" (click)="showOffboardModal = false">
            <div class="modal-content" (click)="$event.stopPropagation()">
              <h2>Offboard Employee</h2>
              <form (ngSubmit)="confirmOffboard()">
                <div class="form-group">
                  <label for="separationType">Separation Type *</label>
                  <select id="separationType" [(ngModel)]="offboardForm.separationType" name="separationType" required>
                    <option value="">Select...</option>
                    <option value="Resignation">Resignation</option>
                    <option value="Termination">Termination</option>
                    <option value="Retirement">Retirement</option>
                    <option value="End of Contract">End of Contract</option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="lastWorkingDay">Last Working Day *</label>
                  <input id="lastWorkingDay" type="date" [(ngModel)]="offboardForm.lastWorkingDay" name="lastWorkingDay" required>
                </div>
                <div class="form-group">
                  <label for="offboardNotes">Notes</label>
                  <textarea id="offboardNotes" [(ngModel)]="offboardForm.notes" name="offboardNotes" rows="3"></textarea>
                </div>
                <div class="form-actions">
                  <button type="button" class="btn-secondary" (click)="showOffboardModal = false">Cancel</button>
                  <button type="submit" class="btn-danger" [disabled]="!offboardForm.separationType || !offboardForm.lastWorkingDay">
                    Confirm Offboarding
                  </button>
                </div>
              </form>
            </div>
          </div>
        }
      } @else {
        <div class="not-found">Employee not found</div>
      }

      @if (error()) {
        <div class="error-toast">{{ error() }}</div>
      }
    </div>
  `,
  styles: [`
    .profile-container {
      padding: 24px;
      max-width: 1000px;
      margin: 0 auto;
    }

    .btn-back {
      background: none;
      border: none;
      color: #6366f1;
      cursor: pointer;
      font-size: 14px;
      margin-bottom: 24px;
    }

    .profile-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      background: white;
      border-radius: 16px;
      padding: 32px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      margin-bottom: 24px;
    }

    .avatar-section {
      display: flex;
      gap: 24px;
    }

    .avatar {
      width: 100px;
      height: 100px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
      font-size: 36px;
    }

    .basic-info h1 {
      margin: 0;
      font-size: 28px;
      color: #1e293b;
    }

    .job-title {
      color: #64748b;
      margin: 4px 0 12px;
    }

    .employee-code {
      font-family: monospace;
      font-size: 13px;
      color: #6366f1;
      background: #eef2ff;
      padding: 4px 8px;
      border-radius: 4px;
      margin-right: 12px;
    }

    .status-badge {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
    }

    .status-badge.active { background: #dcfce7; color: #166534; }
    .status-badge.inactive { background: #fee2e2; color: #991b1b; }
    .status-badge.onleave { background: #fef3c7; color: #92400e; }
    .status-badge.probation { background: #e0f2fe; color: #0369a1; }

    .actions {
      display: flex;
      gap: 12px;
    }

    .btn-primary, .btn-secondary, .btn-danger, .btn-add {
      padding: 12px 24px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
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

    .btn-danger {
      background: #dc2626;
      color: white;
    }

    .btn-add {
      background: #e0e7ff;
      color: #4f46e5;
      padding: 8px 16px;
      font-size: 14px;
    }

    .tabs {
      display: flex;
      gap: 4px;
      margin-bottom: 24px;
      background: white;
      border-radius: 12px;
      padding: 4px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }

    .tab {
      padding: 12px 24px;
      background: none;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      color: #64748b;
      transition: all 0.2s;
    }

    .tab.active {
      background: #6366f1;
      color: white;
    }

    .tab-content {
      background: white;
      border-radius: 16px;
      padding: 32px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .section-header h3 {
      margin: 0;
      color: #1e293b;
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 24px;
    }

    .info-item, .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .info-item.full-width, .form-group.full-width {
      grid-column: 1 / -1;
    }

    .info-item label, .form-group label {
      font-size: 12px;
      color: #64748b;
      text-transform: uppercase;
      font-weight: 500;
    }

    .info-item span {
      font-size: 16px;
      color: #1e293b;
    }

    .form-group input,
    .form-group select,
    .form-group textarea {
      padding: 12px;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 14px;
    }

    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {
      outline: none;
      border-color: #6366f1;
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
    }

    .form-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      margin-top: 24px;
      padding-top: 24px;
      border-top: 1px solid #e2e8f0;
    }

    .terminated {
      color: #dc2626;
    }

    .contact-card {
      background: #f8fafc;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 12px;
      position: relative;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }

    .contact-card.primary {
      border: 2px solid #6366f1;
      background: #f5f3ff;
    }

    .primary-badge {
      position: absolute;
      top: 12px;
      right: 60px;
      background: #6366f1;
      color: white;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 11px;
    }

    .contact-info h4 {
      margin: 0 0 4px;
      color: #1e293b;
    }

    .relationship {
      color: #64748b;
      margin: 0 0 12px;
      font-size: 13px;
    }

    .phone {
      margin: 4px 0;
      color: #374151;
    }

    .contact-actions {
      display: flex;
      gap: 4px;
    }

    .btn-icon {
      background: none;
      border: none;
      cursor: pointer;
      padding: 6px;
      font-size: 16px;
      opacity: 0.6;
    }

    .btn-icon:hover {
      opacity: 1;
    }

    .checkbox-group {
      margin-top: 8px;
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
    }

    .checkbox-label input {
      width: 18px;
      height: 18px;
    }

    .checkbox-text {
      font-size: 14px;
      color: #1e293b;
      text-transform: none;
    }

    .hint {
      font-size: 12px;
      color: #94a3b8;
      margin-top: 4px;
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

    .modal-content h2 {
      margin: 0 0 24px;
      color: #1e293b;
    }

    /* Upload Styles */
    .upload-section {
        margin-bottom: 32px;
    }

    .document-upload-area {
      border: 2px dashed #d1d5db;
      border-radius: 12px;
      padding: 32px;
      text-align: center;
      transition: all 0.2s;
      cursor: pointer;
      background: #f8fafc;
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

    .upload-icon { font-size: 32px; }
    .upload-text { font-size: 15px; color: #374151; font-weight: 500; }
    .upload-hint { font-size: 12px; color: #94a3b8; }

    .file-list {
      margin-top: 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .file-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 12px;
      background: #f1f5f9;
      border-radius: 8px;
    }

    .file-name { flex: 1; font-weight: 500; color: #1e293b; font-size: 14px; }
    .file-size { color: #64748b; font-size: 12px; }
    .file-type-select { padding: 4px 8px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 12px; }

    .upload-actions {
        margin-top: 16px;
        display: flex;
        justify-content: flex-end;
    }

    .divider {
        margin: 24px 0;
        border: none;
        border-top: 1px solid #e2e8f0;
    }

    .document-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px;
      background: #f8fafc;
      border-radius: 8px;
      margin-bottom: 8px;
    }

    .doc-icon { font-size: 24px; }
    .doc-info { flex: 1; }
    .doc-name { display: block; font-weight: 500; color: #1e293b; }
    .doc-type { font-size: 12px; color: #64748b; }
    .doc-date { color: #94a3b8; font-size: 12px; }

    .btn-download {
      padding: 8px 16px;
      background: #e0e7ff;
      color: #4f46e5;
      border-radius: 6px;
      text-decoration: none;
      font-size: 13px;
    }

    .timeline {
      position: relative;
      padding-left: 8px;
    }

    .timeline-item {
      position: relative;
      padding-bottom: 24px;
      padding-left: 32px;
      border-left: 2px solid #e2e8f0;
      margin-left: 8px;
    }

    .timeline-marker {
      position: absolute;
      left: -9px;
      width: 16px;
      height: 16px;
      background: #6366f1;
      border-radius: 50%;
      border: 3px solid white;
    }

    .timeline-marker.hired { background: #10b981; }
    .timeline-marker.transfer { background: #f59e0b; }
    .timeline-marker.titlechange { background: #6366f1; }
    .timeline-marker.terminated { background: #dc2626; }
    .timeline-marker.statuschange { background: #8b5cf6; }

    .change-type {
      font-weight: 600;
      color: #1e293b;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 12px;
    }

    .change-type.hired { background: #dcfce7; color: #166534; }
    .change-type.transfer { background: #fef3c7; color: #92400e; }
    .change-type.titlechange { background: #eef2ff; color: #4f46e5; }
    .change-type.terminated { background: #fee2e2; color: #991b1b; }
    .change-type.statuschange { background: #f3e8ff; color: #7c3aed; }

    .effective-date {
      margin-left: 12px;
      font-size: 12px;
      color: #64748b;
    }

    .change-details {
      margin-top: 8px;
      font-size: 14px;
      color: #64748b;
    }

    .change-details p {
      margin: 4px 0;
    }

    .notes {
      font-style: italic;
    }

    .created-by {
      font-size: 12px;
      color: #94a3b8;
    }

    .empty-state, .loading, .not-found {
      text-align: center;
      padding: 48px;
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
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    }

    .readonly-notice {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 10px 16px;
      background: #fef3c7;
      color: #92400e;
      border-radius: 8px;
      font-weight: 500;
      font-size: 13px;
    }
  `]
})
export class EmployeeProfileComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly employeeService = inject(EmployeeService);
  private readonly departmentService = inject(DepartmentService);
  private readonly scheduleService = inject(ScheduleService);
  private readonly documentRequirementService = inject(DocumentRequirementService);

  employee = signal<EmployeeDetail | null>(null);
  history = signal<EmploymentHistory[]>([]);
  documents = signal<EmployeeDocument[]>([]);
  requirements = signal<DocumentRequirement[]>([]);
  departments = signal<Department[]>([]);
  schedules = signal<WorkSchedule[]>([]);
  loading = signal(true);
  saving = signal(false);
  error = signal<string>('');

  editMode = false;
  showOffboardModal = false;
  showContactForm = false;
  editingContact: EmergencyContact | null = null;

  tabs = [
    { id: 'personal', label: 'Personal' },
    { id: 'employment', label: 'Employment' },
    { id: 'contacts', label: 'Emergency Contacts' },
    { id: 'documents', label: 'Documents' },
    { id: 'history', label: 'History' }
  ];

  activeTab = 'personal';

  editForm: UpdateEmployeeRequest = {};
  contactForm: EmergencyContactForm = {
    name: '',
    relationship: '',
    phone: '',
    alternatePhone: '',
    isPrimary: false
  };
  offboardForm = {
    separationType: '',
    lastWorkingDay: '',
    notes: ''
  };

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadEmployee(parseInt(id));
      this.loadDepartments();
      this.loadSchedules();
    }
  }

  loadEmployee(id: number): void {
    this.loading.set(true);
    this.employeeService.getById(id).subscribe({
      next: (emp) => {
        this.employee.set(emp);
        this.populateEditForm(emp);
        this.loading.set(false);
        this.loadHistory(id);
        this.loadDocuments(id);
      },
      error: () => this.loading.set(false)
    });
  }

  loadHistory(id: number): void {
    this.employeeService.getHistory(id).subscribe({
      next: (h) => this.history.set(h)
    });
  }

  loadDocuments(id: number): void {
    this.employeeService.getDocuments(id).subscribe({
      next: (d) => this.documents.set(d)
    });
    // Load all requirements (both onboarding and offboarding to show status)
    this.documentRequirementService.getAll(undefined, false).subscribe({
      next: (r) => this.requirements.set(r)
    });
  }

  loadDepartments(): void {
    this.departmentService.getAll().subscribe({
      next: (d) => this.departments.set(d)
    });
  }

  loadSchedules(): void {
    this.scheduleService.getAll().subscribe({
      next: (s) => this.schedules.set(s)
    });
  }

  populateEditForm(emp: EmployeeDetail): void {
    this.editForm = {
      fullName: emp.fullName,
      phone: emp.phone || '',
      dateOfBirth: emp.dateOfBirth || '',
      gender: emp.gender || '',
      address: emp.address || '',
      departmentId: emp.departmentId,
      jobTitle: emp.jobTitle || '',
      jobGrade: emp.jobGrade || '',
      employmentType: emp.employmentType,
      status: emp.status,
      workScheduleId: emp.workScheduleId
    };
  }

  toggleEditMode(): void {
    this.editMode = !this.editMode;
    if (this.editMode && this.employee()) {
      this.populateEditForm(this.employee()!);
    }
  }

  savePersonalInfo(): void {
    if (!this.employee()) return;
    this.saving.set(true);
    this.employeeService.update(this.employee()!.id, {
      fullName: this.editForm.fullName,
      phone: this.editForm.phone,
      dateOfBirth: this.editForm.dateOfBirth,
      gender: this.editForm.gender,
      address: this.editForm.address
    }).subscribe({
      next: () => {
        this.loadEmployee(this.employee()!.id);
        this.editMode = false;
        this.saving.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to save');
        this.saving.set(false);
        setTimeout(() => this.error.set(''), 3000);
      }
    });
  }

  saveEmploymentInfo(): void {
    if (!this.employee()) return;
    this.saving.set(true);
    this.employeeService.update(this.employee()!.id, {
      departmentId: this.editForm.departmentId,
      jobTitle: this.editForm.jobTitle,
      jobGrade: this.editForm.jobGrade,
      employmentType: this.editForm.employmentType,
      status: this.editForm.status,
      workScheduleId: this.editForm.workScheduleId
    }).subscribe({
      next: () => {
        this.loadEmployee(this.employee()!.id);
        this.editMode = false;
        this.saving.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to save');
        this.saving.set(false);
        setTimeout(() => this.error.set(''), 3000);
      }
    });
  }

  // Emergency Contact Management
  openContactForm(contact?: EmergencyContact): void {
    if (contact) {
      this.editingContact = contact;
      this.contactForm = {
        id: contact.id,
        name: contact.name,
        relationship: contact.relationship,
        phone: contact.phone,
        alternatePhone: contact.alternatePhone || '',
        isPrimary: contact.isPrimary
      };
    } else {
      this.editingContact = null;
      this.contactForm = {
        name: '',
        relationship: '',
        phone: '',
        alternatePhone: '',
        isPrimary: false
      };
    }
    this.showContactForm = true;
  }

  editContact(contact: EmergencyContact): void {
    this.openContactForm(contact);
  }

  closeContactForm(): void {
    this.showContactForm = false;
    this.editingContact = null;
  }

  saveContact(): void {
    if (!this.employee()) return;

    if (this.editingContact && this.editingContact.id) {
      this.employeeService.updateEmergencyContact(
        this.employee()!.id,
        this.editingContact.id,
        this.contactForm
      ).subscribe({
        next: () => {
          this.loadEmployee(this.employee()!.id);
          this.closeContactForm();
        },
        error: (err) => {
          this.error.set(err.error?.message || 'Failed to update contact');
          setTimeout(() => this.error.set(''), 3000);
        }
      });
    } else {
      this.employeeService.addEmergencyContact(this.employee()!.id, this.contactForm).subscribe({
        next: () => {
          this.loadEmployee(this.employee()!.id);
          this.closeContactForm();
        },
        error: (err) => {
          this.error.set(err.error?.message || 'Failed to add contact');
          setTimeout(() => this.error.set(''), 3000);
        }
      });
    }
  }

  deleteContact(contact: EmergencyContact): void {
    if (!contact.id || !confirm(`Delete contact "${contact.name}"?`)) return;

    this.employeeService.deleteEmergencyContact(this.employee()!.id, contact.id).subscribe({
      next: () => this.loadEmployee(this.employee()!.id),
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to delete contact');
        setTimeout(() => this.error.set(''), 3000);
      }
    });
  }

  deleteDocument(doc: EmployeeDocument): void {
    if (!confirm(`Delete document "${doc.fileName}"?`)) return;

    this.employeeService.deleteDocument(this.employee()!.id, doc.id).subscribe({
      next: () => this.loadDocuments(this.employee()!.id),
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to delete document');
        setTimeout(() => this.error.set(''), 3000);
      }
    });
  }

  confirmOffboard(): void {
    if (!this.employee()) return;

    // Validate Mandatory Offboarding Documents
    const missingOffboardingDocs = this.requirements().filter(r =>
      r.stage === 'Offboarding' &&
      r.isMandatory &&
      !this.getRequirementDocument(r.id)
    );

    if (missingOffboardingDocs.length > 0) {
      const missingNames = missingOffboardingDocs.map(r => r.name).join(', ');
      this.error.set(`Cannot offboard: Missing mandatory documents: ${missingNames}`);
      setTimeout(() => this.error.set(''), 5000);
      return;
    }

    this.employeeService.offboard(this.employee()!.id, {
      separationType: this.offboardForm.separationType,
      lastWorkingDay: this.offboardForm.lastWorkingDay,
      notes: this.offboardForm.notes
    }).subscribe({
      next: () => {
        this.showOffboardModal = false;
        this.loadEmployee(this.employee()!.id);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to offboard employee');
        setTimeout(() => this.error.set(''), 3000);
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/app/hr/employees']);
  }

  viewCV(): void {
    const id = this.employee()?.id;
    if (id) {
      this.router.navigate(['/app/hr/employees', id, 'cv']);
    }
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  }

  getAvatarColor(name: string): string {
    const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#f97316', '#10b981', '#06b6d4'];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  }

  // File Upload Logic
  selectedFiles: File[] = [];
  fileTypes: string[] = [];
  isDragOver = false;
  uploading = signal(false);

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
        setTimeout(() => this.error.set(''), 3000);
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

  async uploadDocuments(): Promise<void> {
    if (!this.employee() || this.selectedFiles.length === 0) return;

    this.uploading.set(true);
    let successCount = 0;

    for (let i = 0; i < this.selectedFiles.length; i++) {
      try {
        await this.employeeService.uploadDocument(
          this.employee()!.id,
          this.selectedFiles[i],
          this.fileTypes[i]
        ).toPromise();
        successCount++;
      } catch (e) {
        console.error('Failed to upload document:', e);
        this.error.set(`Failed to upload ${this.selectedFiles[i].name}`);
        setTimeout(() => this.error.set(''), 3000);
      }
    }

    this.uploading.set(false);
    this.selectedFiles = [];
    this.fileTypes = [];
    this.loadDocuments(this.employee()!.id);

    if (successCount > 0) {
      // Optional: show success message
    }
  }

  getTimelineClass(changeType: string): string {
    return changeType.toLowerCase().replace(/\s/g, '');
  }

  // Requirement Helpers
  visibleRequirements(): DocumentRequirement[] {
    const emp = this.employee();
    if (!emp) return [];

    return this.requirements().filter(req => {
      // If employee is Active, hide Offboarding requirements
      if (emp.status === 'Active' && req.stage === 'Offboarding') {
        return false;
      }
      return true;
    });
  }

  getRequirementDocument(reqId: number): EmployeeDocument | undefined {
    return this.documents().find(d => d.documentRequirementId === reqId);
  }

  getAdditionalDocuments(): EmployeeDocument[] {
    return this.documents().filter(d => !d.documentRequirementId);
  }

  onRequirementUpload(event: any, reqId: number) {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert('File exceeds 10MB limit');
      return;
    }

    this.employeeService.uploadDocument(
      this.employee()!.id,
      file,
      'Other', // Type
      undefined, // Expiry
      undefined, // Notes
      reqId // Requirement ID
    ).subscribe({
      next: () => {
        this.loadDocuments(this.employee()!.id);
      },
      error: (err) => {
        console.error('Upload failed', err);
        this.error.set('Failed to upload document');
      }
    });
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
}
