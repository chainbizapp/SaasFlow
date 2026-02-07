import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    const router = inject(Router);

    return next(req).pipe(
        catchError((error) => {
            if (error.status === 401) {
                // Don't redirect if we are just checking auth status on startup
                // or if we are on the verify-email page trying to verify
                if (!req.url.includes('/auth/me') && !req.url.includes('/verify-email')) {
                    localStorage.removeItem('auth_user');
                    localStorage.removeItem('auth_company');
                    router.navigate(['/login']);
                }
            }
            return throwError(() => error);
        })
    );
};
