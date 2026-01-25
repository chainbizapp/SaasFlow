import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const user = authService.getUser();

    // Check if user is authenticated and has Admin or CompanyAdmin role
    if (authService.isAuthenticated() && (user?.role === 'Admin' || user?.role === 'CompanyAdmin')) {
        return true;
    }

    // Redirect to dashboard if authenticated but not admin
    if (authService.isAuthenticated()) {
        return router.createUrlTree(['/app/dashboard']);
    }

    // Redirect to login if not authenticated
    return router.createUrlTree(['/login']);
};
