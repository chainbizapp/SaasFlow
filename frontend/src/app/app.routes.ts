import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
    // Landing Page (Public)
    {
        path: '',
        loadComponent: () => import('./features/landing/landing.component').then(m => m.LandingComponent),
        pathMatch: 'full'
    },

    // Identity Feature (Lazy Loaded)
    // This demonstrates the Shell architecture where features are loaded independently
    {
        path: 'auth',
        loadChildren: () => import('./features/identity/identity.routes').then(m => m.IDENTITY_ROUTES)
    },
    // Redirects for backward compatibility
    { path: 'login', redirectTo: 'auth/login', pathMatch: 'full' },
    { path: 'register', redirectTo: 'auth/register', pathMatch: 'full' },
    { path: 'verify-email', redirectTo: 'auth/helper/verify-email', pathMatch: 'full' },

    // Main App Shell
    {
        path: 'app',
        component: MainLayoutComponent,
        canActivate: [authGuard],
        children: [
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full'
            },
            // Leave Feature (Proposed Future Module)
            // {
            //    path: 'leave',
            //    loadChildren: () => import('./features/leave/leave.routes').then(m => m.LEAVE_ROUTES)
            // },

            // Current Direct Implementations (To be moved to Leave Feature)
            {
                path: 'dashboard',
                loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
            },
            {
                path: 'team',
                loadComponent: () => import('./features/dashboard/team/team.component').then(m => m.TeamComponent),
                canActivate: [adminGuard]
            },
            {
                path: 'company',
                loadComponent: () => import('./features/dashboard/company/company.component').then(m => m.CompanyComponent),
                canActivate: [adminGuard]
            },
            {
                path: 'calendar',
                loadComponent: () => import('./features/dashboard/calendar/calendar.component').then(m => m.CalendarComponent)
            },
            {
                path: 'reports',
                loadComponent: () => import('./features/reports/reports.component').then(m => m.ReportsComponent),
                canActivate: [adminGuard]
            },
            // HR Module (Lazy Loaded)
            {
                path: 'hr',
                loadChildren: () => import('./features/hr/hr.routes').then(m => m.HR_ROUTES)
            },
            // Sales Module (Lazy Loaded)
            {
                path: 'sales',
                loadChildren: () => import('./features/sales/sales.routes').then(m => m.SALES_ROUTES)
            },
            // Finance & Accounting Module (Lazy Loaded)
            {
                path: 'finance',
                loadChildren: () => import('./features/finance/finance.routes').then(m => m.financeRoutes)
            },
            // Task Tracking (Lazy Loaded)
            {
                path: 'tasks',
                loadChildren: () => import('./features/tasks/tasks.routes').then(m => m.TASK_ROUTES)
            },
            // Project Management (Lazy Loaded)
            {
                path: 'pm',
                loadChildren: () => import('./features/pm-projects/pm.routes').then(m => m.PM_ROUTES)
            }
        ]
    },
    // Redirect old paths to new /app prefix
    { path: 'dashboard', redirectTo: 'app/dashboard', pathMatch: 'full' },
    { path: 'team', redirectTo: 'app/team', pathMatch: 'full' },
    { path: 'company', redirectTo: 'app/company', pathMatch: 'full' },
    { path: 'calendar', redirectTo: 'app/calendar', pathMatch: 'full' },
    { path: 'reports', redirectTo: 'app/reports', pathMatch: 'full' },
];

