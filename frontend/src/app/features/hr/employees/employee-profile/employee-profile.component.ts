import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { EmployeeService, EmployeeDetail, EmploymentHistory, EmployeeDocument, EmergencyContact, UpdateEmployeeRequest, TransitionStatusRequest } from '../../../../core/services/employee.service';
import { DepartmentService, Department } from '../../../../core/services/department.service';
import { ScheduleService, WorkSchedule } from '../../../../core/services/schedule.service';
import { DocumentRequirementService, DocumentRequirement } from '../../../../core/services/document-requirement.service';
import { DocumentStage } from '../../../../core/enums/document-stage.enum';
import { TransitionModalComponent } from './transition-modal.component';
import { AuditLogComponent } from './audit-log/audit-log.component';
import { AssetListComponent } from './assets/asset-list.component';
import { ChecklistComponent } from './checklists/checklist.component';
import { CustomFieldService, CustomFieldDefinition, CustomFieldType } from '../../../../core/services/custom-field.service';
import { ConfirmationModalComponent } from '../../../../shared/components/confirmation-modal/confirmation-modal.component';

interface EmergencyContactForm {
  id?: number;
  name: string;
  relationship: string;
  phone: string;
  alternatePhone?: string;
  isPrimary: boolean;
}

import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-employee-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslateModule, TransitionModalComponent, AuditLogComponent, AssetListComponent, ChecklistComponent, ConfirmationModalComponent],
  template: `
    <div class="h-full flex flex-col bg-gray-50/50">
      
      <!-- Top Bar / Header -->
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center px-6 py-4 bg-white border-b border-gray-200 flex-shrink-0 gap-4">
        
        <!-- Left: Back & Title -->
        <div class="flex items-center gap-4">
          <button (click)="goBack()" class="p-2 -ml-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors">
            <i class="bi bi-arrow-left text-lg"></i>
          </button>
          
          @if (employee()) {
            <div class="flex items-center gap-4">
              <div class="h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold text-white shadow-sm" [style.background-color]="getAvatarColor(employee()!.fullName)">
                {{ getInitials(employee()!.fullName) }}
              </div>
              <div>
                <h1 class="text-xl font-bold text-gray-900 tracking-tight leading-none">{{ employee()!.fullName }}</h1>
                <div class="flex items-center gap-2 mt-1">
                  <span class="text-xs text-gray-500">{{ employee()!.jobTitle || ('HR.EMPLOYEES.PROFILE.LABELS.NO_TITLE' | translate) }}</span>
                  <span class="text-xs font-mono text-gray-400 bg-gray-100 px-1.5 rounded">{{ employee()!.employeeCode }}</span>
                  <span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium"
                    [ngClass]="{
                      'bg-green-100 text-green-700': employee()!.status === 'Active',
                      'bg-yellow-100 text-yellow-700': employee()!.status === 'OnLeave',
                      'bg-blue-100 text-blue-700': employee()!.status === 'Probation',
                      'bg-red-100 text-red-700': employee()!.status === 'Inactive'
                    }">
                    {{ employee()!.status }}
                  </span>
                </div>
              </div>
            </div>
          } @else if (loading()) {
            <div class="animate-pulse flex items-center gap-4">
              <div class="rounded-full bg-gray-200 h-10 w-10"></div>
              <div class="h-4 bg-gray-200 rounded w-48"></div>
            </div>
          }
        </div>

        <!-- Right: Actions -->
        <div class="flex items-center gap-3">
          @if (employee()?.status === 'Active') {
            <button class="h-[36px] px-3 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:text-gray-900 hover:border-gray-300 shadow-sm transition-all flex items-center gap-2" (click)="viewCV()">
              <i class="bi bi-file-earmark-person"></i> {{ 'HR.EMPLOYEES.PROFILE.ACTIONS.VIEW_CV' | translate }}
            </button>
            <button class="h-[36px] px-3 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:border-indigo-200 shadow-sm transition-all flex items-center gap-2" (click)="showTransitionModal = true">
              <i class="bi bi-arrow-repeat"></i> {{ 'HR.EMPLOYEES.PROFILE.ACTIONS.CHANGE_STATUS' | translate }}
            </button>
            <button class="h-[36px] px-3 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-red-600 hover:text-red-700 hover:border-red-200 shadow-sm transition-all flex items-center gap-2" (click)="showOffboardModal = true">
              <i class="bi bi-box-arrow-right"></i> {{ 'HR.EMPLOYEES.PROFILE.ACTIONS.OFFBOARD' | translate }}
            </button>
            <button class="h-[36px] bg-blue-600 hover:bg-blue-700 text-white px-4 rounded-lg shadow-md hover:shadow-lg transition-all flex items-center gap-2 font-semibold text-xs active:scale-95" (click)="toggleEditMode()">
              <i class="bi" [class.bi-pencil]="!editMode" [class.bi-x-lg]="editMode"></i> 
              {{ editMode ? ('HR.EMPLOYEES.PROFILE.ACTIONS.CANCEL_EDIT' | translate) : ('HR.EMPLOYEES.PROFILE.ACTIONS.EDIT' | translate) }}
            </button>
          } @else if (employee()?.status === 'Inactive') {
             <span class="px-3 py-1.5 bg-gray-100 text-gray-500 rounded-lg text-xs font-medium border border-gray-200 flex items-center gap-2">
                <i class="bi bi-lock"></i> {{ 'HR.EMPLOYEES.PROFILE.STATUS.READ_ONLY' | translate }}
             </span>
          }
          
          <div class="w-px h-8 bg-gray-200 mx-1"></div>

          <button class="h-[36px] px-3 bg-white border border-red-200 rounded-lg text-xs font-semibold text-red-600 hover:text-red-700 hover:border-red-300 hover:bg-red-50 shadow-sm transition-all flex items-center gap-2" (click)="deleteEmployee()" title="Permanently Delete Employee">
              <i class="bi bi-trash"></i>
          </button>
        </div>
      </div>

      <!-- Navigation Tabs -->
      <div class="flex items-center px-6 border-b border-gray-200 bg-white overflow-x-auto">
         <div class="flex gap-6">
            @for (tab of tabs; track tab.id) {
            <button 
              class="py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap px-1"
              [class.border-blue-600]="activeTab === tab.id"
              [class.text-blue-600]="activeTab === tab.id"
              [class.border-transparent]="activeTab !== tab.id"
              [class.text-gray-500]="activeTab !== tab.id"
              [class.hover:text-gray-700]="activeTab !== tab.id"
              (click)="activeTab = tab.id">
              {{ tab.id === 'assets' ? ('HR.EMPLOYEES.PROFILE.TABS.ASSETS.TITLE' | translate) : ('HR.EMPLOYEES.PROFILE.TABS.' + tab.id.toUpperCase() | translate) }}
            </button>
          }
         </div>
      </div>

      <!-- Scrollable Content -->
      <div class="flex-grow overflow-y-auto p-6">
        <div class="max-w-5xl mx-auto space-y-6">

          <!-- Error Message -->
          @if (error()) {
            <div class="rounded-lg bg-red-50 p-4 border-l-4 border-red-500">
              <div class="flex">
                <div class="flex-shrink-0">
                  <i class="bi bi-exclamation-circle text-red-400"></i>
                </div>
                <div class="ml-3">
                  <p class="text-sm font-medium text-red-800">{{ error() }}</p>
                </div>
              </div>
            </div>
          }
        
          <!-- PERSONAL TAB -->
          @if (activeTab === 'personal' && employee()) {
             <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div class="flex items-center justify-between mb-6">
                   <h2 class="text-lg font-semibold text-gray-900">Personal Information</h2>
                   @if (editMode) { <span class="text-xs text-blue-600 font-medium animate-pulse">Editing Mode Active</span> }
                </div>

                @if (editMode) {
                  <form (ngSubmit)="savePersonalInfo()" class="space-y-8">
                    
                    <!-- Identity -->
                    <div>
                        <h3 class="text-sm font-semibold text-gray-900 border-b pb-2 mb-4">{{ 'HR.EMPLOYEES.PROFILE.SECTIONS.IDENTITY' | translate }}</h3>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div class="space-y-1 col-span-1 md:col-span-2">
                                <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">{{ 'HR.EMPLOYEES.PROFILE.LABELS.FULL_NAME_EN' | translate }}</label>
                                <input type="text" [(ngModel)]="fullNameEn" name="fullNameEn" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                            </div>
                             <div class="space-y-1 col-span-1 md:col-span-2">
                                <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">{{ 'HR.EMPLOYEES.PROFILE.LABELS.FULL_NAME_TH' | translate }}</label>
                                <input type="text" [(ngModel)]="fullNameTh" name="fullNameTh" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                            </div>
                            <div class="space-y-1">
                                <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">{{ 'HR.EMPLOYEES.PROFILE.LABELS.CITIZEN_ID' | translate }}</label>
                                <input type="text" [(ngModel)]="editForm.thaiCitizenId" name="thaiCitizenId" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                            </div>
                             <div class="space-y-1">
                                <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">{{ 'HR.EMPLOYEES.PROFILE.LABELS.PASSPORT' | translate }}</label>
                                <input type="text" [(ngModel)]="editForm.passportNumber" name="passportNumber" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                            </div>
                             <div class="space-y-1">
                                <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">{{ 'HR.EMPLOYEES.PROFILE.LABELS.PASSPORT_EXPIRY' | translate }}</label>
                                <input type="date" [(ngModel)]="editForm.passportExpiry" name="passportExpiry" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                            </div>
                        </div>
                    </div>

                    <!-- Personal Details -->
                    <div>
                        <h3 class="text-sm font-semibold text-gray-900 border-b pb-2 mb-4">{{ 'HR.EMPLOYEES.PROFILE.SECTIONS.PERSONAL' | translate }}</h3>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div class="space-y-1">
                                <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">{{ 'HR.EMPLOYEES.PROFILE.LABELS.DOB' | translate }}</label>
                                <input type="date" [(ngModel)]="editForm.dateOfBirth" name="dateOfBirth" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                            </div>
                            <div class="space-y-1">
                                <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">{{ 'HR.EMPLOYEES.PROFILE.LABELS.GENDER' | translate }}</label>
                                <select [(ngModel)]="editForm.gender" name="gender" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                                  <option value="">Select...</option>
                                  <option value="Male">Male</option>
                                  <option value="Female">Female</option>
                                  <option value="Other">Other</option>
                                </select>
                            </div>
                            <div class="space-y-1">
                                <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">{{ 'HR.EMPLOYEES.PROFILE.LABELS.NATIONALITY' | translate }}</label>
                                <input type="text" [(ngModel)]="editForm.nationality" name="nationality" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                            </div>
                            <div class="space-y-1">
                                <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">{{ 'HR.EMPLOYEES.PROFILE.LABELS.MARITAL_STATUS' | translate }}</label>
                                <select [(ngModel)]="editForm.maritalStatus" name="maritalStatus" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                                  <option value="">Select...</option>
                                  <option value="Single">Single</option>
                                  <option value="Married">Married</option>
                                  <option value="Divorced">Divorced</option>
                                  <option value="Widowed">Widowed</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <!-- Contact Info -->
                    <div>
                         <h3 class="text-sm font-semibold text-gray-900 border-b pb-2 mb-4">{{ 'HR.EMPLOYEES.PROFILE.SECTIONS.CONTACT' | translate }}</h3>
                         <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div class="space-y-1">
                                <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">{{ 'HR.EMPLOYEES.PROFILE.LABELS.EMAIL' | translate }}</label>
                                <input type="email" [(ngModel)]="editForm.email" name="email" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                            </div>
                            <div class="space-y-1">
                                <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">{{ 'HR.EMPLOYEES.PROFILE.LABELS.PHONE' | translate }}</label>
                                <input type="tel" [(ngModel)]="editForm.phone" name="phone" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                            </div>
                            <div class="space-y-1 md:col-span-2">
                                <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">{{ 'HR.EMPLOYEES.PROFILE.LABELS.ADDRESS_CURRENT' | translate }}</label>
                                <textarea [(ngModel)]="editForm.address" name="address" rows="2" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"></textarea>
                            </div>
                            <div class="space-y-1 md:col-span-2">
                                <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">{{ 'HR.EMPLOYEES.PROFILE.LABELS.ADDRESS_REGISTERED' | translate }}</label>
                                <textarea [(ngModel)]="editForm.registeredAddress" name="registeredAddress" rows="2" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"></textarea>
                            </div>
                         </div>
                    </div>

                    <!-- Custom Fields -->
                    @if (customFields().length > 0) {
                        <div>
                             <h3 class="text-sm font-semibold text-gray-900 border-b pb-2 mb-4">{{ 'HR.EMPLOYEES.PROFILE.SECTIONS.ADDITIONAL' | translate }}</h3>
                             <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                                @for (field of customFields(); track field.id) {
                                    <div class="space-y-1">
                                        <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">
                                            {{ field.name }}
                                            @if (field.isRequired) { <span class="text-red-500">*</span> }
                                        </label>
                                        
                                        @if (field.fieldType === CustomFieldType.Text || field.fieldType === CustomFieldType.Number) {
                                            <input [type]="field.fieldType === CustomFieldType.Number ? 'number' : 'text'" 
                                                   [value]="getEditCustomValue(field.key)" 
                                                   (input)="setEditCustomValue(field.key, $any($event.target).value)"
                                                   class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                                        } 
                                        @else if (field.fieldType === CustomFieldType.Date) {
                                            <input type="date" 
                                                   [value]="formatDateForInput(getEditCustomValue(field.key))" 
                                                   (input)="setEditCustomValue(field.key, $any($event.target).value)"
                                                   class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                                        }
                                        @else if (field.fieldType === CustomFieldType.Boolean) {
                                            <select [value]="getEditCustomValue(field.key)" 
                                                    (change)="setEditCustomValue(field.key, $any($event.target).value === 'true')"
                                                    class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                                                 <option [value]="true">{{ 'COMMON.YES' | translate }}</option>
                                                 <option [value]="false">{{ 'COMMON.NO' | translate }}</option>
                                            </select>
                                        }
                                        @else if (field.fieldType === CustomFieldType.Dropdown) {
                                            <select [value]="getEditCustomValue(field.key)" 
                                                    (change)="setEditCustomValue(field.key, $any($event.target).value)"
                                                    class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                                                 <option value="">Select...</option>
                                                 @for (opt of parseOptions(field.options); track opt) {
                                                    <option [value]="opt">{{ opt }}</option>
                                                 }
                                            </select>
                                        }
                                    </div>
                                }
                             </div>
                        </div>
                    }

                    <div class="flex justify-end pt-4 border-t border-gray-100">
                      <button type="button" (click)="editMode = false" class="mr-3 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">{{ 'COMMON.CANCEL' | translate }}</button>
                      <button type="submit" [disabled]="saving()" class="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 disabled:opacity-50">
                        {{ saving() ? 'Saving...' : ('HR.EMPLOYEES.PROFILE.ACTIONS.SAVE' | translate) }}
                      </button>
                    </div>
                  </form>
                } @else {
                   <div class="space-y-8">
                      <!-- Identity -->
                      <div>
                        <h3 class="text-sm font-semibold text-gray-900 border-b pb-2 mb-4">{{ 'HR.EMPLOYEES.PROFILE.SECTIONS.IDENTITY' | translate }}</h3>
                        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
                            <div class="col-span-2"><label class="text-xs text-gray-500 uppercase">{{ 'HR.EMPLOYEES.PROFILE.LABELS.FULL_NAME_EN' | translate }}</label><div class="text-sm font-medium">{{ (employee()!.firstNameEn || '') + ' ' + (employee()!.lastNameEn || '') }}</div></div>
                            <div class="col-span-2"><label class="text-xs text-gray-500 uppercase">{{ 'HR.EMPLOYEES.PROFILE.LABELS.FULL_NAME_TH' | translate }}</label><div class="text-sm font-medium">{{ (employee()!.firstNameTh || '') + ' ' + (employee()!.lastNameTh || '') }}</div></div>
                            <div><label class="text-xs text-gray-500 uppercase">{{ 'HR.EMPLOYEES.PROFILE.LABELS.CITIZEN_ID' | translate }}</label><div class="text-sm font-medium">{{ employee()!.thaiCitizenId || '-' }}</div></div>
                            <div><label class="text-xs text-gray-500 uppercase">{{ 'HR.EMPLOYEES.PROFILE.LABELS.PASSPORT' | translate }}</label><div class="text-sm font-medium">{{ employee()!.passportNumber || '-' }}</div></div>
                             <div><label class="text-xs text-gray-500 uppercase">{{ 'HR.EMPLOYEES.PROFILE.LABELS.PASSPORT_EXPIRY' | translate }}</label><div class="text-sm font-medium">{{ employee()!.passportExpiry || '-' }}</div></div>
                        </div>
                      </div>

                       <!-- Personal -->
                      <div>
                        <h3 class="text-sm font-semibold text-gray-900 border-b pb-2 mb-4">{{ 'HR.EMPLOYEES.PROFILE.SECTIONS.PERSONAL' | translate }}</h3>
                        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
                            <div><label class="text-xs text-gray-500 uppercase">{{ 'HR.EMPLOYEES.PROFILE.LABELS.DOB' | translate }}</label><div class="text-sm font-medium">{{ employee()!.dateOfBirth || '-' }}</div></div>
                            <div><label class="text-xs text-gray-500 uppercase">{{ 'HR.EMPLOYEES.PROFILE.LABELS.GENDER' | translate }}</label><div class="text-sm font-medium">{{ employee()!.gender || '-' }}</div></div>
                            <div><label class="text-xs text-gray-500 uppercase">{{ 'HR.EMPLOYEES.PROFILE.LABELS.NATIONALITY' | translate }}</label><div class="text-sm font-medium">{{ employee()!.nationality || '-' }}</div></div>
                            <div><label class="text-xs text-gray-500 uppercase">{{ 'HR.EMPLOYEES.PROFILE.LABELS.MARITAL_STATUS' | translate }}</label><div class="text-sm font-medium">{{ employee()!.maritalStatus || '-' }}</div></div>
                        </div>
                      </div>

                      <!-- Contact -->
                      <div>
                        <h3 class="text-sm font-semibold text-gray-900 border-b pb-2 mb-4">{{ 'HR.EMPLOYEES.PROFILE.SECTIONS.CONTACT' | translate }}</h3>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <div><label class="text-xs text-gray-500 uppercase">{{ 'HR.EMPLOYEES.PROFILE.LABELS.EMAIL' | translate }}</label><div class="text-sm font-medium">{{ employee()!.email || '-' }}</div></div>
                             <div><label class="text-xs text-gray-500 uppercase">{{ 'HR.EMPLOYEES.PROFILE.LABELS.PHONE' | translate }}</label><div class="text-sm font-medium">{{ employee()!.phone || '-' }}</div></div>
                             <div class="md:col-span-2"><label class="text-xs text-gray-500 uppercase">{{ 'HR.EMPLOYEES.PROFILE.LABELS.ADDRESS_CURRENT' | translate }}</label><div class="text-sm font-medium">{{ employee()!.address || '-' }}</div></div>
                             <div class="md:col-span-2"><label class="text-xs text-gray-500 uppercase">{{ 'HR.EMPLOYEES.PROFILE.LABELS.ADDRESS_REGISTERED' | translate }}</label><div class="text-sm font-medium">{{ employee()!.registeredAddress || '-' }}</div></div>
                        </div>
                      </div>

                      <!-- Custom Fields View -->
                      @if (customFields().length > 0) {
                          <div>
                            <h3 class="text-sm font-semibold text-gray-900 border-b pb-2 mb-4">{{ 'HR.EMPLOYEES.PROFILE.SECTIONS.ADDITIONAL' | translate }}</h3>
                            <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
                              @for (field of customFields(); track field.id) {
                                 <div>
                                    <label class="text-xs text-gray-500 uppercase">{{ field.name }}</label>
                                    <div class="text-sm font-medium">
                                        @if (field.fieldType === CustomFieldType.Boolean) {
                                            {{ getCustomValue(field.key) ? ('COMMON.YES' | translate) : ('COMMON.NO' | translate) }}
                                        } @else if (field.fieldType === CustomFieldType.Date) {
                                            {{ getCustomValue(field.key) | date:'mediumDate' }}
                                        } @else {
                                            {{ getCustomValue(field.key) || '-' }}
                                        }
                                    </div>
                                 </div>
                              }
                            </div>
                          </div>
                      }
                   </div>
                }
             </div>
          }

          <!-- EMPLOYMENT TAB -->
          @if (activeTab === 'employment' && employee()) {
             <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
               <div class="flex items-center justify-between mb-6">
                   <h2 class="text-lg font-semibold text-gray-900">{{ 'HR.EMPLOYEES.PROFILE.TABS.EMPLOYMENT' | translate }}</h2>
               </div>

                @if (editMode) {
                  <form (ngSubmit)="saveEmploymentInfo()" class="space-y-6">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div class="space-y-1">
                          <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">{{ 'HR.EMPLOYEES.PROFILE.LABELS.DEPARTMENT' | translate }}</label>
                          <select [(ngModel)]="editForm.departmentId" name="departmentId" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                            <option [ngValue]="null">Select...</option>
                            @for (dept of departments(); track dept.id) {
                              <option [ngValue]="dept.id">{{ dept.name }}</option>
                            }
                          </select>
                       </div>
                       <div class="space-y-1">
                          <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">{{ 'HR.EMPLOYEES.PROFILE.LABELS.JOB_TITLE' | translate }}</label>
                          <input type="text" [(ngModel)]="editForm.jobTitle" name="jobTitle" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                       </div>
                       <div class="space-y-1">
                          <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">{{ 'HR.EMPLOYEES.PROFILE.LABELS.JOB_GRADE' | translate }}</label>
                          <input type="text" [(ngModel)]="editForm.jobGrade" name="jobGrade" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                       </div>
                       <div class="space-y-1">
                          <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">{{ 'HR.EMPLOYEES.PROFILE.LABELS.EMPLOYMENT_TYPE' | translate }}</label>
                          <select [(ngModel)]="editForm.employmentType" name="employmentType" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                             <option value="FullTime">{{ 'HR.EMPLOYEES.PROFILE.EMPLOYMENT_TYPE.FULL_TIME' | translate }}</option>
                             <option value="PartTime">{{ 'HR.EMPLOYEES.PROFILE.EMPLOYMENT_TYPE.PART_TIME' | translate }}</option>
                             <option value="Contract">{{ 'HR.EMPLOYEES.PROFILE.EMPLOYMENT_TYPE.CONTRACT' | translate }}</option>
                             <option value="Intern">{{ 'HR.EMPLOYEES.PROFILE.EMPLOYMENT_TYPE.INTERN' | translate }}</option>
                          </select>
                       </div>
                       <div class="space-y-1">
                          <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">{{ 'HR.EMPLOYEES.PROFILE.LABELS.WORK_SCHEDULE' | translate }}</label>
                          <select [(ngModel)]="editForm.workScheduleId" name="workScheduleId" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                             <option [ngValue]="null">Default</option>
                             @for (schedule of schedules(); track schedule.id) {
                               <option [ngValue]="schedule.id">{{ schedule.name }}</option>
                             }
                          </select>
                       </div>
                       <div class="space-y-1">
                          <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">{{ 'HR.EMPLOYEES.PROFILE.LABELS.STATUS' | translate }}</label>
                          <select [(ngModel)]="editForm.status" name="status" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                             <option value="Active">{{ 'HR.EMPLOYEES.PROFILE.STATUS.ACTIVE' | translate }}</option>
                             <option value="OnLeave">{{ 'HR.EMPLOYEES.PROFILE.STATUS.ON_LEAVE' | translate }}</option>
                             <option value="Probation">{{ 'HR.EMPLOYEES.PROFILE.STATUS.PROBATION' | translate }}</option>
                             <option value="Inactive">{{ 'HR.EMPLOYEES.PROFILE.STATUS.INACTIVE' | translate }}</option>
                          </select>
                       </div>
                       <div class="space-y-1">
                          <label class="block text-xs font-medium text-gray-700 uppercase tracking-wide">{{ 'HR.EMPLOYEES.PROFILE.LABELS.PROBATION_END' | translate }}</label>
                          <input type="date" [(ngModel)]="editForm.probationEndDate" name="probationEndDate" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                       </div>
                    </div>
                    <div class="flex justify-end pt-4 border-t border-gray-100">
                      <button type="button" (click)="editMode = false" class="mr-3 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">{{ 'COMMON.CANCEL' | translate }}</button>
                      <button type="submit" [disabled]="saving()" class="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 disabled:opacity-50">
                        {{ saving() ? 'Saving...' : ('HR.EMPLOYEES.PROFILE.ACTIONS.SAVE' | translate) }}
                      </button>
                    </div>
                  </form>
                } @else {
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    <div class="border-b border-gray-100 pb-2">
                       <label class="block text-xs font-medium text-gray-500 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.LABELS.DEPARTMENT' | translate }}</label>
                       <div class="text-sm font-medium text-gray-900">{{ employee()!.department || '-' }}</div>
                    </div>
                    <div class="border-b border-gray-100 pb-2">
                       <label class="block text-xs font-medium text-gray-500 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.LABELS.JOB_TITLE' | translate }}</label>
                       <div class="text-sm font-medium text-gray-900">{{ employee()!.jobTitle || '-' }}</div>
                    </div>
                    <div class="border-b border-gray-100 pb-2">
                       <label class="block text-xs font-medium text-gray-500 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.LABELS.JOB_GRADE' | translate }}</label>
                       <div class="text-sm font-medium text-gray-900">{{ employee()!.jobGrade || '-' }}</div>
                    </div>
                    <div class="border-b border-gray-100 pb-2">
                       <label class="block text-xs font-medium text-gray-500 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.LABELS.EMPLOYMENT_TYPE' | translate }}</label>
                       <div class="text-sm font-medium text-gray-900">{{ employee()!.employmentType }}</div>
                    </div>
                     <div class="border-b border-gray-100 pb-2">
                       <label class="block text-xs font-medium text-gray-500 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.LABELS.HIRE_DATE' | translate }}</label>
                       <div class="text-sm font-medium text-gray-900">{{ employee()!.hireDate }}</div>
                    </div>
                     <div class="border-b border-gray-100 pb-2">
                       <label class="block text-xs font-medium text-gray-500 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.LABELS.MANAGER' | translate }}</label>
                       <div class="text-sm font-medium text-gray-900">{{ employee()!.managerName || '-' }}</div>
                    </div>
                     <div class="border-b border-gray-100 pb-2">
                       <label class="block text-xs font-medium text-gray-500 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.LABELS.WORK_SCHEDULE' | translate }}</label>
                       <div class="text-sm font-medium text-gray-900">{{ employee()!.workScheduleName || 'Default' }}</div>
                    </div>
                    @if (employee()!.probationEndDate) {
                       <div class="border-b border-gray-100 pb-2">
                         <label class="block text-xs font-medium text-gray-500 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.LABELS.PROBATION_END' | translate }}</label>
                         <div class="text-sm font-medium text-gray-900">{{ employee()!.probationEndDate }}</div>
                       </div>
                     }
                    @if (employee()!.terminationDate) {
                      <div class="border-b border-red-100 pb-2">
                        <label class="block text-xs font-medium text-red-500 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.LABELS.TERMINATION_DATE' | translate }}</label>
                        <div class="text-sm font-bold text-red-600">{{ employee()!.terminationDate }}</div>
                      </div>
                    }
                  </div>
                }
             </div>
          }

          <!-- CONTACTS TAB -->
          @if (activeTab === 'contacts' && employee()) {
            <div class="space-y-6">
              <div class="flex items-center justify-between">
                 <h2 class="text-lg font-semibold text-gray-900">{{ 'HR.EMPLOYEES.PROFILE.CONTACTS.TITLE' | translate }}</h2>
                 <button (click)="openContactForm()" class="text-sm text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg font-medium hover:bg-blue-100 transition-colors">
                   + {{ 'HR.EMPLOYEES.PROFILE.CONTACTS.ADD' | translate }}
                 </button>
              </div>

               @if (employee()!.emergencyContacts?.length) {
                 <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    @for (contact of employee()!.emergencyContacts; track contact.id) {
                       <div class="bg-white rounded-xl border border-gray-200 p-5 shadow-sm relative group hover:shadow-md transition-shadow" 
                            [class.border-l-4]="contact.isPrimary"
                            [class.border-l-blue-500]="contact.isPrimary">
                          
                          @if (contact.isPrimary) {
                            <span class="absolute top-4 right-4 bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">{{ 'HR.EMPLOYEES.PROFILE.CONTACTS.PRIMARY' | translate }}</span>
                          }

                          <div class="flex items-start justify-between">
                             <div>
                               <h4 class="font-semibold text-gray-900">{{ contact.name }}</h4>
                               <p class="text-xs text-gray-500 uppercase tracking-wide mt-1">{{ contact.relationship }}</p>
                             </div>
                          </div>

                          <div class="mt-4 space-y-2">
                             <div class="flex items-center gap-2 text-sm text-gray-600">
                               <i class="bi bi-telephone text-gray-400"></i> {{ contact.phone }}
                             </div>
                             @if (contact.alternatePhone) {
                               <div class="flex items-center gap-2 text-sm text-gray-600">
                                 <i class="bi bi-phone text-gray-400"></i> {{ contact.alternatePhone }}
                               </div>
                             }
                          </div>

                           <div class="mt-4 pt-3 border-t border-gray-100 flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button (click)="editContact(contact)" class="text-xs text-gray-500 hover:text-blue-600 px-2 py-1 rounded hover:bg-gray-50">Edit</button>
                              <button (click)="deleteContact(contact)" class="text-xs text-red-500 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50">Delete</button>
                           </div>
                       </div>
                    }

                 </div>
               } @else {
                 <div class="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                    <i class="bi bi-person-lines-fill text-3xl text-gray-300 mb-2 block"></i>
                    <p class="text-sm text-gray-500">No emergency contacts added yet.</p>
                 </div>
               }
            </div>

            <!-- Modal for Contact -->
            @if (showContactForm) {
              <div class="fixed inset-0 z-50 overflow-y-auto" role="dialog">
                 <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                    <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" (click)="closeContactForm()"></div>
                    <span class="hidden sm:inline-block sm:align-middle sm:h-screen">&#8203;</span>
                    <div class="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                       <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                          <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">{{ editingContact ? ('HR.EMPLOYEES.PROFILE.CONTACTS.EDIT_TITLE' | translate) : ('HR.EMPLOYEES.PROFILE.CONTACTS.ADD_TITLE' | translate) }}</h3>
                          <form (ngSubmit)="saveContact()" class="space-y-4">
                             <div>
                                <label class="block text-xs font-medium text-gray-700 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.CONTACTS.NAME' | translate }}</label>
                                <input type="text" [(ngModel)]="contactForm.name" name="contactName" required class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm">
                             </div>
                             <div>
                                <label class="block text-xs font-medium text-gray-700 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.CONTACTS.RELATIONSHIP' | translate }}</label>
                                <select [(ngModel)]="contactForm.relationship" name="relationship" required class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm">
                                  <option value="">{{ 'COMMON.SELECT' | translate }}</option>
                                  <option value="Spouse">Spouse</option>
                                  <option value="Parent">Parent</option>
                                  <option value="Sibling">Sibling</option>
                                  <option value="Child">Child</option>
                                  <option value="Friend">Friend</option>
                                  <option value="Other">Other</option>
                                </select>
                             </div>
                             <div class="grid grid-cols-2 gap-4">
                               <div>
                                  <label class="block text-xs font-medium text-gray-700 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.CONTACTS.PHONE' | translate }}</label>
                                  <input type="tel" [(ngModel)]="contactForm.phone" name="contactPhone" required class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm">
                               </div>
                               <div>
                                  <label class="block text-xs font-medium text-gray-700 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.CONTACTS.ALT_PHONE' | translate }}</label>
                                  <input type="tel" [(ngModel)]="contactForm.alternatePhone" name="alternatePhone" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm">
                               </div>
                             </div>
                             <div class="flex items-center mt-2">
                                <input type="checkbox" [(ngModel)]="contactForm.isPrimary" name="isPrimary" id="isPrimary" class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
                                <label for="isPrimary" class="ml-2 block text-sm text-gray-900">{{ 'HR.EMPLOYEES.PROFILE.CONTACTS.IS_PRIMARY' | translate }}</label>
                             </div>
                             <div class="pt-4 flex justify-end gap-3">
                                <button type="button" (click)="closeContactForm()" class="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">{{ 'COMMON.CANCEL' | translate }}</button>
                                <button type="submit" [disabled]="!contactForm.name || !contactForm.relationship || !contactForm.phone" class="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">{{ 'HR.EMPLOYEES.PROFILE.ACTIONS.SAVE' | translate }}</button>
                             </div>
                          </form>
                       </div>
                    </div>
                 </div>
              </div>
            }
          }

          <!-- DOCUMENTS TAB -->
           @if (activeTab === 'documents' && employee()) {
             <div class="space-y-8">
                <!-- Requirements List -->
                @if (requirements().length > 0) {
                   <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                      <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <i class="bi bi-clipboard-check text-blue-500"></i> {{ 'HR.EMPLOYEES.PROFILE.DOCUMENTS.REQUIRED_TITLE' | translate }}
                      </h3>
                      <div class="space-y-3">
                         @for (req of visibleRequirements(); track req.id) {
                            <div class="p-4 rounded-lg border border-gray-200 bg-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:border-blue-200 hover:bg-blue-50/20">
                               <div class="flex-1">
                                  <div class="flex items-center flex-wrap gap-2 mb-1">
                                     <span class="font-medium text-gray-900">{{ req.name }}</span>
                                     <span class="text-[10px] px-2 py-0.5 rounded-full border" 
                                           [class.bg-blue-50]="req.stage === 'Onboarding'" [class.border-blue-100]="req.stage === 'Onboarding'" [class.text-blue-700]="req.stage === 'Onboarding'"
                                           [class.bg-amber-50]="req.stage === 'Offboarding'" [class.border-amber-100]="req.stage === 'Offboarding'" [class.text-amber-700]="req.stage === 'Offboarding'">
                                        {{ req.stage }}
                                     </span>
                                     @if (req.isMandatory) {
                                        <span class="text-[10px] font-bold text-red-600 bg-red-50 border border-red-100 px-1.5 py-0.5 rounded">{{ 'HR.EMPLOYEES.PROFILE.DOCUMENTS.REQUIRED_BADGE' | translate }}</span>
                                     }
                                  </div>
                                  <p class="text-xs text-gray-500">{{ req.description || ('HR.EMPLOYEES.PROFILE.DOCUMENTS.NO_DESC' | translate) }}</p>
                               </div>

                               <div>
                                  @if (getRequirementDocument(req.id); as doc) {
                                     <div class="flex items-center gap-3 bg-white pl-2 pr-3 py-1.5 rounded-lg border border-green-200 shadow-sm">
                                        <i class="bi bi-check-circle-fill text-green-500"></i>
                                        <div class="text-xs">
                                           <p class="font-medium text-gray-900 truncate max-w-[120px]">{{ doc.fileName }}</p>
                                           <p class="text-gray-400 text-[10px]">{{ doc.uploadedAt }}</p>
                                        </div>
                                        <a [href]="doc.downloadUrl" class="text-gray-400 hover:text-blue-600 transition-colors mx-1" download title="Download">
                                           <i class="bi bi-download"></i>
                                        </a>
                                        <button (click)="deleteDocument(doc)" class="text-gray-400 hover:text-red-500 transition-colors" title="Remove">
                                           <i class="bi bi-trash"></i>
                                        </button>
                                     </div>
                                  } @else {
                                     <div class="flex items-center gap-2">
                                        @if (req.hasTemplate) {
                                           <button (click)="downloadTemplate(req)" class="text-xs text-indigo-600 font-medium hover:bg-indigo-50 px-2 py-1.5 rounded transition-colors">
                                              <i class="bi bi-file-earmark-arrow-down"></i> {{ 'HR.EMPLOYEES.PROFILE.DOCUMENTS.TEMPLATE' | translate }}
                                           </button>
                                        }
                                        <input type="file" [id]="'req-upload-' + req.id" (change)="onRequirementUpload($event, req.id)" class="hidden" accept=".pdf,.docx,.jpg,.png">
                                        <label [for]="'req-upload-' + req.id" class="cursor-pointer px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm active:scale-95 transition-all flex items-center gap-2">
                                           <i class="bi bi-upload"></i> {{ 'HR.EMPLOYEES.PROFILE.DOCUMENTS.UPLOAD' | translate }}
                                        </label>
                                     </div>
                                  }
                               </div>
                            </div>
                         }
                      </div>
                   </div>
                }

                <!-- Upload Section -->
                @if (editMode) {
                   <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                      <h3 class="text-lg font-semibold text-gray-900 mb-4">{{ 'HR.EMPLOYEES.PROFILE.DOCUMENTS.UPLOAD_TITLE' | translate }}</h3>
                      <div class="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-400 hover:bg-blue-50/10 transition-colors relative"
                           (dragover)="onDragOver($event)" 
                           (dragleave)="onDragLeave($event)"
                           (drop)="onDrop($event)"
                           [class.bg-blue-50]="isDragOver">
                         <input type="file" id="fileInput" (change)="onFileSelect($event)" multiple hidden accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" class="absolute inset-0 w-full h-full cursor-pointer opacity-0 z-10">
                         <i class="bi bi-cloud-arrow-up text-4xl text-gray-300 mb-2"></i>
                         <p class="text-sm font-medium text-gray-900">{{ 'HR.EMPLOYEES.PROFILE.DOCUMENTS.DRAG_DROP' | translate }}</p>
                         <p class="text-xs text-gray-500 mt-1">{{ 'HR.EMPLOYEES.PROFILE.DOCUMENTS.FORMATS' | translate }}</p>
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
                            <div class="flex justify-end mt-4">
                               <button (click)="uploadDocuments()" [disabled]="uploading()" class="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium shadow-sm hover:bg-blue-700 disabled:opacity-50">
                                 {{ uploading() ? ('HR.EMPLOYEES.PROFILE.DOCUMENTS.UPLOADING' | translate) : ('HR.EMPLOYEES.PROFILE.DOCUMENTS.UPLOAD_SELECTED' | translate) }}
                               </button>
                            </div>
                         </div>
                      }
                   </div>
                }

                <!-- Other Docs -->
                <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                   <div class="flex items-center justify-between mb-4">
                      <h3 class="text-lg font-semibold text-gray-900">{{ 'HR.EMPLOYEES.PROFILE.DOCUMENTS.ADDITIONAL_TITLE' | translate }}</h3>
                      <div class="flex bg-gray-100 p-1 rounded-lg">
                         <button (click)="docFilter = 'Active'" 
                            class="px-3 py-1 text-xs font-medium rounded-md transition-all"
                            [class.bg-white]="docFilter === 'Active'"
                            [class.shadow-sm]="docFilter === 'Active'"
                            [class.text-gray-900]="docFilter === 'Active'"
                            [class.text-gray-500]="docFilter !== 'Active'">
                            {{ 'HR.EMPLOYEES.PROFILE.DOCUMENTS.ACTIVE' | translate }}
                         </button>
                         <button (click)="docFilter = 'Archived'" 
                            class="px-3 py-1 text-xs font-medium rounded-md transition-all"
                            [class.bg-white]="docFilter === 'Archived'"
                            [class.shadow-sm]="docFilter === 'Archived'"
                            [class.text-gray-900]="docFilter === 'Archived'"
                            [class.text-gray-500]="docFilter !== 'Archived'">
                            {{ 'HR.EMPLOYEES.PROFILE.DOCUMENTS.ARCHIVED' | translate }}
                         </button>
                      </div>
                   </div>
                   
                   @if (getFilteredDocuments().length) {
                       <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          @for (doc of getFilteredDocuments(); track doc.id) {
                             <div class="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow relative group">
                                <div class="flex items-start gap-3">
                                   <div class="h-10 w-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500">
                                      <i class="bi bi-file-earmark-text text-xl"></i>
                                   </div>
                                   <div class="flex-1 min-w-0">
                                      <p class="text-sm font-medium text-gray-900 truncate" title="{{ doc.fileName }}">{{ doc.fileName }}</p>
                                      <div class="flex items-center gap-2 mt-1">
                                         <span class="inline-block px-1.5 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-600">{{ doc.documentType }}</span>
                                         @if (doc.status === 'Expired') {
                                             <span class="text-[10px] font-bold text-red-600 bg-red-50 border border-red-100 px-1.5 py-0.5 rounded">{{ 'HR.EMPLOYEES.PROFILE.DOCUMENTS.EXPIRED' | translate }}</span>
                                         }
                                         @if (doc.status === 'Superseded') {
                                             <span class="text-[10px] font-bold text-gray-600 bg-gray-100 border border-gray-200 px-1.5 py-0.5 rounded">{{ 'HR.EMPLOYEES.PROFILE.DOCUMENTS.SUPERSEDED' | translate }}</span>
                                         }
                                      </div>
                                      <p class="text-[10px] text-gray-400 mt-1">{{ doc.uploadedAt }}</p>
                                   </div>
                                </div>
                                <div class="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white pl-2">
                                   <a [href]="doc.downloadUrl" class="p-1.5 text-gray-400 hover:text-blue-600 rounded hover:bg-blue-50" download>
                                      <i class="bi bi-download"></i>
                                   </a>
                                   <button (click)="deleteDocument(doc)" class="p-1.5 text-gray-400 hover:text-red-600 rounded hover:bg-red-50">
                                      <i class="bi bi-trash"></i>
                                   </button>
                                </div>
                             </div>
                          }
                       </div>
                   } @else {
                       <div class="text-center py-8 text-gray-500 border border-dashed border-gray-200 rounded-lg">
                           {{ 'HR.EMPLOYEES.PROFILE.DOCUMENTS.NO_DOCS' | translate: {filter: ('HR.EMPLOYEES.PROFILE.DOCUMENTS.' + docFilter.toUpperCase() | translate)} }}
                       </div>
                   }
                </div>
             </div>
           }

           <!-- ORGANIZATION TAB -->
           @if (activeTab === 'organization' && employee()) {
               <div class="space-y-6">
                   <!-- Reporting Line -->
                   <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                       <h2 class="text-lg font-semibold text-gray-900 mb-6"> {{ 'HR.EMPLOYEES.PROFILE.ORGANIZATION.REPORTING_LINE' | translate }}</h2>
                       <div class="flex items-center gap-4">
                           @if (employee()!.managerName) {
                               <div class="flex items-center gap-4 p-4 rounded-lg bg-indigo-50 border border-indigo-100 w-full sm:w-auto hover:shadow-sm transition-shadow cursor-pointer" 
                                    [routerLink]="['../../', employee()!.managerId, 'profile']">
                                   <div class="h-12 w-12 rounded-full flex items-center justify-center text-sm font-bold text-white shadow-sm ring-2 ring-white" [style.background-color]="getAvatarColor(employee()!.managerName!)">
                                       {{ getInitials(employee()!.managerName!) }}
                                   </div>
                                   <div>
                                       <p class="text-xs text-indigo-500 uppercase font-bold mb-0.5">{{ 'HR.EMPLOYEES.PROFILE.ORGANIZATION.REPORTS_TO' | translate }}</p>
                                       <h3 class="font-bold text-gray-900">{{ employee()!.managerName }}</h3>
                                   </div>
                                   <i class="bi bi-chevron-right text-indigo-300 ml-4"></i>
                               </div>
                           } @else {
                                <div class="p-4 border border-dashed border-gray-300 rounded-lg text-gray-500 italic bg-gray-50 w-full sm:w-auto">
                                   <i class="bi bi-person-x mr-2"></i> {{ 'HR.EMPLOYEES.PROFILE.ORGANIZATION.NO_MANAGER' | translate }}
                                </div>
                           }
                       </div>
                   </div>
   
                   <!-- Direct Reports -->
                    <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                       <h2 class="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
                           {{ 'HR.EMPLOYEES.PROFILE.ORGANIZATION.DIRECT_REPORTS' | translate }} 
                           <span class="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs font-bold">{{ employee()!.directReports?.length || 0 }}</span>
                       </h2>
                        @if (employee()!.directReports?.length) {
                           <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                               @for (report of employee()!.directReports; track report.id) {
                                    <div class="flex items-center gap-3 p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer bg-white group" [routerLink]="['../../', report.id, 'profile']">
                                       <div class="h-10 w-10 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-sm group-hover:ring-2 group-hover:ring-blue-100 transition-all" [style.background-color]="getAvatarColor(report.fullName)">
                                           {{ getInitials(report.fullName) }}
                                        </div>
                                        <div class="flex-1 min-w-0">
                                           <h4 class="font-medium text-gray-900 text-sm truncate group-hover:text-blue-600 transition-colors">{{ report.fullName }}</h4>
                                           <p class="text-xs text-gray-500 truncate">{{ report.jobTitle || ('HR.EMPLOYEES.PROFILE.ORGANIZATION.NO_TITLE' | translate) }}</p>
                                        </div>
                                        <i class="bi bi-chevron-right text-gray-300 group-hover:text-blue-400 opacity-0 group-hover:opacity-100 transition-all"></i>
                                    </div>
                               }
                           </div>
                       } @else {
                           <div class="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                               <i class="bi bi-people text-3xl text-gray-300 mb-2 block"></i>
                               <div class="text-gray-500 italic">{{ 'HR.EMPLOYEES.PROFILE.ORGANIZATION.NO_REPORTS' | translate }}</div>
                           </div>
                       }
                    </div>
               </div>
           }

           <!-- ASSETS TAB -->
           @if (activeTab === 'assets' && employee()) {
               <app-asset-list [employeeId]="employee()!.id"></app-asset-list>
           }

           <!-- CHECKLISTS TAB -->
           @if (activeTab === 'checklists' && employee()) {
               <app-checklist [employeeId]="employee()!.id" [employeeStatus]="employee()!.status"></app-checklist>
           }

           <!-- HISTORY TAB -->
           @if (activeTab === 'history' && employee()) {
              <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                 <h2 class="text-lg font-semibold text-gray-900 mb-6">{{ 'HR.EMPLOYEES.PROFILE.HISTORY.TITLE' | translate }}</h2>
                 
                 @if (history().length) {
                    <div class="relative pl-6 border-l-2 border-gray-100 space-y-8">
                       @for (entry of history(); track entry.id) {
                          <div class="relative">
                             <span class="absolute -left-[31px] top-1 h-4 w-4 rounded-full border-2 border-white ring-1 ring-gray-200"
                                [class.bg-green-500]="entry.changeType === 'Hired'"
                                [class.bg-blue-500]="entry.changeType === 'Promotion'"
                                [class.bg-red-500]="entry.changeType === 'Termination'"
                                [class.bg-gray-400]="!['Hired','Promotion','Termination'].includes(entry.changeType)">
                             </span>
                             <div class="flex flex-col sm:flex-row sm:items-center justify-between mb-1">
                                <span class="text-sm font-bold text-gray-900">{{ entry.changeType }}</span>
                                <span class="text-xs text-gray-500 font-mono bg-gray-50 px-2 py-0.5 rounded">{{ entry.effectiveDate }}</span>
                             </div>
                             
                             <div class="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100 mt-2">
                                @if (entry.newJobTitle || entry.previousJobTitle) {
                                  <div class="flex gap-2 mb-1">
                                     <span class="text-gray-400 w-16 text-xs uppercase">{{ 'HR.EMPLOYEES.PROFILE.HISTORY.LABEL_TITLE' | translate }}</span> 
                                     <span>{{ entry.previousJobTitle || ('HR.EMPLOYEES.PROFILE.HISTORY.NONE' | translate) }} <i class="bi bi-arrow-right text-xs mx-1"></i> <strong>{{ entry.newJobTitle || ('HR.EMPLOYEES.PROFILE.HISTORY.NONE' | translate) }}</strong></span>
                                  </div>
                                }
                                @if (entry.newDepartment || entry.previousDepartment) {
                                  <div class="flex gap-2 mb-1">
                                     <span class="text-gray-400 w-16 text-xs uppercase">{{ 'HR.EMPLOYEES.PROFILE.HISTORY.LABEL_DEPT' | translate }}</span>
                                     <span>{{ entry.previousDepartment || ('HR.EMPLOYEES.PROFILE.HISTORY.NONE' | translate) }} <i class="bi bi-arrow-right text-xs mx-1"></i> <strong>{{ entry.newDepartment || ('HR.EMPLOYEES.PROFILE.HISTORY.NONE' | translate) }}</strong></span>
                                  </div>
                                }
                                @if (entry.newStatus && entry.previousStatus) {
                                  <div class="flex gap-2 mb-1">
                                     <span class="text-gray-400 w-16 text-xs uppercase">{{ 'HR.EMPLOYEES.PROFILE.HISTORY.LABEL_STATUS' | translate }}</span>
                                     <span>{{ entry.previousStatus }} <i class="bi bi-arrow-right text-xs mx-1"></i> <strong>{{ entry.newStatus }}</strong></span>
                                  </div>
                                }
                                
                                @if (entry.notes) {
                                  <div class="mt-2 pt-2 border-t border-gray-200 text-xs italic text-gray-500">"{{ entry.notes }}"</div>
                                }
                                @if (entry.createdBy) {
                                  <div class="mt-1 text-[10px] text-gray-400 text-right">{{ 'HR.EMPLOYEES.PROFILE.HISTORY.UPDATED_BY' | translate }} {{ entry.createdBy }}</div>
                                }
                             </div>
                          </div>
                       }
                    </div>
                 } @else {
                    <div class="text-center py-8 text-gray-500">{{ 'HR.EMPLOYEES.PROFILE.HISTORY.EMPTY' | translate }}</div>
                 }
 
                 <app-audit-log [entityId]="employee()!.id"></app-audit-log>
              </div>
           }

        </div>
      </div>

      <!-- OFFBOARD MODAL -->
       @if (showOffboardModal) {
         <div class="fixed inset-0 z-50 overflow-y-auto">
            <div class="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
               <div class="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" (click)="showOffboardModal = false"></div>
               <span class="hidden sm:inline-block sm:align-middle sm:h-screen">&#8203;</span>
               
               <div class="inline-block overflow-hidden text-left align-bottom transition-all transform bg-white rounded-lg shadow-xl sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                  <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                     <div class="sm:flex sm:items-start">
                        <div class="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                           <i class="bi bi-exclamation-triangle text-red-600"></i>
                        </div>
                        <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                           <h3 class="text-lg leading-6 font-medium text-gray-900">{{ 'HR.EMPLOYEES.PROFILE.OFFBOARD.TITLE' | translate }}</h3>
                           <div class="mt-2">
                              <p class="text-sm text-gray-500 mb-4">{{ 'HR.EMPLOYEES.PROFILE.OFFBOARD.DESCRIPTION' | translate }}</p>
                              
                              <form (ngSubmit)="confirmOffboard()" class="space-y-4">
                                 <div>
                                    <label class="block text-xs font-medium text-gray-700 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.OFFBOARD.SEPARATION_TYPE' | translate }}</label>
                                    <select [(ngModel)]="offboardForm.separationType" name="separationType" required class="block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 text-sm">
                                      <option value="">{{ 'COMMON.SELECT' | translate }}</option>
                                      <option value="Resignation">{{ 'HR.EMPLOYEES.PROFILE.OFFBOARD.TYPES.RESIGNATION' | translate }}</option>
                                      <option value="Termination">{{ 'HR.EMPLOYEES.PROFILE.OFFBOARD.TYPES.TERMINATION' | translate }}</option>
                                      <option value="Retirement">{{ 'HR.EMPLOYEES.PROFILE.OFFBOARD.TYPES.RETIREMENT' | translate }}</option>
                                      <option value="End of Contract">{{ 'HR.EMPLOYEES.PROFILE.OFFBOARD.TYPES.END_OF_CONTRACT' | translate }}</option>
                                    </select>
                                 </div>
                                 <div>
                                    <label class="block text-xs font-medium text-gray-700 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.OFFBOARD.LAST_WORKING_DAY' | translate }}</label>
                                    <input type="date" [(ngModel)]="offboardForm.lastWorkingDay" name="lastWorkingDay" required class="block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 text-sm">
                                 </div>
                                 <div>
                                    <label class="block text-xs font-medium text-gray-700 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.OFFBOARD.NOTES' | translate }}</label>
                                    <textarea [(ngModel)]="offboardForm.notes" name="offboardNotes" rows="3" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 text-sm"></textarea>
                                 </div>

                                 <div class="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                                    <button type="submit" [disabled]="!offboardForm.separationType || !offboardForm.lastWorkingDay" class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50">
                                       {{ 'HR.EMPLOYEES.PROFILE.OFFBOARD.CONFIRM' | translate }}
                                    </button>
                                    <button type="button" (click)="showOffboardModal = false" class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:w-auto sm:text-sm">
                                       {{ 'COMMON.CANCEL' | translate }}
                                    </button>
                                 </div>
                              </form>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
         </div>
       }

       @if (showTransitionModal && employee()) {
         <app-transition-modal
           [currentStatus]="employee()!.status"
           (confirm)="onTransitionConfirm($event)"
           (cancel)="showTransitionModal = false"
         ></app-transition-modal>
       }

      <app-confirmation-modal
        *ngIf="showDeleteModal"
        [title]="'HR.EMPLOYEES.PROFILE.DELETE_MODAL.TITLE' | translate"
        [message]="'HR.EMPLOYEES.PROFILE.DELETE_MODAL.MESSAGE' | translate"
        type="danger"
        [confirmText]="'HR.EMPLOYEES.PROFILE.DELETE_MODAL.CONFIRM' | translate"
        (onConfirm)="confirmDelete()"
        (onCancel)="showDeleteModal = false">
      </app-confirmation-modal>
    </div>
  `,
  styles: [] // Tailwind
})
export class EmployeeProfileComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly employeeService = inject(EmployeeService);
  private readonly departmentService = inject(DepartmentService);
  private readonly scheduleService = inject(ScheduleService);
  private readonly docReqService = inject(DocumentRequirementService);
  private readonly customFieldService = inject(CustomFieldService);
  private readonly translate = inject(TranslateService);

  employeeId: string | null = null;

  employee = signal<EmployeeDetail | null>(null);
  departments = signal<Department[]>([]);
  schedules = signal<WorkSchedule[]>([]);
  requirements = signal<DocumentRequirement[]>([]);
  customFields = signal<CustomFieldDefinition[]>([]);
  CustomFieldType = CustomFieldType;
  history = signal<EmploymentHistory[]>([]);

  loading = signal(true);
  saving = signal(false);
  uploading = signal(false);
  error = signal<string | null>(null);

  editMode = false;
  activeTab = 'personal';

  // Forms
  editForm: UpdateEmployeeRequest = {};
  fullNameEn: string = '';
  fullNameTh: string = '';

  // Contact Form
  showContactForm = false;
  editingContact: EmergencyContact | null = null;
  contactForm: EmergencyContactForm = {
    name: '',
    relationship: '',
    phone: '',
    isPrimary: false
  };

  // Offboard Form
  showOffboardModal = false;
  offboardForm = {
    separationType: '',
    lastWorkingDay: '',
    notes: ''
  };

  // Transition Modal
  showTransitionModal = false;

  // Delete Modal
  showDeleteModal = false;

  // File Upload
  isDragOver = false;
  selectedFiles: File[] = [];
  fileTypes: string[] = [];
  docFilter: 'Active' | 'Archived' = 'Active';

  tabs = [
    { id: 'personal', label: 'Personal Information' },
    { id: 'employment', label: 'Employment Details' },
    { id: 'organization', label: 'Organization' },
    { id: 'assets', label: 'Assets' },
    { id: 'documents', label: 'Documents' },
    { id: 'checklists', label: 'Checklists' },
    { id: 'contacts', label: 'Emergency Contacts' },
    { id: 'history', label: 'History' },
  ];

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.employeeId = params.get('id');
      if (this.employeeId) {
        this.loadEmployeeData();
      }
    });

    this.route.queryParams.subscribe(params => {
      if (params['edit'] === 'true') {
        this.editMode = true;
      }
    });

    this.loadLookups();
  }

  loadEmployeeData(): void {
    if (!this.employeeId) return;

    this.loading.set(true);
    this.employeeService.getById(Number(this.employeeId)).subscribe({
      next: (data) => {
        this.employee.set(data);
        this.loadHistory();
        this.loadRequirements();
        this.initializeEditForm(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load employee details');
        this.loading.set(false);
        console.error(err);
      }
    });
  }

  loadHistory(): void {
    if (!this.employeeId) return;
    this.employeeService.getHistory(Number(this.employeeId)).subscribe({
      next: (hist) => this.history.set(hist)
    });
  }

  loadLookups(): void {
    this.departmentService.getAll().subscribe(depts => this.departments.set(depts));
    this.scheduleService.getAll().subscribe(sch => this.schedules.set(sch));
    this.customFieldService.getAll('Employee').subscribe(fields => this.customFields.set(fields));
  }

  loadRequirements(): void {
    this.docReqService.getAll().subscribe({
      next: (reqs) => this.requirements.set(reqs),
      error: (err) => console.error("Failed to load doc requirements", err)
    });
  }

  visibleRequirements() {
    // Logic to filter requirements can go here
    return this.requirements();
  }

  getRequirementDocument(reqId: number): EmployeeDocument | undefined {
    return this.employee()?.documents?.find(d => d.documentRequirementId === reqId);
  }

  getAdditionalDocuments(): EmployeeDocument[] {
    return this.employee()?.documents?.filter(d => !d.documentRequirementId) || [];
  }

  getFilteredDocuments(): EmployeeDocument[] {
    const docs = this.getAdditionalDocuments();
    if (this.docFilter === 'Active') {
      return docs.filter(d => d.status === 'Active' || !d.status);
    } else {
      return docs.filter(d => d.status !== 'Active' && d.status);
    }
  }

  initializeEditForm(data: EmployeeDetail): void {
    this.editForm = {
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth).toISOString().split('T')[0] : undefined,
      gender: data.gender,
      address: data.address,
      departmentId: data.departmentId,
      jobTitle: data.jobTitle,
      jobGrade: data.jobGrade,
      employmentType: data.employmentType,
      workScheduleId: data.workScheduleId,
      status: data.status,
      // New
      registeredAddress: data.registeredAddress,
      firstNameEn: data.firstNameEn,
      lastNameEn: data.lastNameEn,
      firstNameTh: data.firstNameTh,
      lastNameTh: data.lastNameTh,
      thaiCitizenId: data.thaiCitizenId,
      passportNumber: data.passportNumber,
      passportExpiry: data.passportExpiry ? new Date(data.passportExpiry).toISOString().split('T')[0] : undefined,
      nationality: data.nationality,
      maritalStatus: data.maritalStatus,
      probationEndDate: data.probationEndDate ? new Date(data.probationEndDate).toISOString().split('T')[0] : undefined,
      customValues: data.customValues || {}
    };

    // Combine names for editing
    this.fullNameEn = [data.firstNameEn, data.lastNameEn].filter(Boolean).join(' ');
    this.fullNameTh = [data.firstNameTh, data.lastNameTh].filter(Boolean).join(' ');
  }

  toggleEditMode(): void {
    this.editMode = !this.editMode;
    if (!this.editMode && this.employee()) {
      this.initializeEditForm(this.employee()!);
    }
  }

  savePersonalInfo(): void {
    this.saveChanges();
  }

  saveEmploymentInfo(): void {
    this.saveChanges();
  }

  private saveChanges(): void {
    if (!this.employeeId) return;

    // Split names back
    if (this.fullNameEn) {
      const parts = this.fullNameEn.trim().split(' ');
      this.editForm.firstNameEn = parts[0];
      this.editForm.lastNameEn = parts.slice(1).join(' ');
    } else {
      this.editForm.firstNameEn = '';
      this.editForm.lastNameEn = '';
    }

    if (this.fullNameTh) {
      const parts = this.fullNameTh.trim().split(' ');
      this.editForm.firstNameTh = parts[0];
      this.editForm.lastNameTh = parts.slice(1).join(' ');
    } else {
      this.editForm.firstNameTh = '';
      this.editForm.lastNameTh = '';
    }

    this.saving.set(true);
    this.error.set(null); // Clear previous errors
    this.employeeService.update(Number(this.employeeId), this.editForm).subscribe({
      next: (updated) => {
        this.editMode = false;
        this.saving.set(false);
        this.loadEmployeeData();
        this.loadHistory();
      },
      error: (err) => {
        console.error(err);
        this.error.set(err.error?.message || 'Failed to update employee');
        this.saving.set(false);
      }
    });
  }

  // Contact Methods
  openContactForm(): void {
    this.editingContact = null;
    this.contactForm = { name: '', relationship: '', phone: '', isPrimary: false };
    this.showContactForm = true;
  }

  editContact(contact: EmergencyContact): void {
    this.editingContact = contact;
    this.contactForm = { ...contact };
    this.showContactForm = true;
  }

  closeContactForm(): void {
    this.showContactForm = false;
  }

  saveContact(): void {
    if (!this.employeeId) return;

    const contactData = { ...this.contactForm, employeeId: Number(this.employeeId) };

    if (this.editingContact && this.editingContact.id) {
      this.employeeService.updateEmergencyContact(Number(this.employeeId), this.editingContact.id, contactData).subscribe({
        next: () => {
          this.showContactForm = false;
          this.loadEmployeeData();
        }
      });
    } else {
      this.employeeService.addEmergencyContact(Number(this.employeeId), contactData).subscribe({
        next: () => {
          this.showContactForm = false;
          this.loadEmployeeData();
        }
      });
    }
  }

  deleteContact(contact: EmergencyContact): void {
    if (!this.employeeId || !confirm(this.translate.instant('HR.EMPLOYEES.PROFILE.CONTACTS.DELETE_CONFIRM'))) return;

    this.employeeService.deleteEmergencyContact(Number(this.employeeId), contact.id!).subscribe({
      next: () => this.loadEmployeeData()
    });
  }

  // Documents
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;

    if (event.dataTransfer?.files) {
      this.handleFiles(event.dataTransfer.files);
    }
  }

  onFileSelect(event: any): void {
    if (event.target.files) {
      this.handleFiles(event.target.files);
    }
  }

  handleFiles(fileList: FileList): void {
    Array.from(fileList).forEach(file => {
      this.selectedFiles.push(file);
      this.fileTypes.push('Other'); // Default type
    });
  }

  removeFile(index: number): void {
    this.selectedFiles.splice(index, 1);
    this.fileTypes.splice(index, 1);
  }

  onRequirementUpload(event: any, reqId: number): void {
    if (event.target.files && event.target.files.length > 0) {
      const file = event.target.files[0];
      this.uploadSingleFile(file, reqId, 'Other');
    }
  }

  uploadSingleFile(file: File, reqId: number, type: string) {
    if (!this.employeeId) return;
    // uploadDocument(employeeId: number, file: File, documentType: string, expiryDate?: string, notes?: string, documentRequirementId?: number)
    this.employeeService.uploadDocument(Number(this.employeeId), file, type, undefined, undefined, reqId).subscribe({
      next: () => {
        this.loadEmployeeData();
      }
    });
  }

  uploadDocuments(): void {
    if (!this.employeeId || !this.selectedFiles.length) return;

    this.uploading.set(true);
    let completed = 0;
    let failed = 0;

    this.selectedFiles.forEach((file, index) => {
      this.employeeService.uploadDocument(Number(this.employeeId), file, this.fileTypes[index]).subscribe({
        next: () => {
          completed++;
          this.checkUploadComplete(completed, failed);
        },
        error: () => {
          failed++;
          this.checkUploadComplete(completed, failed);
        }
      });
    });
  }

  checkUploadComplete(completed: number, failed: number): void {
    if (completed + failed === this.selectedFiles.length) {
      this.uploading.set(false);
      this.selectedFiles = [];
      this.fileTypes = [];
      this.loadEmployeeData();
      if (failed > 0) {
        alert(`${failed} files failed to upload.`);
      }
    }
  }

  deleteDocument(doc: EmployeeDocument): void {
    if (!this.employeeId || !confirm(this.translate.instant('HR.EMPLOYEES.PROFILE.DOCUMENTS.DELETE_CONFIRM'))) return;
    this.employeeService.deleteDocument(Number(this.employeeId), doc.id).subscribe({
      next: () => this.loadEmployeeData()
    });
  }

  downloadTemplate(req: DocumentRequirement): void {
    console.log('Downloading template for', req.name);
    // Implementation would typically be:
    // this.docReqService.downloadTemplate(req.id).subscribe(...) 
    // but I'll leave it as is for visual theming task unless user requested functionality.
  }

  // Offboarding
  confirmOffboard(): void {
    if (!this.employeeId) return;

    this.employeeService.offboard(Number(this.employeeId), this.offboardForm).subscribe({
      next: () => {
        this.showOffboardModal = false;
        this.loadEmployeeData();
      },
      error: (err) => {
        console.error(err);
        this.error.set('Failed to offboard employee');
      }
    });
  }

  // Status Transition
  onTransitionConfirm(request: TransitionStatusRequest): void {
    if (!this.employeeId) return;

    this.employeeService.transitionStatus(Number(this.employeeId), request).subscribe({
      next: () => {
        this.showTransitionModal = false;
        this.loadEmployeeData();
      },
      error: (err: { error?: { message?: string } }) => {
        console.error(err);
        this.error.set(err.error?.message || 'Failed to change employee status');
      }
    });
  }

  // View CV
  viewCV(): void {
    this.router.navigate(['cv'], { relativeTo: this.route });
  }

  // Helpers
  deleteEmployee(): void {
    // Open the modal instead of window.confirm
    this.showDeleteModal = true;
  }

  confirmDelete(): void {
    if (!this.employeeId) return;

    this.employeeService.delete(Number(this.employeeId)).subscribe({
      next: () => {
        this.showDeleteModal = false;
        this.router.navigate(['../../'], { relativeTo: this.route });
      },
      error: (err) => {
        console.error(err);
        this.showDeleteModal = false;
        this.error.set(err.error?.message || 'Failed to delete employee');
      }
    });
  }

  goBack(): void {
    this.router.navigate(['../../'], { relativeTo: this.route });
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  }

  getAvatarColor(name: string): string {
    const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#f97316', '#10b981', '#06b6d4'];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Custom Fields Helpers
  getCustomValue(key: string): any {
    return this.employee()?.customValues ? this.employee()!.customValues![key] : null;
  }

  getEditCustomValue(key: string): any {
    return this.editForm.customValues ? this.editForm.customValues[key] : null;
  }

  setEditCustomValue(key: string, value: any): void {
    if (!this.editForm.customValues) this.editForm.customValues = {};
    this.editForm.customValues[key] = value;
  }

  parseOptions(optionsJson?: string): string[] {
    if (!optionsJson) return [];
    try {
      return JSON.parse(optionsJson);
    } catch {
      return [];
    }
  }

  formatDateForInput(dateVal: any): string {
    if (!dateVal) return '';
    return new Date(dateVal).toISOString().split('T')[0];
  }
}
