import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FinanceService, FinanceDashboardStatsDto } from '../../../core/services/finance.service';

@Component({
  selector: 'app-finance-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="p-6">
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-gray-900">Finance Dashboard</h1>
        <p class="text-sm text-gray-500">Overview of your financial status</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <!-- Pending Invoices -->
        <div class="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
          <div class="flex justify-between items-start">
            <div>
              <p class="text-sm font-medium text-gray-500 mb-1">Pending Invoices</p>
              <h3 class="text-2xl font-bold text-gray-900">{{ stats()?.pendingInvoicesAmount | number:'1.2-2' }}</h3>
              <p class="text-sm text-gray-500 mt-1">{{ stats()?.pendingInvoicesCount }} invoices</p>
            </div>
            <div class="p-2 bg-blue-50 rounded-full">
              <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
              </svg>
            </div>
          </div>
          <div class="mt-4">
             <a routerLink="../invoices" class="text-sm font-medium text-blue-600 hover:text-blue-800">View Invoices &rarr;</a>
          </div>
        </div>

        <!-- Overdue Invoices -->
        <div class="bg-white rounded-lg shadow p-6 border-l-4 border-red-500">
          <div class="flex justify-between items-start">
            <div>
              <p class="text-sm font-medium text-gray-500 mb-1">Overdue Invoices</p>
              <h3 class="text-2xl font-bold text-gray-900">{{ stats()?.overdueInvoicesAmount | number:'1.2-2' }}</h3>
              <p class="text-sm text-gray-500 mt-1">{{ stats()?.overdueInvoicesCount }} overdue</p>
            </div>
            <div class="p-2 bg-red-50 rounded-full">
              <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
          </div>
           <div class="mt-4">
             <a routerLink="../reports/ar-aging" class="text-sm font-medium text-red-600 hover:text-red-800">View Aging &rarr;</a>
          </div>
        </div>

        <!-- Pending Bills -->
        <div class="bg-white rounded-lg shadow p-6 border-l-4 border-orange-500">
          <div class="flex justify-between items-start">
            <div>
              <p class="text-sm font-medium text-gray-500 mb-1">Bills to Pay</p>
              <h3 class="text-2xl font-bold text-gray-900">{{ stats()?.pendingBillsAmount | number:'1.2-2' }}</h3>
              <p class="text-sm text-gray-500 mt-1">{{ stats()?.pendingBillsCount }} bills</p>
            </div>
            <div class="p-2 bg-orange-50 rounded-full">
              <svg class="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path>
              </svg>
            </div>
          </div>
           <div class="mt-4">
             <a routerLink="../bills" class="text-sm font-medium text-orange-600 hover:text-orange-800">View Bills &rarr;</a>
          </div>
        </div>
        
         <!-- Approval Queue -->
        <div class="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
          <div class="flex justify-between items-start">
            <div>
              <p class="text-sm font-medium text-gray-500 mb-1">Approval Queue</p>
              <h3 class="text-2xl font-bold text-gray-900">{{ stats()?.pendingApprovalsCount }}</h3>
              <p class="text-sm text-gray-500 mt-1">Pending items</p>
            </div>
            <div class="p-2 bg-purple-50 rounded-full">
              <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path>
              </svg>
            </div>
          </div>
           <div class="mt-4">
             <a routerLink="../approvals" class="text-sm font-medium text-purple-600 hover:text-purple-800">Review Items &rarr;</a>
          </div>
        </div>
      </div>
      
      <!-- Quick Actions -->
       <div class="bg-white rounded-lg shadow p-6">
           <h2 class="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
           <div class="flex flex-wrap gap-4">
               <a routerLink="../invoices/new" class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">
                   Create Invoice
               </a>
               <a routerLink="../bills/new" class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700">
                   Record Bill
               </a>
                <a routerLink="../receipts/new" class="inline-flex items-center px-4 py-2 border border-blue-600 rounded-md shadow-sm text-sm font-medium text-blue-600 bg-white hover:bg-blue-50">
                   Receive Payment
               </a>
                <a routerLink="../payment-vouchers/new" class="inline-flex items-center px-4 py-2 border border-orange-600 rounded-md shadow-sm text-sm font-medium text-orange-600 bg-white hover:bg-orange-50">
                   Make Payment
               </a>
               <a routerLink="../journal-entries/new" class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                   Journal Entry
               </a>
           </div>
       </div>
    </div>
  `
})
export class FinanceDashboardComponent implements OnInit {
  private financeService = inject(FinanceService);
  stats = signal<FinanceDashboardStatsDto | null>(null);

  ngOnInit() {
    // Typically we would use loading state, error handling here
    this.financeService.getDashboardStats().subscribe({
      next: (data) => this.stats.set(data),
      error: (err) => console.error('Failed to load dashboard stats', err)
    });
  }
}
