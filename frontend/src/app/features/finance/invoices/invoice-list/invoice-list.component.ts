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
                 <a [routerLink]="[inv.id, 'edit']" class="text-indigo-600 hover:text-indigo-900">Edit</a>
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
    </div>
  `
})
export class InvoiceListComponent {
  private financeService = inject(FinanceService);
  invoices = signal<FinanceInvoice[]>([]);

  constructor() {
    this.loadInvoices();
  }

  loadInvoices() {
    this.financeService.getInvoices().subscribe(data => {
      this.invoices.set(data);
    });
  }

}
