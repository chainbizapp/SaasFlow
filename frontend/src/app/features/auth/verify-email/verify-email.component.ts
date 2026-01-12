import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-verify-email',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-md w-full space-y-8 bg-white p-8 rounded-lg shadow-md">
        
        <!-- Loading State -->
        <div *ngIf="loading" class="text-center">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
            <h2 class="text-xl font-semibold text-gray-900">Verifying your email...</h2>
            <p class="mt-2 text-gray-600">Please wait while we verify your account.</p>
        </div>

        <!-- Success State -->
        <div *ngIf="success" class="text-center">
            <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                <svg class="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
            </div>
            <h2 class="text-xl font-semibold text-gray-900">Email Verified!</h2>
            <p class="mt-2 text-gray-600 mb-6">{{ message }}</p>
            
            <a routerLink="/login" class="inline-flex items-center justify-center w-full px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                Back to Login
            </a>
        </div>

        <!-- Error State -->
        <div *ngIf="error" class="text-center">
            <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <svg class="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </div>
            <h2 class="text-xl font-semibold text-gray-900">Verification Failed</h2>
            <p class="mt-2 text-gray-600 mb-6">{{ error }}</p>

            <a routerLink="/login" class="text-indigo-600 hover:text-indigo-500 font-medium">
                Back to Login
            </a>
        </div>

      </div>
    </div>
  `
})
export class VerifyEmailComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private authService = inject(AuthService);

    loading = true;
    success = false;
    error: string | null = null;
    message = '';

    ngOnInit() {
        const token = this.route.snapshot.queryParamMap.get('token');

        if (!token) {
            this.loading = false;
            this.error = 'Invalid verification link. Token is missing.';
            return;
        }

        this.authService.verifyEmail(token).subscribe({
            next: (response) => {
                this.loading = false;
                this.success = true;
                this.message = response.message || 'Your email has been verified successfully.';
            },
            error: (err) => {
                this.loading = false;
                this.success = false;
                console.error(err);
                if (err.error && typeof err.error === 'string') {
                    this.error = err.error;
                } else if (err.error?.message) {
                    this.error = err.error.message;
                } else {
                    this.error = 'Failed to verify email. The link may have expired or is invalid.';
                }
            }
        });
    }
}
