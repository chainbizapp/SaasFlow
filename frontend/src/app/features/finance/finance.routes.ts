import { Routes } from '@angular/router';
import { financeGuard } from '../../core/guards/finance.guard';

export const financeRoutes: Routes = [
    {
        path: '',
        canActivate: [financeGuard],
        children: [
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full'
            },
            // Dashboard (Placeholder)
            {
                path: 'dashboard',
                loadComponent: () => import('./dashboard/dashboard.component').then(m => m.FinanceDashboardComponent)
            },
            // Invoices
            {
                path: 'invoices',
                loadComponent: () => import('./invoices/invoice-list/invoice-list.component').then(m => m.InvoiceListComponent)
            },
            {
                path: 'invoices/new',
                loadComponent: () => import('./invoices/invoice-form/invoice-form.component').then(m => m.InvoiceFormComponent)
            },
            {
                path: 'invoices/:id',
                loadComponent: () => import('./invoices/invoice-detail/invoice-detail.component').then(m => m.InvoiceDetailComponent)
            },
            {
                path: 'invoices/:id/edit',
                loadComponent: () => import('./invoices/invoice-form/invoice-form.component').then(m => m.InvoiceFormComponent)
            },
            // Receipts
            {
                path: 'receipts',
                loadComponent: () => import('./receipts/receipt-list/receipt-list.component').then(m => m.ReceiptListComponent)
            },
            {
                path: 'receipts/new',
                loadComponent: () => import('./receipts/receipt-form/receipt-form.component').then(m => m.ReceiptFormComponent)
            },
            {
                path: 'receipts/:id',
                loadComponent: () => import('./receipts/receipt-detail/receipt-detail.component').then(m => m.ReceiptDetailComponent)
            },
            // Vendors (AP)
            {
                path: 'vendors',
                loadComponent: () => import('./vendors/vendor-list/vendor-list.component').then(m => m.VendorListComponent)
            },
            {
                path: 'vendors/new',
                loadComponent: () => import('./vendors/vendor-form/vendor-form.component').then(m => m.VendorFormComponent)
            },
            {
                path: 'vendors/:id/edit',
                loadComponent: () => import('./vendors/vendor-form/vendor-form.component').then(m => m.VendorFormComponent)
            },
            // Bills (AP)
            {
                path: 'bills',
                loadComponent: () => import('./bills/bill-list/bill-list.component').then(m => m.BillListComponent)
            },
            {
                path: 'bills/new',
                loadComponent: () => import('./bills/bill-form/bill-form.component').then(m => m.BillFormComponent)
            },
            {
                path: 'bills/:id',
                loadComponent: () => import('./bills/bill-detail/bill-detail.component').then(m => m.BillDetailComponent)
            },
            {
                path: 'bills/:id/edit',
                loadComponent: () => import('./bills/bill-form/bill-form.component').then(m => m.BillFormComponent)
            },
            // Payment Vouchers (AP)
            {
                path: 'payment-vouchers',
                loadComponent: () => import('./payment-vouchers/payment-voucher-list/payment-voucher-list.component').then(m => m.PaymentVoucherListComponent)
            },
            {
                path: 'payment-vouchers/new',
                loadComponent: () => import('./payment-vouchers/payment-voucher-form/payment-voucher-form.component').then(m => m.PaymentVoucherFormComponent)
            },
            {
                path: 'payment-vouchers/:id',
                loadComponent: () => import('./payment-vouchers/payment-voucher-detail/payment-voucher-detail.component').then(m => m.PaymentVoucherDetailComponent)
            },
            // Reports
            {
                path: 'reports',
                loadComponent: () => import('./reports/finance-reports.component').then(m => m.FinanceReportsComponent)
            },
            {
                path: 'reports/ar-aging',
                loadComponent: () => import('./reports/ar-aging-report/ar-aging-report.component').then(m => m.ArAgingReportComponent)
            },
            {
                path: 'reports/ap-aging',
                loadComponent: () => import('./reports/ap-aging-report/ap-aging-report.component').then(m => m.ApAgingReportComponent)
            },
            {
                path: 'reports/trial-balance',
                loadComponent: () => import('./reports/trial-balance/trial-balance.component').then(m => m.TrialBalanceComponent)
            },
            {
                path: 'reports/sales-by-period',
                loadComponent: () => import('./reports/sales-report/sales-report.component').then(m => m.SalesReportComponent)
            },
            // Chart of Accounts (GL)
            {
                path: 'accounts',
                loadComponent: () => import('./accounts/chart-of-accounts/chart-of-accounts.component').then(m => m.ChartOfAccountsComponent)
            },
            {
                path: 'accounts/new',
                loadComponent: () => import('./accounts/account-form/account-form.component').then(m => m.AccountFormComponent)
            },
            {
                path: 'accounts/:id/edit',
                loadComponent: () => import('./accounts/account-form/account-form.component').then(m => m.AccountFormComponent)
            },
            // Journal Entries (GL)
            {
                path: 'journal-entries',
                loadComponent: () => import('./journal-entries/entry-list/entry-list.component').then(m => m.EntryListComponent)
            },
            {
                path: 'journal-entries/new',
                loadComponent: () => import('./journal-entries/entry-form/entry-form.component').then(m => m.EntryFormComponent)
            },
            {
                path: 'journal-entries/:id',
                loadComponent: () => import('./journal-entries/entry-detail/entry-detail.component').then(m => m.EntryDetailComponent)
            },
            // Approvals
            {
                path: 'approvals',
                loadComponent: () => import('./approvals/pending-list/pending-list.component').then(m => m.PendingListComponent)
            }
        ]
    }
];
