import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-change-password-modal',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <!-- Background overlay -->
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" (click)="close()"></div>

        <!-- Modal panel -->
        <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <h3 class="text-lg leading-6 font-medium text-gray-900" id="modal-title">Change Password</h3>
            
            <div class="mt-4 space-y-4">
              <!-- Error Message -->
              <div *ngIf="error" class="bg-red-50 text-red-700 p-3 rounded text-sm">
                {{ error }}
              </div>
              
              <!-- Success Message -->
              <div *ngIf="successMessage" class="bg-green-50 text-green-700 p-3 rounded text-sm">
                {{ successMessage }}
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700">Current Password</label>
                <input type="password" [(ngModel)]="currentPassword" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700">New Password</label>
                <input type="password" [(ngModel)]="newPassword" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700">Confirm New Password</label>
                <input type="password" [(ngModel)]="confirmPassword" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button type="button" (click)="submit()" [disabled]="isLoading" class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50">
              <span *ngIf="isLoading" class="mr-2">...</span> Change Password
            </button>
            <button type="button" (click)="close()" class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ChangePasswordModalComponent {
    @Output() closeModal = new EventEmitter<void>();

    currentPassword = '';
    newPassword = '';
    confirmPassword = '';

    isLoading = false;
    error = '';
    successMessage = '';

    private authService = inject(AuthService);

    close() {
        this.closeModal.emit();
    }

    submit() {
        this.error = '';
        this.successMessage = '';

        if (!this.currentPassword || !this.newPassword || !this.confirmPassword) {
            this.error = 'All fields are required';
            return;
        }

        if (this.newPassword !== this.confirmPassword) {
            this.error = 'New passwords do not match';
            return;
        }

        if (this.newPassword.length < 6) {
            this.error = 'Password must be at least 6 characters';
            return;
        }

        this.isLoading = true;
        this.authService.changePassword(this.currentPassword, this.newPassword)
            .subscribe({
                next: () => {
                    this.successMessage = 'Password changed successfully';
                    this.isLoading = false;
                    this.currentPassword = '';
                    this.newPassword = '';
                    this.confirmPassword = '';
                    // Close after a short delay to show success message
                    setTimeout(() => this.close(), 1500);
                },
                error: (err: any) => {
                    this.error = err.error || 'Failed to change password';
                    this.isLoading = false;
                }
            });
    }
}
