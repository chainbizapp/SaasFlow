import { Routes } from '@angular/router';

export const TASK_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () => import('./components/board/board.component').then(m => m.BoardComponent)
    },
    {
        path: 'performance',
        loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.TaskDashboardComponent)
    }
];
