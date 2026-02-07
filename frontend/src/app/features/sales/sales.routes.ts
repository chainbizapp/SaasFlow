import { Routes } from '@angular/router';
import { hrAdminGuard } from '../../core/guards/hr-admin.guard';

export const SALES_ROUTES: Routes = [
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
    },
    // Dashboard - Default landing page for Sales module
    {
        path: 'dashboard',
        loadComponent: () => import('./dashboard/sales-dashboard/sales-dashboard.component').then(m => m.SalesDashboardComponent)
    },
    // Landing page with feature overview
    {
        path: 'landing',
        loadComponent: () => import('./sales-landing/sales-landing.component').then(m => m.SalesLandingComponent)
    },
    // Customer Management
    {
        path: 'customers',
        loadComponent: () => import('./customers/customer-list/customer-list.component').then(m => m.CustomerListComponent)
    },
    {
        path: 'customers/new',
        loadComponent: () => import('./customers/customer-form/customer-form.component').then(m => m.CustomerFormComponent)
    },
    {
        path: 'customers/:id',
        loadComponent: () => import('./customers/customer-profile/customer-profile.component').then(m => m.CustomerProfileComponent)
    },
    {
        path: 'customers/:id/edit',
        loadComponent: () => import('./customers/customer-form/customer-form.component').then(m => m.CustomerFormComponent)
    },
    // Quotation Management
    {
        path: 'quotations',
        loadComponent: () => import('./quotations/quotation-list/quotation-list.component').then(m => m.QuotationListComponent)
    },
    {
        path: 'quotations/new',
        loadComponent: () => import('./quotations/quotation-form/quotation-form.component').then(m => m.QuotationFormComponent)
    },
    {
        path: 'quotations/:id',
        loadComponent: () => import('./quotations/quotation-preview/quotation-preview.component').then(m => m.QuotationPreviewComponent)
    },
    {
        path: 'quotations/:id/edit',
        loadComponent: () => import('./quotations/quotation-form/quotation-form.component').then(m => m.QuotationFormComponent)
    },
    // Project Pipeline
    {
        path: 'projects',
        loadComponent: () => import('./projects/project-pipeline/project-pipeline.component').then(m => m.ProjectPipelineComponent)
    },
    {
        path: 'projects/new',
        loadComponent: () => import('./projects/project-form/project-form.component').then(m => m.ProjectFormComponent)
    },
    {
        path: 'projects/:id',
        loadComponent: () => import('./projects/project-detail/project-detail.component').then(m => m.ProjectDetailComponent)
    },
    {
        path: 'projects/:id/edit',
        loadComponent: () => import('./projects/project-form/project-form.component').then(m => m.ProjectFormComponent)
    },
    // Product/Service Catalog
    {
        path: 'catalog',
        loadComponent: () => import('./catalog/catalog-list/catalog-list.component').then(m => m.CatalogListComponent),
        canActivate: [hrAdminGuard]  // Admin-only for catalog management
    },
    {
        path: 'catalog/new',
        loadComponent: () => import('./catalog/catalog-form/catalog-form.component').then(m => m.CatalogFormComponent),
        canActivate: [hrAdminGuard]
    },
    {
        path: 'catalog/:id/edit',
        loadComponent: () => import('./catalog/catalog-form/catalog-form.component').then(m => m.CatalogFormComponent),
        canActivate: [hrAdminGuard]
    },
    // Notifications
    {
        path: 'notifications',
        loadComponent: () => import('./notifications/notification-center/notification-center.component').then(m => m.NotificationCenterComponent)
    },
    {
        path: 'notifications/preferences',
        loadComponent: () => import('./notifications/notification-preferences/notification-preferences.component').then(m => m.NotificationPreferencesComponent)
    }
];
