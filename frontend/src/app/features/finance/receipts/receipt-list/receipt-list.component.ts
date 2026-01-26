import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FinanceService, ReceiptDto } from '../../../../core/services/finance.service';
import { DocumentStatusBadgeComponent } from '../../shared/components/document-status-badge/document-status-badge.component';

@Component({
    selector: 'app-receipt-list',
    standalone: true,
    imports: [CommonModule, RouterModule, DocumentStatusBadgeComponent],
    template: `
    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <div>
           <h1 class="text-2xl font-bold text-gray-900">Receipts</h1>
           <p class="text-sm text-gray-500">Manage payment receipts</p>
        </div>
        <button [routerLink]="['new']" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
           <span>+ New Receipt</span>
        </button>
      </div>

      <div class="bg-white rounded-lg shadow overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Number</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reference</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr *ngFor="let receipt of receipts()" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap font-medium text-blue-600">
                 <a [routerLink]="[receipt.id]">{{ receipt.receiptNumber }}</a>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                 {{ receipt.receiptDate | date:'dd MMM yyyy' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                 {{ receipt.referenceNo || '-' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-gray-900">
                 {{ receipt.totalReceivedAmount | number:'1.2-2' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-center">
                 <app-document-status-badge [status]="mapStatus(receipt.status)"></app-document-status-badge>
              </td>
            </tr>
            <tr *ngIf="receipts().length === 0">
               <td colspan="5" class="px-6 py-12 text-center text-gray-500">
                  No receipts found.
               </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class ReceiptListComponent {
    private financeService = inject(FinanceService);
    receipts = signal<ReceiptDto[]>([]);

    constructor() {
        this.financeService.getReceipts().subscribe(data => this.receipts.set(data));
    }

    mapStatus(status: number): string {
        const statuses = ['Draft', 'Pending Approval', 'Approved', 'Rejected', 'Cancelled', 'Issued', 'Overdue', 'Paid', 'Partial'];
        return statuses[status] || 'Unknown';
    }
}
