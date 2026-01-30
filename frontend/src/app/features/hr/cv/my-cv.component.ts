import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

/**
 * Redirect component that sends the user to their own CV page
 * This allows a simple "My CV" link in the menu without knowing the employee ID upfront
 */
@Component({
    selector: 'app-my-cv',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="loading-container">
      <div class="loading-spinner"></div>
      <p>Loading your CV...</p>
    </div>
  `,
    styles: [`
    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 50vh;
      color: #64748b;
    }
    
    .loading-spinner {
      width: 40px;
      height: 40px;
      border: 3px solid #e2e8f0;
      border-top-color: #6366f1;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin-bottom: 16px;
    }
    
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class MyCvComponent implements OnInit {
    private readonly router = inject(Router);
    private readonly authService = inject(AuthService);

    ngOnInit(): void {
        const user = this.authService.getUser();

        if (user?.employeeId) {
            // Redirect to the user's CV page
            this.router.navigate(['/app/hr/employees', user.employeeId, 'cv']);
        } else {
            // No employee linked - go back to dashboard with error message
            console.error('User does not have an employee profile linked');
            this.router.navigate(['/app/dashboard']);
        }
    }
}
