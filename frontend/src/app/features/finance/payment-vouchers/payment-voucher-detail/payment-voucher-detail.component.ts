import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { PaymentVoucherService, PaymentVoucher } from '../../shared/services/payment-voucher.service';
import { DocumentStatusBadgeComponent } from '../../shared/components/document-status-badge/document-status-badge.component';
import { ApprovalActionsComponent } from '../../shared/components/approval-actions/approval-actions.component';

@Component({
  selector: 'app-payment-voucher-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, DocumentStatusBadgeComponent, ApprovalActionsComponent],
  template: `
    <div *ngIf="voucher" class="container mx-auto px-4 py-6">
      <div class="flex justify-between items-start mb-6">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Payment Voucher {{ voucher.voucherNumber }}</h1>
           <div class="mt-1 flex items-center space-x-2">
            <app-document-status-badge [status]="voucher.status"></app-document-status-badge>
            <span class="text-sm text-gray-500">Paid on {{ voucher.paymentDate | date:'mediumDate' }}</span>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <button routerLink="/app/finance/payment-vouchers" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
            Back
          </button>
          
           <!-- Approval Actions Widget -->
           <app-approval-actions 
              [documentType]="'PaymentVoucher'" 
              [documentId]="voucher.id" 
              [status]="getStatusName(voucher.status)"
              [canApprove]="true"
              (statusChanged)="onStatusChange($event)">
           </app-approval-actions>
        </div>
      </div>

      <div class="bg-white shadow rounded-lg overflow-hidden mb-6">
         <!-- Voucher Header -->
        <div class="px-6 py-4 border-b border-gray-200 bg-gray-50">
           <div class="flex justify-between">
              <div>
                <h3 class="text-sm font-medium text-gray-500 uppercase">Vendor</h3>
                <div class="mt-1 text-lg font-medium text-gray-900">{{ voucher.vendor?.companyName }}</div>
                <div class="text-sm text-gray-500">{{ voucher.vendor?.address }}</div>
              </div>
              <div class="text-right">
                <div class="mb-2">
                  <span class="text-sm text-gray-500">Payment Date:</span>
                  <span class="ml-2 font-medium">{{ voucher.paymentDate | date:'dd/MM/yyyy' }}</span>
                </div>
                 <div class="mb-2">
                  <span class="text-sm text-gray-500">Method:</span>
                  <span class="ml-2 font-medium">Bank Transfer</span>
                </div>
              </div>
           </div>
        </div>

        <!-- Allocation Items -->
        <div class="px-6 py-4">
           <h3 class="text-sm font-medium text-gray-900 mb-3">Paid Bills</h3>
           <table class="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th class="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Bill #</th>
                <th class="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">Paid Amount</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
               <tr *ngFor="let item of voucher.allocations">
                <td class="px-3 py-4 text-sm text-gray-900">
                    <a [routerLink]="['/app/finance/bills', item.billId]" class="text-indigo-600 hover:text-indigo-900">{{ item.bill?.billNumber || 'Bill #' + item.billId }}</a>
                </td>
                <td class="px-3 py-4 text-sm text-gray-900 text-right">{{ item.amountAllocated | number:'1.2-2' }}</td>
              </tr>
            </tbody>
           </table>
        </div>

        <!-- Totals -->
        <div class="px-6 py-4 bg-gray-50 border-t border-gray-200">
           <div class="flex justify-end">
             <div class="w-64">
                <div class="flex justify-between py-2 border-t border-gray-200 mt-2">
                  <span class="text-base font-bold text-gray-900">Total Paid</span>
                  <span class="text-base font-bold text-indigo-600">{{ voucher.grossAmount | number:'1.2-2' }}</span>
                </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  `
})
export class PaymentVoucherDetailComponent {
  private voucherService = inject(PaymentVoucherService);
  private route = inject(ActivatedRoute);

  voucher?: PaymentVoucher;

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadVoucher(+id);
    }
  }

  loadVoucher(id: number) {
    this.voucherService.getById(id).subscribe(v => {
      this.voucher = v;
    });
  }

  onStatusChange(newStatus: string) {
    this.loadVoucher(this.voucher!.id);
  }

  getStatusName(status: number): string {
    const map: any = { 1: 'Draft', 2: 'PendingApproval', 3: 'Approved', 4: 'Rejected', 5: 'Issued', 9: 'Cancelled' };
    return map[status] || 'Unknown';
  }
}
