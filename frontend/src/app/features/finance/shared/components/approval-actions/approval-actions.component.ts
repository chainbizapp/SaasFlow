import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApprovalService } from '../../services/approval.service';

@Component({
    selector: 'app-approval-actions',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="flex gap-2">
        <button *ngIf="status === 'Draft' || status === 'Rejected'" 
                (click)="openConfirm('Submit for Approval', 'Are you sure you want to submit this document for approval?', submitAction, 'info')" 
                [disabled]="loading"
                class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50">
           {{ loading ? 'Processing...' : 'Submit for Approval' }}
        </button>
        
        <ng-container *ngIf="status === 'PendingApproval' && canApprove">
            <button (click)="openConfirm('Approve Document', 'Are you sure you want to approve this document? This action cannot be undone.', approveAction, 'success')" 
                    [disabled]="loading"
                    class="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50">
               {{ loading && !isRejecting ? 'Processing...' : 'Approve' }}
            </button>
            <button (click)="startReject()" 
                    [disabled]="loading"
                    class="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50">
               Reject
            </button>
        </ng-container>
    </div>

    <!-- Confirmation Modal -->
    <div *ngIf="confirmModal.isOpen" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
        <div class="relative p-6 border w-96 shadow-xl rounded-lg bg-white">
            <div class="flex items-start gap-4">
                <!-- Icon -->
                <div [ngClass]="{
                    'bg-blue-100 text-blue-600': confirmModal.type === 'info',
                    'bg-green-100 text-green-600': confirmModal.type === 'success',
                    'bg-yellow-100 text-yellow-600': confirmModal.type === 'warning'
                }" class="flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full">
                    <!-- Info / Question -->
                    <svg *ngIf="confirmModal.type === 'info'" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
                    </svg>
                    <!-- Check -->
                    <svg *ngIf="confirmModal.type === 'success'" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <!-- Warning -->
                    <svg *ngIf="confirmModal.type === 'warning'" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
                         <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                    </svg>
                </div>

                <div class="flex-1">
                    <h3 class="text-lg font-semibold text-gray-900 mb-1">{{ confirmModal.title }}</h3>
                    <p class="text-sm text-gray-500">{{ confirmModal.message }}</p>
                </div>
            </div>

            <div class="flex justify-end gap-3 mt-6">
                <button (click)="confirmModal.isOpen = false" class="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm">
                    Cancel
                </button>
                <button (click)="onConfirm()" 
                        [ngClass]="{
                            'bg-blue-600 hover:bg-blue-700': confirmModal.type === 'info',
                            'bg-green-600 hover:bg-green-700': confirmModal.type === 'success',
                            'bg-yellow-600 hover:bg-yellow-700': confirmModal.type === 'warning'
                        }"
                        class="px-4 py-2 text-white rounded-lg font-medium text-sm shadow-sm transition-colors">
                    Confirm
                </button>
            </div>
        </div>
    </div>

    <!-- Reject Modal -->
    <div *ngIf="showRejectModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
        <div class="relative p-6 border w-96 shadow-xl rounded-lg bg-white">
            <div class="flex items-start gap-4 mb-4">
                 <div class="flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 text-red-600">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                 </div>
                 <div>
                    <h3 class="text-lg font-semibold text-gray-900 mb-1">Reject Document</h3>
                    <p class="text-sm text-gray-500">Please provide a reason for rejecting this document.</p>
                 </div>
            </div>
            
            <textarea [(ngModel)]="rejectReason" 
                      class="w-full border border-gray-300 rounded-lg p-3 mb-4 h-24 text-sm focus:ring-red-500 focus:border-red-500" 
                      placeholder="Reason for rejection (required)"></textarea>
            
            <div class="flex justify-end gap-3">
                <button (click)="showRejectModal = false" class="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm">
                    Cancel
                </button>
                <button (click)="reject()" 
                        [disabled]="!rejectReason.trim() || loading"
                        class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 font-medium text-sm shadow-sm">
                    {{ loading ? 'Rejecting...' : 'Confirm Reject' }}
                </button>
            </div>
        </div>
    </div>
  `
})
export class ApprovalActionsComponent {
    @Input() documentType!: string;
    @Input() documentId!: number;
    @Input() status!: string;
    @Input() canApprove: boolean = false;

    @Output() statusChanged = new EventEmitter<string>();

    private approvalService = inject(ApprovalService);

    loading = false;

    // Reject State
    showRejectModal = false;
    rejectReason = '';
    isRejecting = false;

    // Generic Confirm State
    confirmModal = {
        isOpen: false,
        title: '',
        message: '',
        type: 'info' as 'info' | 'success' | 'warning',
        action: () => { }
    };

    // Bound actions for templates
    submitAction = () => this.doSubmit();
    approveAction = () => this.doApprove();

    openConfirm(title: string, message: string, action: () => void, type: 'info' | 'success' | 'warning' = 'info') {
        this.confirmModal = {
            isOpen: true,
            title,
            message,
            type,
            action
        };
    }

    onConfirm() {
        this.confirmModal.isOpen = false;
        this.confirmModal.action();
    }

    private doSubmit() {
        this.loading = true;
        this.approvalService.submit(this.documentType, this.documentId).subscribe({
            next: (res) => {
                this.loading = false;
                this.statusChanged.emit(res.toStatus);
                // Notification handled by UI update
            },
            error: (err) => {
                this.loading = false;
                alert('Error submitting document: ' + (err.error?.message || err.message));
            }
        });
    }

    private doApprove() {
        this.loading = true;
        this.approvalService.approve(this.documentType, this.documentId).subscribe({
            next: (res) => {
                this.loading = false;
                this.statusChanged.emit(res.toStatus);
            },
            error: (err) => {
                this.loading = false;
                alert('Error approving document: ' + (err.error?.message || err.message));
            }
        });
    }

    startReject() {
        this.rejectReason = '';
        this.showRejectModal = true;
    }

    reject() {
        this.isRejecting = true;
        this.loading = true;
        this.approvalService.reject(this.documentType, this.documentId, this.rejectReason).subscribe({
            next: (res) => {
                this.loading = false;
                this.showRejectModal = false;
                this.statusChanged.emit(res.toStatus);
            },
            error: (err) => {
                this.loading = false;
                alert('Error rejecting document: ' + (err.error?.message || err.message));
            }
        });
    }
}
