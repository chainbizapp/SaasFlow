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
                (click)="submit()" 
                [disabled]="loading"
                class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50">
           {{ loading ? 'Submitting...' : 'Submit for Approval' }}
        </button>
        
        <ng-container *ngIf="status === 'PendingApproval' && canApprove">
            <button (click)="isRejecting = false; approve()" 
                    [disabled]="loading"
                    class="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50">
               {{ loading && !isRejecting ? 'Approving...' : 'Approve' }}
            </button>
            <button (click)="startReject()" 
                    [disabled]="loading"
                    class="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50">
               Reject
            </button>
        </ng-container>
    </div>

    <!-- Reject Modal -->
    <div *ngIf="showRejectModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
        <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Reject Document</h3>
            <textarea [(ngModel)]="rejectReason" 
                      class="w-full border rounded p-2 mb-4 h-24" 
                      placeholder="Reason for rejection (required)"></textarea>
            <div class="flex justify-end gap-2">
                <button (click)="showRejectModal = false" class="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300">
                    Cancel
                </button>
                <button (click)="reject()" 
                        [disabled]="!rejectReason.trim() || loading"
                        class="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50">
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
    @Input() canApprove: boolean = false; // Check permissions in parent

    @Output() statusChanged = new EventEmitter<string>();

    private approvalService = inject(ApprovalService);

    loading = false;
    showRejectModal = false;
    rejectReason = '';
    isRejecting = false;

    submit() {
        if (!confirm('Submit this document for approval?')) return;

        this.loading = true;
        this.approvalService.submit(this.documentType, this.documentId).subscribe({
            next: (res) => {
                this.loading = false;
                this.statusChanged.emit(res.toStatus);
                alert('Document submitted successfully.');
            },
            error: (err) => {
                this.loading = false;
                alert('Error submitting document: ' + err.error?.message || err.message);
            }
        });
    }

    approve() {
        if (!confirm('Approve this document? This action cannot be undone.')) return;

        this.loading = true;
        this.approvalService.approve(this.documentType, this.documentId).subscribe({
            next: (res) => {
                this.loading = false;
                this.statusChanged.emit(res.toStatus);
                alert('Document approved successfully.');
            },
            error: (err) => {
                this.loading = false;
                alert('Error approving document: ' + err.error?.message || err.message);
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
                alert('Document rejected.');
            },
            error: (err) => {
                this.loading = false;
                alert('Error rejecting document: ' + err.error?.message || err.message);
            }
        });
    }
}
