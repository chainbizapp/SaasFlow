import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FinanceService, FinanceInvoice } from '../../../../core/services/finance.service';
import { DocumentStatusBadgeComponent } from '../../shared/components/document-status-badge/document-status-badge.component';

@Component({
  selector: 'app-invoice-list',
  standalone: true,
  imports: [CommonModule, RouterModule, DocumentStatusBadgeComponent],
  template: `
    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <div>
           <h1 class="text-2xl font-bold text-gray-900">Invoices</h1>
           <p class="text-sm text-gray-500">Manage accounts receivable</p>
        </div>
        <button [routerLink]="['new']" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
           <span>+ New Invoice</span>
        </button>
      </div>

      <div class="bg-white rounded-lg shadow overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Number</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PO No.</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr *ngFor="let inv of invoices()" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap font-medium text-blue-600">
                 <a [routerLink]="[inv.id]">{{ inv.invoiceNumber }}</a>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                 {{ inv.issueDate | date:'dd MMM yyyy' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                 {{ inv.poNumber || '-' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                 {{ inv.customer?.companyName || 'Customer #' + inv.customerId }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-gray-900">
                 {{ inv.grandTotal | number:'1.2-2' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-center">
                 <app-document-status-badge [status]="inv.status"></app-document-status-badge>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm">
                 <div class="flex justify-end gap-2">
                     <ng-container *ngIf="inv.status === 1">
                         <a [routerLink]="[inv.id, 'edit']" class="text-indigo-600 hover:text-indigo-900" title="Edit">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                         </a>
                         <button (click)="deleteInvoice(inv.id)" class="text-red-600 hover:text-red-900" title="Delete">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                         </button>
                     </ng-container>
                 </div>
              </td>
            </tr>
            <tr *ngIf="invoices().length === 0">
               <td colspan="6" class="px-6 py-12 text-center text-gray-500">
                  No invoices found. Create one to get started.
               </td>
            </tr>
          </tbody>
        </table>
      </div>
      <!-- Confirmation Modal -->
      <div *ngIf="confirmModal.isOpen" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
        <div class="relative p-6 border w-96 shadow-xl rounded-lg bg-white">
            <div class="flex items-start gap-4">
                <div [ngClass]="{
                    'bg-blue-100 text-blue-600': confirmModal.type === 'info',
                    'bg-green-100 text-green-600': confirmModal.type === 'success',
                    'bg-red-100 text-red-600': confirmModal.type === 'warning'
                }" class="flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full">
                    <svg *ngIf="confirmModal.type === 'warning'" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
                         <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                    </svg>
                </div>
                <div class="flex-1">
                    <h3 class="text-lg font-semibold text-gray-900 mb-1">{{ confirmModal.title }}</h3>
                    <p class="text-sm text-gray-500">{{ confirmModal.message }}</p>
                </div>
            </div>
            <div class="flex justify-end gap-3 mt-6">
                <button (click)="confirmModal.isOpen = false" class="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm">Cancel</button>
                <button (click)="onConfirm()" class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium text-sm shadow-sm transition-colors">Confirm</button>
            </div>
        </div>
      </div>
    </div>
  `
})
export class InvoiceListComponent {
  private financeService = inject(FinanceService);
  invoices = signal<FinanceInvoice[]>([]);

  confirmModal = {
    isOpen: false,
    title: '',
    message: '',
    type: 'warning' as 'info' | 'success' | 'warning',
    action: () => { }
  };

  constructor() {
    this.loadInvoices();
  }

  loadInvoices() {
    this.financeService.getInvoices().subscribe(data => {
      this.invoices.set(data);
    });
  }

  openConfirm(title: string, message: string, action: () => void, type: 'info' | 'success' | 'warning' = 'warning') {
    this.confirmModal = {
      isOpen: true,
      title,
      message,
      type,
      action
    };
  }

  onConfirm() {
    this.confirmModal.isOpen = false;
    this.confirmModal.action();
  }

  deleteInvoice(id: number) {
    this.openConfirm('Delete Invoice', 'Are you sure you want to delete this invoice? This action cannot be undone.', () => {
      this.financeService.deleteInvoice(id).subscribe({
        next: () => {
          this.loadInvoices();
        },
        error: (err) => console.error('Error deleting invoice', err)
      });
    }, 'warning');
  }

}
