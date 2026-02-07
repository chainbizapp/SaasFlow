import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.css']
})
export class LoginComponent {
    private fb = inject(FormBuilder);
    private authService = inject(AuthService);
    private router = inject(Router);

    form = this.fb.group({
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required]]
    });

    error = '';
    loading = false;

    onSubmit() {
        if (this.form.invalid) return;

        this.loading = true;
        this.error = '';

        const { email, password } = this.form.value;

        if (email && password) {
            this.authService.login({ email, password }).subscribe({
                next: () => {
                    this.loading = false;
                    this.router.navigate(['/app/dashboard']);
                },
                error: (err) => {
                    this.loading = false;
                    console.error('Login error', err);
                    this.error = 'Invalid email or password';
                }
            });
        }
    }
}
