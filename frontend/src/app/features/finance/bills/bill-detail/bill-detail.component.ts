import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { BillService, Bill } from '../../shared/services/bill.service';
import { DocumentStatusBadgeComponent } from '../../shared/components/document-status-badge/document-status-badge.component';

@Component({
    selector: 'app-bill-detail',
    standalone: true,
    imports: [CommonModule, RouterModule, DocumentStatusBadgeComponent],
    template: `
    <div *ngIf="bill" class="container mx-auto px-4 py-6">
      <div class="flex justify-between items-start mb-6">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Bill {{ bill.billNumber }}</h1>
           <div class="mt-1 flex items-center space-x-2">
            <app-document-status-badge [status]="bill.status"></app-document-status-badge>
            <span class="text-sm text-gray-500">Created on {{ bill.billDate | date:'mediumDate' }}</span>
          </div>
        </div>
        <div class="flex space-x-3">
          <button routerLink="/app/finance/bills" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
            Back
          </button>
          <a *ngIf="bill.status < 3" [routerLink]="['/app/finance/bills', bill.id, 'edit']" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
            Edit
          </a>
          <button *ngIf="bill.status === 1" (click)="approveBill()" class="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700">
            Approve
          </button>
        </div>
      </div>

      <div class="bg-white shadow rounded-lg overflow-hidden mb-6">
         <!-- Bill Header -->
        <div class="px-6 py-4 border-b border-gray-200 bg-gray-50">
           <div class="flex justify-between">
              <div>
                <h3 class="text-sm font-medium text-gray-500 uppercase">Vendor</h3>
                <div class="mt-1 text-lg font-medium text-gray-900">{{ bill.vendor?.companyName }}</div>
                <div class="text-sm text-gray-500">{{ bill.vendor?.address }}</div>
                <div class="text-sm text-gray-500 mt-1">Tax ID: {{ bill.vendor?.taxId }}</div>
              </div>
              <div class="text-right">
                <div class="mb-2">
                  <span class="text-sm text-gray-500">Bill Date:</span>
                  <span class="ml-2 font-medium">{{ bill.billDate | date:'dd/MM/yyyy' }}</span>
                </div>
                <div class="mb-2">
                  <span class="text-sm text-gray-500">Due Date:</span>
                  <span class="ml-2 font-medium">{{ bill.dueDate | date:'dd/MM/yyyy' }}</span>
                </div>
                 <div class="mb-2" *ngIf="bill.vendorInvoiceNumber">
                  <span class="text-sm text-gray-500">Vendor Inv #:</span>
                  <span class="ml-2 font-medium">{{ bill.vendorInvoiceNumber }}</span>
                </div>
              </div>
           </div>
        </div>

        <!-- Line Items -->
        <div class="px-6 py-4">
           <table class="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th class="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                <th class="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">Qty</th>
                <th class="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">Unit Price</th>
                <th class="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
               <tr *ngFor="let item of bill.lineItems">
                <td class="px-3 py-4 text-sm text-gray-900">{{ item.description }}</td>
                <td class="px-3 py-4 text-sm text-gray-900 text-right">{{ item.quantity | number }}</td>
                <td class="px-3 py-4 text-sm text-gray-900 text-right">{{ item.unitPrice | number:'1.2-2' }}</td>
                <td class="px-3 py-4 text-sm text-gray-900 text-right">{{ item.amount | number:'1.2-2' }}</td>
              </tr>
            </tbody>
           </table>
        </div>

        <!-- Totals -->
        <div class="px-6 py-4 bg-gray-50 border-t border-gray-200">
           <div class="flex justify-end">
             <div class="w-64">
                <div class="flex justify-between py-1">
                  <span class="text-sm text-gray-600">Subtotal</span>
                  <span class="text-sm font-medium">{{ bill.subtotal | number:'1.2-2' }}</span>
                </div>
                <div class="flex justify-between py-1">
                  <span class="text-sm text-gray-600">VAT</span>
                  <span class="text-sm font-medium">{{ bill.vatAmount | number:'1.2-2' }}</span>
                </div>
                <div class="flex justify-between py-2 border-t border-gray-200 mt-2">
                  <span class="text-base font-bold text-gray-900">Grand Total</span>
                  <span class="text-base font-bold text-indigo-600">{{ bill.grandTotal | number:'1.2-2' }}</span>
                </div>
                 <div class="flex justify-between py-1 mt-2 text-green-600" *ngIf="bill.amountPaid > 0">
                  <span class="text-sm font-medium">Paid</span>
                  <span class="text-sm font-medium">-{{ bill.amountPaid | number:'1.2-2' }}</span>
                </div>
                 <div class="flex justify-between py-2 border-t border-gray-200 mt-1" *ngIf="bill.amountPaid > 0">
                  <span class="text-base font-bold text-gray-900">Balance Due</span>
                  <span class="text-base font-bold text-red-600">{{ bill.balanceDue | number:'1.2-2' }}</span>
                </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  `
})
export class BillDetailComponent {
    private billService = inject(BillService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);

    bill?: Bill;

    constructor() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadBill(+id);
        }
    }

    loadBill(id: number) {
        this.billService.getById(id).subscribe(bill => {
            this.bill = bill;
        });
    }

    approveBill() {
        if (!this.bill) return;
        if (confirm('Are you sure you want to approve this bill?')) {
            this.billService.updateStatus(this.bill.id, 3).subscribe(() => { // 3 = Approved
                this.loadBill(this.bill!.id);
            });
        }
    }
}
