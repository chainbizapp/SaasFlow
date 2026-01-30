import { Routes } from '@angular/router';
import { hrAdminGuard } from '../../core/guards/hr-admin.guard';

export const HR_ROUTES: Routes = [
    {
        path: '',
        redirectTo: 'employees',
        pathMatch: 'full'
    },
    // Employee Management
    {
        path: 'employees',
        loadComponent: () => import('./employees/employee-list/employee-list.component').then(m => m.EmployeeListComponent),
        canActivate: [hrAdminGuard]
    },
    {
        path: 'employees/new',
        loadComponent: () => import('./employees/employee-form/employee-form.component').then(m => m.EmployeeFormComponent),
        canActivate: [hrAdminGuard]
    },
    {
        path: 'employees/:id',
        loadComponent: () => import('./employees/employee-profile/employee-profile.component').then(m => m.EmployeeProfileComponent),
        canActivate: [hrAdminGuard]
    },
    {
        path: 'employees/:employeeId/cv',
        loadComponent: () => import('./cv/cv-editor.component').then(m => m.CvEditorComponent)
    },
    {
        path: 'my-cv',
        loadComponent: () => import('./cv/my-cv.component').then(m => m.MyCvComponent)
    },
    {
        path: 'org-chart',
        loadComponent: () => import('./employees/org-chart/org-chart.component').then(m => m.OrgChartComponent)
    },
    // Departments
    {
        path: 'departments',
        loadComponent: () => import('./departments/department-list/department-list.component').then(m => m.DepartmentListComponent),
        canActivate: [hrAdminGuard]
    },
    // Attendance
    {
        path: 'attendance',
        loadComponent: () => import('./attendance/attendance-list/attendance-list.component').then(m => m.AttendanceListComponent),
        canActivate: [hrAdminGuard]
    },
    {
        path: 'check-in',
        loadComponent: () => import('./attendance/check-in/check-in.component').then(m => m.CheckInComponent)
    },
    {
        path: 'my-attendance',
        loadComponent: () => import('./attendance/my-attendance/my-attendance.component').then(m => m.MyAttendanceComponent)
    },
    // Schedules
    {
        path: 'schedules',
        loadComponent: () => import('./schedules/schedule-list/schedule-list.component').then(m => m.ScheduleListComponent),
        canActivate: [hrAdminGuard]
    },
    // Requests
    {
        path: 'requests/overtime',
        loadComponent: () => import('./requests/ot-request/ot-request.component').then(m => m.OTRequestComponent)
    },
    {
        path: 'requests/wfh',
        loadComponent: () => import('./requests/wfh-request/wfh-request.component').then(m => m.WFHRequestComponent)
    },
    {
        path: 'requests/approval',
        loadComponent: () => import('./requests/request-approval/request-approval.component').then(m => m.RequestApprovalComponent),
        canActivate: [hrAdminGuard]
    },
    {
        path: 'settings',
        loadChildren: () => import('./settings/settings-module').then(m => m.SettingsModule),
        canActivate: [hrAdminGuard]
    }
];
