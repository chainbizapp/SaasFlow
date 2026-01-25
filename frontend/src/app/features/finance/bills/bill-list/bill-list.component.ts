import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BillService, Bill } from '../../shared/services/bill.service';
import { DocumentStatusBadgeComponent } from '../../shared/components/document-status-badge/document-status-badge.component';

@Component({
  selector: 'app-bill-list',
  standalone: true,
  imports: [CommonModule, RouterModule, DocumentStatusBadgeComponent],
  template: `
    <div class="container mx-auto px-4 py-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold text-gray-900">Bills</h1>
        <a routerLink="/app/finance/bills/new" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          New Bill
        </a>
      </div>

      <div class="bg-white shadow rounded-lg overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Number</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vendor</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
               <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr *ngFor="let bill of bills()">
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ bill.billDate | date:'dd/MM/yyyy' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                <a [routerLink]="['/app/finance/bills', bill.id]" class="text-blue-600 hover:text-blue-900">
                   {{ bill.billNumber }}
                </a>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ bill.vendor?.companyName }}
              </td>
               <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ bill.dueDate | date:'dd/MM/yyyy' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                {{ bill.grandTotal | number:'1.2-2' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-center">
                <app-document-status-badge [status]="bill.status"></app-document-status-badge>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <a [routerLink]="['/app/finance/bills', bill.id]" class="text-indigo-600 hover:text-indigo-900">View</a>
              </td>
            </tr>
             <tr *ngIf="bills().length === 0">
              <td colspan="7" class="px-6 py-4 text-center text-gray-500">No bills found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class BillListComponent {
  private billService = inject(BillService);
  bills = signal<Bill[]>([]);

  constructor() {
    this.billService.getList().subscribe(data => this.bills.set(data));
  }
}
