import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { InvitationService } from '../../../core/services/invitation.service';

const passwordMatchValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');
    return password && confirmPassword && password.value !== confirmPassword.value ? { mismatch: true } : null;
};

@Component({
    selector: 'app-invite-signup',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    templateUrl: './invite-signup.component.html',
    styleUrls: ['./invite-signup.component.css']
})
export class InviteSignupComponent implements OnInit {
    private fb = inject(FormBuilder);
    private authService = inject(AuthService);
    private invitationService = inject(InvitationService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);

    token = '';
    companyName = '';
    isValidToken = false;
    checkingToken = true;
    tokenError = '';

    form = this.fb.group({
        fullName: ['', [Validators.required]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]],
        jobTitle: ['']
    }, { validators: passwordMatchValidator });

    error = '';
    loading = false;

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            this.token = params['token'];
            if (this.token) {
                this.validateToken();
            } else {
                this.checkingToken = false;
                this.tokenError = 'Invalid invitation link.';
            }
        });
    }

    validateToken() {
        this.invitationService.validateInvitation(this.token).subscribe({
            next: (invite) => {
                if (!invite.isUsed && new Date(invite.expiresAt) > new Date()) {
                    this.isValidToken = true;
                    this.companyName = invite.companyName || '';
                    if (invite.email) {
                        this.form.patchValue({ email: invite.email });
                        this.form.get('email')?.disable();
                    }
                } else {
                    this.tokenError = 'This invitation has expired or has already been used.';
                }
                this.checkingToken = false;
            },
            error: () => {
                this.tokenError = 'Invalid invitation link.';
                this.checkingToken = false;
            }
        });
    }

    onSubmit() {
        if (this.form.invalid || !this.isValidToken) return;

        this.loading = true;
        this.error = '';

        const { confirmPassword, ...formValue } = this.form.getRawValue();

        const payload = {
            token: this.token,
            ...formValue
        };

        this.authService.registerInvite(payload).subscribe({
            next: () => {
                this.loading = false;
                this.router.navigate(['/app/dashboard']);
            },
            error: (err) => {
                this.loading = false;
                this.error = typeof err.error === 'string' ? err.error : 'Registration failed';
            }
        });
    }
}
