import { Component, inject, signal, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { FinanceService, FinanceInvoice } from '../../../../core/services/finance.service';
import { DocumentStatusBadgeComponent } from '../../shared/components/document-status-badge/document-status-badge.component';
import { ApprovalActionsComponent } from '../../shared/components/approval-actions/approval-actions.component';

@Component({
   selector: 'app-invoice-detail',
   standalone: true,
   imports: [CommonModule, RouterModule, FormsModule, DocumentStatusBadgeComponent, ApprovalActionsComponent],
   template: `
    <div class="p-6 max-w-5xl mx-auto" *ngIf="invoice() as inv">
      <!-- Header / Actions -->
      <div class="flex justify-between items-start mb-6">
        <div>
           <div class="flex items-center gap-3 mb-1">
             <h1 class="text-2xl font-bold text-gray-900">{{ inv.invoiceNumber }}</h1>
             <app-document-status-badge [status]="inv.status"></app-document-status-badge>
           </div>
           <p class="text-sm text-gray-500">
             Issued: {{ inv.issueDate | date:'dd MMM yyyy' }} | Due: {{ inv.dueDate | date:'dd MMM yyyy' }}
           </p>
        </div>
        
        <div class="flex gap-2 items-center">
           <button routerLink="../" class="px-3 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 text-sm">Back</button>
           
           <!-- Draft Edit -->
           <ng-container *ngIf="inv.status === 1"> <!-- Draft = 1 -->
              <button [routerLink]="['edit']" class="px-3 py-2 border border-blue-600 text-blue-600 rounded hover:bg-blue-50 text-sm">Edit</button>
           </ng-container>

           <!-- Approval Actions Widget -->
           <app-approval-actions 
              [documentType]="'Invoice'" 
              [documentId]="inv.id" 
              [status]="getStatusName(inv.status)"
              [canApprove]="true"
              (statusChanged)="onStatusChange($event)">
           </app-approval-actions>

           <!-- Print Action -->
           <button (click)="print()" class="px-3 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 text-sm flex items-center gap-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
              Print / PDF
           </button>
        </div>
      </div>

      <!-- Document Body -->
      <div class="bg-white shadow rounded-lg overflow-hidden">
         <!-- Info Grid -->
         <div class="p-6 grid grid-cols-2 gap-8 border-b border-gray-100">
            <div>
               <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Bill To</h3>
               <div class="text-gray-900 font-medium">{{ inv.customer?.companyName || 'Customer #' + inv.customerId }}</div>
               <div class="text-gray-500 text-sm mt-1">Tax ID: {{ inv.customer?.taxId || '-' }}</div>
               <div class="text-gray-500 text-sm whitespace-pre-line">{{ inv.customer?.address || '-' }}</div>
            </div>
            <div class="text-right">
               <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Details</h3>
               <div class="text-sm"><span class="text-gray-500">PO No.:</span> {{ inv.poNumber || '-' }}</div>
               <div class="text-sm"><span class="text-gray-500">Reference:</span> {{ inv.referenceNo || '-' }}</div>
               
               <!-- PO Document Upload -->
               <div class="text-sm mt-1">
                   <span class="text-gray-500">PO Document:</span>
                   <ng-container *ngIf="inv.poDocumentPath; else uploadBtn">
                       <a [href]="getPoUrl(inv.poDocumentPath)" target="_blank" class="text-blue-600 hover:underline ml-1">View</a>
                       <button (click)="openPoModal()" class="text-xs text-gray-400 hover:text-gray-600 ml-2" title="Update PO or File">(Update)</button>
                   </ng-container>
                   <ng-template #uploadBtn>
                       <button (click)="openPoModal()" class="text-blue-600 hover:underline ml-1">Attach PO</button>
                   </ng-template>
               </div>

               <div class="text-sm"><span class="text-gray-500">Payment Term:</span> NET 30</div>
            </div>
         </div>

         <!-- Line Items -->
         <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
               <tr>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Qty</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Price</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Disc.</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
               </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
               <tr *ngFor="let item of inv.lineItems">
                  <td class="px-6 py-4 text-sm text-gray-900">{{ item.description }}</td>
                  <td class="px-6 py-4 text-sm text-gray-900 text-right">{{ item.quantity | number }} {{ item.unit }}</td>
                  <td class="px-6 py-4 text-sm text-gray-900 text-right">{{ item.unitPrice | number:'1.2-2' }}</td>
                  <td class="px-6 py-4 text-sm text-gray-500 text-right">{{ item.discountValue | number:'1.2-2' }}</td>
                  <td class="px-6 py-4 text-sm text-gray-900 font-medium text-right">{{ item.lineTotal | number:'1.2-2' }}</td>
               </tr>
            </tbody>
         </table>

         <!-- Totals -->
         <div class="p-6 bg-gray-50 border-t border-gray-200">
            <div class="flex flex-col items-end gap-2 text-sm">
               <div class="w-64 flex justify-between">
                  <span class="text-gray-500">Subtotal</span>
                  <span class="font-medium">{{ inv.subtotal | number:'1.2-2' }}</span>
               </div>
               <div class="w-64 flex justify-between" *ngIf="inv.discountValue > 0">
                  <span class="text-gray-500">Discount</span>
                  <span class="font-medium text-red-600">-{{ inv.discountValue | number:'1.2-2' }}</span>
               </div>
               <div class="w-64 flex justify-between">
                  <span class="text-gray-500">VAT ({{ inv.vatRate }}%)</span>
                  <span class="font-medium">{{ inv.vatAmount | number:'1.2-2' }}</span>
               </div>
               <div class="w-64 flex justify-between pt-2 border-t border-gray-200">
                  <span class="text-base font-bold text-gray-900">Grand Total</span>
                  <span class="text-base font-bold text-blue-600">{{ inv.grandTotal | number:'1.2-2' }}</span>
               </div>
               <div class="w-64 flex justify-between text-xs text-gray-500 pt-1">
                  <span>WHT ({{ inv.whtRate }}%)</span>
                  <span>{{ inv.whtAmount | number:'1.2-2' }}</span>
               </div>
            </div>
         </div>
         
         <div *ngIf="inv.notes" class="px-6 py-4 border-t border-gray-200 text-sm text-gray-600">
            <strong class="block text-xs uppercase text-gray-500 mb-1">Notes</strong>
            {{ inv.notes }}
         </div>
      </div>
    </div>

    <!-- PO Upload/Edit Modal -->
    <div *ngIf="poModal.isOpen" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
        <div class="relative p-6 border w-96 shadow-xl rounded-lg bg-white">
            <div class="mb-4">
                <h3 class="text-lg font-semibold text-gray-900">PO Information</h3>
            </div>
            
            <div class="space-y-4">
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">PO Number (Reference)</label>
                    <input type="text" [(ngModel)]="poModal.poNumber" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                </div>

                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Upload File (Optional)</label>
                    <input #fileInput type="file" (change)="onPoFileSelected($event)" accept=".pdf,.jpg,.png,.webp" class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100">
                    <p class="mt-1 text-xs text-gray-500">Max 5MB (PDF, JPG, PNG)</p>
                </div>
            </div>

            <div class="flex justify-end gap-3 mt-6">
                <button (click)="closePoModal()" class="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm">Cancel</button>
                <button (click)="savePo()" [disabled]="isUploading()" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-sm shadow-sm transition-colors flex items-center gap-2">
                    <span *ngIf="isUploading()" class="animate-spin h-3 w-3 border-2 border-white border-t-transparent rounded-full"></span>
                    Save
                </button>
            </div>
        </div>
    </div>
  `
})
export class InvoiceDetailComponent {
   private route = inject(ActivatedRoute);
   private financeService = inject(FinanceService);
   invoice = signal<FinanceInvoice | null>(null);

   poModal = {
      isOpen: false,
      poNumber: ''
   };
   selectedFile: File | null = null;
   isUploading = signal<boolean>(false);

   @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;

   constructor() {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
         this.loadInvoice(parseInt(id));
      }
   }

   loadInvoice(id: number) {
      this.financeService.getInvoice(id).subscribe(data => this.invoice.set(data));
   }

   onStatusChange(newStatus: string) {
      this.loadInvoice(this.invoice()!.id);
   }

   getStatusName(status: number): string {
      const map: any = { 1: 'Draft', 2: 'PendingApproval', 3: 'Approved', 4: 'Rejected', 5: 'Issued', 9: 'Cancelled' };
      return map[status] || 'Unknown';
   }

   getPoUrl(path: string | undefined): string {
      if (!path) return '';
      return this.financeService.getPoDocumentUrl(path);
   }

   openPoModal() {
      this.poModal.poNumber = this.invoice()?.poNumber || '';
      this.selectedFile = null;
      this.poModal.isOpen = true;
   }

   closePoModal() {
      this.poModal.isOpen = false;
   }

   onPoFileSelected(event: Event) {
      const element = event.target as HTMLInputElement;
      this.selectedFile = element.files?.[0] || null;
   }

   savePo() {
      if (!this.invoice()) return;

      this.isUploading.set(true);
      const poNum = this.poModal.poNumber.trim() || undefined; // Send undefined if empty to skip update? Or allowed to clear? Backend keeps if null. Let's send what we have. API logic says if (poNumber != null) update. If user wants to clear, we might need explicitly empty string handling. For now, we assume user just updates.

      this.financeService.uploadPoDocument(this.invoice()!.id, this.selectedFile, poNum).subscribe({
         next: (res) => {
            const current = this.invoice()!;
            this.invoice.set({
               ...current,
               poDocumentPath: res.poDocumentPath || current.poDocumentPath,
               poNumber: res.poNumber || current.poNumber
            });
            this.isUploading.set(false);
            this.closePoModal();
         },
         error: (err) => {
            console.error('Failed to save PO info', err);
            this.isUploading.set(false);
            alert('Failed to save PO information');
         }
      });
   }

   print() {
      const inv = this.invoice();
      if (inv) {
         this.financeService.openPdf(inv.id, inv.invoiceNumber);
      }
   }
}
