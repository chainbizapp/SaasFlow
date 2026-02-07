import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FinanceService, FinanceDashboardStatsDto } from '../../../core/services/finance.service';

@Component({
  selector: 'app-finance-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container mx-auto px-4 py-6">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Finance Dashboard</h1>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Overview of your financial status</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <!-- Pending Invoices -->
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-5">
          <div class="flex items-center justify-between">
            <div class="p-2 rounded-full bg-blue-100 dark:bg-blue-900/30">
              <svg class="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
              </svg>
            </div>
            <span class="text-xs font-medium px-2 py-1 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
               {{ stats()?.pendingInvoicesCount }} pending
            </span>
          </div>
          <p class="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
             {{ stats()?.pendingInvoicesAmount | number:'1.2-2' }}
          </p>
          <p class="text-sm text-gray-500 dark:text-gray-400">Receivables (AR)</p>
          <div class="mt-2">
             <a routerLink="../invoices" class="text-xs font-medium text-blue-600 hover:text-blue-500">View Invoices &rarr;</a>
          </div>
        </div>

        <!-- Overdue -->
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-5">
           <div class="flex items-center justify-between">
            <div class="p-2 rounded-full bg-red-100 dark:bg-red-900/30">
              <svg class="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
            <span class="text-xs font-medium px-2 py-1 rounded-full bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
               {{ stats()?.overdueInvoicesCount }} overdue
            </span>
          </div>
          <p class="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
             {{ stats()?.overdueInvoicesAmount | number:'1.2-2' }}
          </p>
          <p class="text-sm text-gray-500 dark:text-gray-400">Overdue Amount</p>
           <div class="mt-2">
             <a routerLink="../reports/ar-aging" class="text-xs font-medium text-red-600 hover:text-red-500">View Aging &rarr;</a>
          </div>
        </div>

        <!-- Bills -->
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-5">
          <div class="flex items-center justify-between">
            <div class="p-2 rounded-full bg-orange-100 dark:bg-orange-900/30">
               <svg class="w-5 h-5 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path>
              </svg>
            </div>
             <span class="text-xs font-medium px-2 py-1 rounded-full bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">
               {{ stats()?.pendingBillsCount }} bills
            </span>
          </div>
          <p class="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
             {{ stats()?.pendingBillsAmount | number:'1.2-2' }}
          </p>
          <p class="text-sm text-gray-500 dark:text-gray-400">Payables (AP)</p>
           <div class="mt-2">
             <a routerLink="../bills" class="text-xs font-medium text-orange-600 hover:text-orange-500">View Bills &rarr;</a>
          </div>
        </div>

        <!-- Cash/Bank -->
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-5">
           <div class="flex items-center justify-between">
             <div class="p-2 rounded-full bg-teal-100 dark:bg-teal-900/30">
               <svg class="w-5 h-5 text-teal-600 dark:text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
               </svg>
             </div>
           </div>
           
           @if (stats()?.bankBalances?.length) {
              <div class="mt-3 space-y-1">
                 @for (acc of stats()?.bankBalances; track acc.accountName) {
                    <div class="flex justify-between text-sm">
                       <span class="text-gray-500">{{ acc.accountName }}</span>
                       <span class="font-semibold text-gray-900 dark:text-white">{{ acc.balance | number:'1.2-2' }}</span>
                    </div>
                 }
              </div>
           } @else {
               <p class="mt-3 text-2xl font-bold text-gray-900 dark:text-white">0.00</p>
               <p class="text-sm text-gray-500 dark:text-gray-400">Total Cash & Bank</p>
           }
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
         <!-- Recent Invoices -->
         <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Invoices</h3>
            <div class="overflow-x-auto">
               <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead class="bg-gray-50 dark:bg-gray-700">
                     <tr>
                        <th class="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Invoice</th>
                        <th class="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Customer</th>
                        <th class="px-3 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Amount</th>
                        <th class="px-3 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                     </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
                     @for (inv of stats()?.recentInvoices; track inv.id) {
                     <tr>
                        <td class="px-3 py-2 text-sm font-medium text-blue-600">
                           <a [routerLink]="['../invoices', inv.id]">{{ inv.invoiceNumber }}</a>
                        </td>
                        <td class="px-3 py-2 text-sm text-gray-500 dark:text-gray-300 truncate max-w-[120px]" [title]="inv.customerName">
                           {{ inv.customerName }}
                        </td>
                        <td class="px-3 py-2 text-sm text-right text-gray-900 dark:text-white">
                           {{ inv.amount | number:'1.2-2' }}
                        </td>
                        <td class="px-3 py-2 text-center">
                           <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                              [class.bg-green-100]="inv.status === 'Paid'" [class.text-green-800]="inv.status === 'Paid'"
                              [class.bg-yellow-100]="inv.status === 'Pending'" [class.text-yellow-800]="inv.status === 'Pending'"
                              [class.bg-red-100]="inv.status === 'Overdue'" [class.text-red-800]="inv.status === 'Overdue'">
                              {{ inv.status }}
                           </span>
                        </td>
                     </tr>
                     }
                     @if (!stats()?.recentInvoices?.length) {
                        <tr>
                           <td colspan="4" class="px-3 py-4 text-center text-sm text-gray-500">No recent invoices</td>
                        </tr>
                     }
                  </tbody>
               </table>
            </div>
         </div>

         <!-- Quick Actions -->
         <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
            <div class="grid grid-cols-2 gap-4">
                 <a routerLink="../invoices/new" class="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors group">
                     <div class="p-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 group-hover:bg-blue-200 dark:group-hover:bg-blue-800/40">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
                        </svg>
                     </div>
                     <span class="mt-2 text-sm font-medium text-gray-900 dark:text-white">New Invoice</span>
                 </a>

                 <a routerLink="../bills/new" class="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors group">
                     <div class="p-2 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 group-hover:bg-orange-200 dark:group-hover:bg-orange-800/40">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                        </svg>
                     </div>
                     <span class="mt-2 text-sm font-medium text-gray-900 dark:text-white">Record Bill</span>
                 </a>
                 
                 <a routerLink="../receipts/new" class="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors group">
                     <div class="p-2 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 group-hover:bg-green-200 dark:group-hover:bg-green-800/40">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/>
                        </svg>
                     </div>
                     <span class="mt-2 text-sm font-medium text-gray-900 dark:text-white">Receive Payment</span>
                 </a>
                 
                 <a routerLink="../payment-vouchers/new" class="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors group">
                     <div class="p-2 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 group-hover:bg-purple-200 dark:group-hover:bg-purple-800/40">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/>
                        </svg>
                     </div>
                     <span class="mt-2 text-sm font-medium text-gray-900 dark:text-white">Make Payment</span>
                 </a>
            </div>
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
