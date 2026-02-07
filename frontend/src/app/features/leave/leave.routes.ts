import { Routes } from '@angular/router';

export const LEAVE_ROUTES: Routes = [
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
    },
    {
        path: 'dashboard',
        loadComponent: () => import('../dashboard/dashboard.component').then(m => m.DashboardComponent)
    },
    // {
    //     path: 'request',
    //     loadComponent: () => import('./request/request.component').then(m => m.RequestComponent)
    // }
];
