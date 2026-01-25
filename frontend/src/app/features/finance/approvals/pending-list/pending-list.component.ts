import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApprovalService, PendingApprovalDto } from '../../shared/services/approval.service';

@Component({
  selector: 'app-pending-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="p-6">
      <h1 class="text-2xl font-bold text-gray-900 mb-6">Pending Approvals</h1>
      
      <div class="bg-white shadow rounded-lg overflow-hidden">
         <table class="min-w-full divide-y divide-gray-200">
           <thead class="bg-gray-50">
             <tr>
               <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Document</th>
               <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reference</th>
               <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
               <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Requested By</th>
               <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
               <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Action</th>
             </tr>
           </thead>
           <tbody class="divide-y divide-gray-200 bg-white">
             <tr *ngFor="let item of items()" class="hover:bg-gray-50">
               <td class="px-6 py-4">
                 <div class="text-sm font-medium text-blue-600">
                    {{ item.documentNumber }}
                 </div>
                 <div class="text-xs text-gray-500">
                    {{ getTypeName(item.documentType) }}
                 </div>
               </td>
               <td class="px-6 py-4 text-sm text-gray-900">{{ item.reference }}</td>
               <td class="px-6 py-4 text-sm text-gray-500">{{ item.date | date:'dd MMM yyyy' }}</td>
               <td class="px-6 py-4 text-sm text-gray-500">
                 <div>{{ item.requestedBy }}</div>
                 <div class="text-xs">{{ item.requestedAt | date:'short' }}</div>
               </td>
               <td class="px-6 py-4 text-sm font-medium text-gray-900 text-right">{{ item.amount | number:'1.2-2' }}</td>
               <td class="px-6 py-4 text-center">
                 <a [routerLink]="getLink(item)" 
                    class="text-indigo-600 hover:text-indigo-900 text-sm font-medium">
                    Review
                 </a>
               </td>
             </tr>
             <tr *ngIf="items().length === 0">
               <td colspan="6" class="px-6 py-10 text-center text-gray-500">
                  No pending approvals found. 🎉
               </td>
             </tr>
           </tbody>
         </table>
      </div>
    </div>
  `
})
export class PendingListComponent {
  private approvalService = inject(ApprovalService);
  items = signal<PendingApprovalDto[]>([]);

  constructor() {
    this.load();
  }

  load() {
    this.approvalService.getPendingApprovals().subscribe(data => this.items.set(data));
  }

  getTypeName(type: number): string {
    switch (type) {
      case 1: return 'Invoice';
      case 4: return 'Payment Voucher';
      default: return 'Document';
    }
  }

  getLink(item: PendingApprovalDto): any[] {
    if (item.documentType === 1) return ['/app/finance/invoices', item.documentId];
    if (item.documentType === 4) return ['/app/finance/payment-vouchers', item.documentId];
    return [];
  }
}
