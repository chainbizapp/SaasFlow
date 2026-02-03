import { Component, EventEmitter, Input, Output, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface TransitionStatusRequest {
    newStatus: string;
    reason?: string;
    effectiveDate?: string;
    probationEndDate?: string;
}

@Component({
    selector: 'app-transition-modal',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:p-0">
        <!-- Backdrop -->
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" (click)="cancel.emit()"></div>

        <!-- Panel -->
        <div class="relative inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div>
            <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full" [ngClass]="getStatusIconBg()">
              <svg class="h-6 w-6" [ngClass]="getStatusIconColor()" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
              </svg>
            </div>
            <div class="mt-3 text-center sm:mt-5">
              <h3 class="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                Change Employee Status
              </h3>
              <p class="mt-2 text-sm text-gray-500">
                Current Status: <span class="font-semibold">{{ currentStatus }}</span>
              </p>
            </div>
          </div>

          <div class="mt-5 space-y-4">
            <!-- New Status -->
            <div>
              <label class="block text-sm font-medium text-gray-700">New Status</label>
              <select [(ngModel)]="form.newStatus" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                <option value="" disabled>Select a status</option>
                <option *ngFor="let status of allowedStatuses" [value]="status">{{ status }}</option>
              </select>
            </div>

            <!-- Probation End Date (if transitioning to Probation) -->
            <div *ngIf="form.newStatus === 'Probation'">
              <label class="block text-sm font-medium text-gray-700">Probation End Date <span class="text-red-500">*</span></label>
              <input type="date" [(ngModel)]="form.probationEndDate" 
                class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
            </div>

            <!-- Effective Date -->
            <div>
              <label class="block text-sm font-medium text-gray-700">Effective Date</label>
              <input type="date" [(ngModel)]="form.effectiveDate" 
                class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
              <p class="mt-1 text-xs text-gray-500">Defaults to today if not specified.</p>
            </div>

            <!-- Reason -->
            <div>
              <label class="block text-sm font-medium text-gray-700">Reason (Optional)</label>
              <textarea [(ngModel)]="form.reason" rows="3" 
                class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                placeholder="Provide a reason for this status change..."></textarea>
            </div>
          </div>

          <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button type="button" (click)="onConfirm()" 
              [disabled]="!form.newStatus || (form.newStatus === 'Probation' && !form.probationEndDate)"
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:col-start-2 sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed">
              Confirm Transition
            </button>
            <button type="button" (click)="cancel.emit()" 
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:col-start-1 sm:text-sm">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class TransitionModalComponent implements OnInit {
    @Input() currentStatus: string = '';
    @Output() confirm = new EventEmitter<TransitionStatusRequest>();
    @Output() cancel = new EventEmitter<void>();

    form: TransitionStatusRequest = {
        newStatus: '',
        reason: '',
        effectiveDate: '',
        probationEndDate: ''
    };

    allowedStatuses: string[] = [];

    private readonly validTransitions: Record<string, string[]> = {
        'Onboarding': ['Probation', 'Active', 'Inactive'],
        'Probation': ['Active', 'Suspended', 'Resigned', 'Terminated', 'Inactive'],
        'Active': ['OnLeave', 'Suspended', 'Resigned', 'Terminated', 'Inactive'],
        'OnLeave': ['Active', 'Resigned', 'Terminated', 'Inactive'],
        'Suspended': ['Active', 'Resigned', 'Terminated', 'Inactive'],
        'Resigned': ['Inactive'],
        'Terminated': ['Inactive'],
        'Inactive': ['Active', 'Probation']
    };

    ngOnInit() {
        this.allowedStatuses = this.validTransitions[this.currentStatus] || [];
    }

    getStatusIconBg(): string {
        return 'bg-blue-100';
    }

    getStatusIconColor(): string {
        return 'text-blue-600';
    }

    onConfirm() {
        this.confirm.emit(this.form);
    }
}
