import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Guard that allows access for HR Admin and Company Admin roles.
 * HR Admin is a distinct role, but Company Admin inherits HR Admin permissions.
 */
export const hrAdminGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const user = authService.getUser();

    // Check if user is authenticated and has HR Admin or Admin role
    const hrAdminRoles = ['Admin', 'CompanyAdmin', 'HRAdmin'];
    if (authService.isAuthenticated() && user?.role && hrAdminRoles.includes(user.role)) {
        return true;
    }

    // Redirect to dashboard if authenticated but not HR admin
    if (authService.isAuthenticated()) {
        return router.createUrlTree(['/app/dashboard']);
    }

    // Redirect to login if not authenticated
    return router.createUrlTree(['/auth/login']);
};
