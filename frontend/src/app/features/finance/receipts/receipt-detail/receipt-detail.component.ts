import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { FinanceService, ReceiptDto } from '../../../../core/services/finance.service';
import { DocumentStatusBadgeComponent } from '../../shared/components/document-status-badge/document-status-badge.component';

@Component({
   selector: 'app-receipt-detail',
   standalone: true,
   imports: [CommonModule, RouterModule, DocumentStatusBadgeComponent],
   template: `
    <div class="p-6 max-w-5xl mx-auto" *ngIf="receipt() as r">
      <!-- Header -->
      <div class="flex justify-between items-start mb-6">
        <div>
           <div class="flex items-center gap-3 mb-1">
             <h1 class="text-2xl font-bold text-gray-900">{{ r.receiptNumber }}</h1>
             <app-document-status-badge [status]="mapStatus(r.status)"></app-document-status-badge>
           </div>
           <p class="text-sm text-gray-500">
             Date: {{ r.receiptDate | date:'dd MMM yyyy' }}
           </p>
        </div>
        
        <div class="flex gap-2">
           <button routerLink="../" class="px-3 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 text-sm">Back</button>
           <button (click)="preview()" class="px-3 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 text-sm">Preview</button>
           <button (click)="print()" class="px-3 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 text-sm">Print</button>
        </div>
      </div>

      <!-- Content -->
      <div class="bg-white shadow rounded-lg overflow-hidden">
         <div class="p-6 border-b border-gray-100 grid grid-cols-2 gap-8">
            <div>
               <h3 class="text-xs font-semibold text-gray-500 uppercase mb-1">Payment Details</h3>
               <div class="text-sm"><span class="text-gray-500">Method:</span> {{ getPaymentMethod(r.paymentMethod) }}</div>
               <div class="text-sm"><span class="text-gray-500">Reference:</span> {{ r.referenceNo || '-' }}</div>
               <div class="text-sm mt-2"><span class="text-gray-500">Notes:</span> {{ r.notes || '-' }}</div>
            </div>
            <div class="text-right">
               <h3 class="text-xs font-semibold text-gray-500 uppercase mb-1">Total Received</h3>
               <div class="text-2xl font-bold text-blue-600">{{ r.totalReceivedAmount | number:'1.2-2' }}</div>
            </div>
         </div>

         <!-- Allocations -->
         <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
               <tr>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Paid For Invoice</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">WHT Deducted</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Allocated Amount</th>
               </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
               <tr *ngFor="let alloc of r.allocations">
                  <td class="px-6 py-4 text-sm font-medium text-gray-900">
                     <a [routerLink]="['../../invoices', alloc.invoiceId]" class="text-blue-600 hover:underline">{{ alloc.invoiceNumber }}</a>
                  </td>
                  <td class="px-6 py-4 text-sm text-gray-500 text-right">{{ alloc.whtDeductedAmount | number:'1.2-2' }}</td>
                  <td class="px-6 py-4 text-sm text-gray-900 font-medium text-right">{{ alloc.allocatedAmount | number:'1.2-2' }}</td>
               </tr>
            </tbody>
         </table>
      </div>
    </div>
  `
})
export class ReceiptDetailComponent {
   private route = inject(ActivatedRoute);
   private financeService = inject(FinanceService);
   receipt = signal<ReceiptDto | null>(null);

   constructor() {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
         this.financeService.getReceipt(parseInt(id)).subscribe(data => this.receipt.set(data));
      }
   }

   getPaymentMethod(id: number): string {
      const methods = ['Unknown', 'Cash', 'Bank Transfer', 'Cheque', 'Credit Card'];
      return methods[id] || 'Unknown';
   }

   mapStatus(status: number): string {
      const statuses = ['Draft', 'Pending Approval', 'Approved', 'Rejected', 'Cancelled', 'Issued', 'Overdue', 'Paid', 'Partial'];
      return statuses[status] || 'Unknown';
   }

   print() {
      const r = this.receipt();
      if (r) {
         this.financeService.downloadReceiptPdf(r.id, r.receiptNumber);
      }
   }
   preview() {
      const r = this.receipt();
      if (r) {
         this.financeService.previewReceiptPdf(r.id, r.receiptNumber);
      }
   }
}
