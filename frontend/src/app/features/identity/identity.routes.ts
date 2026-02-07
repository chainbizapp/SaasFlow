import { Routes } from '@angular/router';

export const IDENTITY_ROUTES: Routes = [
    {
        path: 'login',
        loadComponent: () => import('./login/login.component').then(m => m.LoginComponent)
    },
    {
        path: 'register',
        loadComponent: () => import('./register/register.component').then(m => m.RegisterComponent)
    },
    {
        path: 'helper/verify-email', // Example of nested route
        loadComponent: () => import('./verify-email/verify-email.component').then(m => m.VerifyEmailComponent)
    }
];
