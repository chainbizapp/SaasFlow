import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PaymentVoucherService, PaymentVoucher } from '../../shared/services/payment-voucher.service';
import { DocumentStatusBadgeComponent } from '../../shared/components/document-status-badge/document-status-badge.component';

@Component({
    selector: 'app-payment-voucher-list',
    standalone: true,
    imports: [CommonModule, RouterModule, DocumentStatusBadgeComponent],
    template: `
    <div class="container mx-auto px-4 py-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold text-gray-900">Payment Vouchers</h1>
        <a routerLink="/app/finance/payment-vouchers/new" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          New Voucher
        </a>
      </div>

      <div class="bg-white shadow rounded-lg overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Voucher #</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vendor</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Net Amount</th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr *ngFor="let voucher of vouchers()">
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ voucher.paymentDate | date:'dd/MM/yyyy' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                <a [routerLink]="['/app/finance/payment-vouchers', voucher.id]" class="text-blue-600 hover:text-blue-900">
                  {{ voucher.voucherNumber }}
                </a>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ voucher.vendor?.companyName }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                {{ voucher.netAmount | number:'1.2-2' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-center">
                <app-document-status-badge [status]="voucher.status"></app-document-status-badge>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <a [routerLink]="['/app/finance/payment-vouchers', voucher.id]" class="text-indigo-600 hover:text-indigo-900">View</a>
              </td>
            </tr>
            <tr *ngIf="vouchers().length === 0">
              <td colspan="6" class="px-6 py-4 text-center text-gray-500">No payment vouchers found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class PaymentVoucherListComponent {
    private voucherService = inject(PaymentVoucherService);
    vouchers = signal<PaymentVoucher[]>([]);

    constructor() {
        this.voucherService.getList().subscribe(data => this.vouchers.set(data));
    }
}
