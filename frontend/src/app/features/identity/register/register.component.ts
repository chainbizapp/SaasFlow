import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

export const passwordMatchValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    return password && confirmPassword && password.value !== confirmPassword.value
        ? { mismatch: true }
        : null;
};

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    templateUrl: './register.component.html',
    styleUrls: ['./register.component.css']
})
export class RegisterComponent {
    private fb = inject(FormBuilder);
    private authService = inject(AuthService);
    private router = inject(Router);

    form = this.fb.group({
        companyName: ['', [Validators.required]],
        fullName: ['', [Validators.required]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]],
        jobTitle: ['']
    }, { validators: passwordMatchValidator });

    error = '';
    loading = false;
    showEmailVerificationSuccess = false;
    successMessage = '';
    registeredEmail = '';

    onSubmit() {
        if (this.form.invalid) return;

        this.loading = true;
        this.error = '';

        const { confirmPassword, ...payload } = this.form.value;

        this.authService.register(payload).subscribe({
            next: (response: any) => {
                this.loading = false;
                if (response.requiresEmailVerification) {
                    this.showEmailVerificationSuccess = true;
                    this.successMessage = response.message;
                    this.registeredEmail = response.email;
                } else {
                    this.router.navigate(['/app/dashboard']);
                }
            },
            error: (err) => {
                this.loading = false;
                this.error = typeof err.error === 'string' ? err.error : 'Registration failed';
            }
        });
    }

    resendEmail() {
        if (!this.registeredEmail) return;

        this.authService.resendVerification(this.registeredEmail).subscribe({
            next: () => {
                alert('Verification email has been resent!');
            },
            error: (err) => {
                alert('Failed to resend email: ' + (typeof err.error === 'string' ? err.error : 'Unknown error'));
            }
        });
    }
}
