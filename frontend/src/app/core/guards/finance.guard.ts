import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const financeGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const user = authService.getUser();

    // Roles allowed to access finance module
    const allowedRoles = ['Admin', 'CompanyAdmin', 'FinanceAdmin', 'Accountant', 'Approver', 'Viewer'];

    // For specific routes, we might check permissions deeper, but for now access to the module:
    if (authService.isAuthenticated() && user?.role && allowedRoles.includes(user.role)) {
        return true;
    }

    // Redirect to dashboard if authenticated but not authorized
    if (authService.isAuthenticated()) {
        return router.createUrlTree(['/app/dashboard']);
    }

    // Redirect to login if not authenticated
    return router.createUrlTree(['/login']);
};
