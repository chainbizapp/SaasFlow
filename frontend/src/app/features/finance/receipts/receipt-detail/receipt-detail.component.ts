import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { FinanceService, ReceiptDto } from '../../../../core/services/finance.service';
import { DocumentStatusBadgeComponent } from '../../shared/components/document-status-badge/document-status-badge.component';
@Component({
   selector: 'app-receipt-detail',
   standalone: true,
   imports: [CommonModule, RouterModule, DocumentStatusBadgeComponent, FormsModule],
   template: `
    <div class="p-6 max-w-5xl mx-auto" *ngIf="receipt() as r">
      <!-- Edit Modal -->
      <div *ngIf="isEditModalOpen" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
         <div class="relative mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 class="text-lg font-medium leading-6 text-gray-900 mb-4">Edit Payment Details</h3>
            
            <form (ngSubmit)="saveReceipt()">
               <!-- Payment Method -->
               <div class="mb-4">
                  <label class="block text-sm font-medium text-gray-700">Payment Method</label>
                  <select [(ngModel)]="editForm.paymentMethod" name="paymentMethod" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2">
                     <option [value]="1">Cash</option>
                     <option [value]="2">Bank Transfer</option>
                     <option [value]="3">Cheque</option>
                     <option [value]="4">Credit Card</option>
                  </select>
               </div>

               <!-- Bank Name -->
               <div class="mb-4">
                  <label class="block text-sm font-medium text-gray-700">Bank Name</label>
                  <input type="text" [(ngModel)]="editForm.bankName" name="bankName" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2">
               </div>

               <!-- Bank Branch -->
               <div class="mb-4">
                  <label class="block text-sm font-medium text-gray-700">Bank Branch</label>
                  <input type="text" [(ngModel)]="editForm.bankBranch" name="bankBranch" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2">
               </div>

               <!-- Cheque No / Reference -->
               <div class="mb-4">
                  <label class="block text-sm font-medium text-gray-700">Reference / Cheque No.</label>
                  <input type="text" [(ngModel)]="editForm.referenceNo" name="referenceNo" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2">
               </div>
               
               <!-- Cheque Date -->
               <div class="mb-4">
                  <label class="block text-sm font-medium text-gray-700">Cheque Date</label>
                  <input type="date" [(ngModel)]="editForm.chequeDate" name="chequeDate" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2">
               </div>

               <!-- Notes -->
               <div class="mb-4">
                  <label class="block text-sm font-medium text-gray-700">Notes</label>
                  <textarea [(ngModel)]="editForm.notes" name="notes" rows="3" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2"></textarea>
               </div>

               <div class="flex justify-end gap-2">
                  <button type="button" (click)="closeEditModal()" class="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300">Cancel</button>
                  <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Save</button>
               </div>
            </form>
         </div>
      </div>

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

   isEditModalOpen = false;
   editForm: any = {};

   openEditModal() {
      const r = this.receipt();
      if (!r) return;
      this.editForm = {
         paymentMethod: r.paymentMethod,
         referenceNo: r.referenceNo,
         bankName: r.bankName,
         bankBranch: r.bankBranch,
         chequeDate: r.chequeDate ? new Date(r.chequeDate).toISOString().split('T')[0] : '', // Format for input date
         notes: r.notes,
         receiptDate: r.receiptDate // Required by backend
      };
      this.isEditModalOpen = true;
   }

   closeEditModal() {
      this.isEditModalOpen = false;
   }

   saveReceipt() {
      const r = this.receipt();
      if (!r) return;

      this.financeService.updateReceipt(r.id, {
         ...this.editForm,
         chequeDate: this.editForm.chequeDate ? new Date(this.editForm.chequeDate).toISOString() : undefined
      }).subscribe(updated => {
         this.receipt.set(updated);
         this.closeEditModal();
      });
   }
}
