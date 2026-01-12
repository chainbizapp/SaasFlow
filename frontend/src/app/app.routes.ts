import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
    {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
    },
    {
        path: 'invite/register',
        loadComponent: () => import('./features/auth/invite-signup/invite-signup.component').then(m => m.InviteSignupComponent)
    },
    {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
    },
    {
        path: 'verify-email',
        loadComponent: () => import('./features/auth/verify-email/verify-email.component').then(m => m.VerifyEmailComponent)
    },
    {
        path: '',
        component: MainLayoutComponent,
        canActivate: [authGuard],
        children: [
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full'
            },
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
            }
        ]
    }
];
