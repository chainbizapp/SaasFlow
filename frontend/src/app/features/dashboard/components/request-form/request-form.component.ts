import { Component, inject, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { RequestsService } from '../../../../core/services/requests.service';

@Component({
  selector: 'app-request-form',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  template: `
    <div class="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm h-full">
      <h3 class="text-lg font-bold text-gray-800 mb-6">{{ 'DASHBOARD.NEW_LEAVE_REQUEST' | translate }}</h3>
      
      <form class="space-y-4" (ngSubmit)="onSubmit()">
        <!-- Date Inputs (FR-005) -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label for="startDate" class="block text-sm font-medium text-gray-700 mb-1">{{ 'COMMON.DATE' | translate }}</label>
            <input id="startDate" type="date" [(ngModel)]="startDate" name="startDate" (ngModelChange)="onDateChange()" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all">
          </div>
          <div>
            <label for="endDate" class="block text-sm font-medium text-gray-700 mb-1">{{ 'DASHBOARD.END_TO' | translate }}</label>
            <input id="endDate" type="date" [(ngModel)]="endDate" name="endDate" (ngModelChange)="onDateChange()" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" [disabled]="isHalfDay">
          </div>
        </div>

        <!-- Half Day Toggle -->
        <div class="flex flex-col gap-2">
            <div class="flex items-center">
                <input id="halfDay" type="checkbox" [(ngModel)]="isHalfDay" name="isHalfDay" 
                    class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    [disabled]="isMultipleDays">
                <label for="halfDay" class="ml-2 block text-sm text-gray-700 cursor-pointer" [class.text-gray-400]="isMultipleDays">
                    {{ 'DASHBOARD.HALF_DAY' | translate }}
                    <span *ngIf="isMultipleDays" class="text-xs text-gray-400 ml-1">({{ 'DASHBOARD.ONLY_SINGLE_DAY' | translate }})</span>
                </label>
            </div>
            
            @if (isHalfDay) {
                <div class="flex gap-4 ml-6 animate-fade-in">
                    <div class="flex items-center">
                        <input id="am" type="radio" [(ngModel)]="halfDaySession" name="session" value="AM" class="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500">
                        <label for="am" class="ml-2 text-sm text-gray-700">AM</label>
                    </div>
                    <div class="flex items-center">
                        <input id="pm" type="radio" [(ngModel)]="halfDaySession" name="session" value="PM" class="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500">
                        <label for="pm" class="ml-2 text-sm text-gray-700">PM</label>
                    </div>
                </div>
            }
        </div>

        <!-- Leave Type (FR-005) -->
        <div>
           <label for="leaveType" class="block text-sm font-medium text-gray-700 mb-1">{{ 'DASHBOARD.LEAVE_TYPE' | translate }}</label>
           <select id="leaveType" [(ngModel)]="leaveType" name="leaveType" class="h-[42px] w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white">
              <option value="Sick">{{ 'LEAVE.TYPES.SICK' | translate }}</option>
              <option value="Vacation">{{ 'LEAVE.TYPES.VACATION' | translate }}</option>
              <option value="Personal">{{ 'LEAVE.TYPES.PERSONAL' | translate }}</option>
           </select>
        </div>

        <!-- Reason (FR-005) -->
        <div>
           <label for="reason" class="block text-sm font-medium text-gray-700 mb-1">{{ 'COMMON.REASON' | translate }}</label>
           <textarea id="reason" [(ngModel)]="reason" name="reason" rows="3" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"></textarea>
        </div>

        <!-- Submit Button -->
        <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition-colors shadow-md hover:shadow-lg">
           {{ 'DASHBOARD.SUBMIT_REQUEST' | translate }}
        </button>
      </form>
    </div>
  `
})
export class RequestFormComponent {
  private requestsService = inject(RequestsService);

  @Output() requestCreated = new EventEmitter<void>();

  isHalfDay = false;
  startDate = new Date().toISOString().split('T')[0];
  endDate = new Date().toISOString().split('T')[0];
  leaveType = 'Sick';
  reason = '';
  halfDaySession = 'AM';
  isMultipleDays = false;

  onDateChange() {
    // Check if multiple days are selected
    if (this.startDate && this.endDate && this.startDate !== this.endDate) {
      this.isMultipleDays = true;
      this.isHalfDay = false; // Uncheck half day when multiple days selected
    } else {
      this.isMultipleDays = false;
    }
  }

  onSubmit() {
    const request = {
      startDate: this.startDate,
      endDate: this.isHalfDay ? this.startDate : this.endDate,
      type: this.leaveType,
      reason: this.reason,
      isHalfDay: this.isHalfDay,
      halfDaySession: this.isHalfDay ? this.halfDaySession : undefined
    };

    this.requestsService.createLeaveRequest(request).subscribe({
      next: () => {
        alert('Leave request submitted successfully!');
        // Reset form
        this.startDate = new Date().toISOString().split('T')[0];
        this.endDate = new Date().toISOString().split('T')[0];
        this.leaveType = 'Sick';
        this.reason = '';
        this.isHalfDay = false;
        this.halfDaySession = 'AM';
        this.isMultipleDays = false;

        this.requestCreated.emit();
      },
      error: (err) => {
        alert('Error submitting request: ' + err.message);
      }
    });
  }
}
