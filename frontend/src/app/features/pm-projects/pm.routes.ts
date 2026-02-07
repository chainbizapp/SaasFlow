import { Routes } from '@angular/router';

export const PM_ROUTES: Routes = [
    {
        path: '',
        pathMatch: 'full',
        redirectTo: 'projects'
    },
    {
        path: 'projects',
        loadComponent: () =>
            import('./components/project-list/project-list.component')
                .then(m => m.ProjectListComponent),
        title: 'Projects'
    },
    {
        path: 'projects/:id',
        loadComponent: () =>
            import('./components/project-detail/project-detail.component')
                .then(m => m.ProjectDetailComponent),
        title: 'Project Details'
    }
];
