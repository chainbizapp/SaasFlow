import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-finance-reports',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="p-6">
      <h1 class="text-2xl font-bold text-gray-900 mb-6">Financial Reports</h1>
      
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <!-- AR Aging -->
        <a routerLink="ar-aging" class="block p-6 bg-white rounded-lg shadow hover:bg-gray-50 transition border border-gray-100">
           <div class="flex items-center gap-4">
              <div class="p-3 bg-blue-100 text-blue-600 rounded-lg">
                 <!-- Icon placeholder -->
                 <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              </div>
              <div>
                 <h3 class="text-lg font-semibold text-gray-900">AR Aging Summary</h3>
                 <p class="text-sm text-gray-500">Unpaid invoices by age bucket</p>
              </div>
           </div>
        </a>
        
        <!-- Placeholder for Sales Report -->
        <div class="block p-6 bg-gray-50 rounded-lg border border-dashed border-gray-200 opacity-50">
           <div class="flex items-center gap-4">
              <div class="p-3 bg-gray-200 text-gray-400 rounded-lg">
                 <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
              </div>
              <div>
                 <h3 class="text-lg font-semibold text-gray-900">Sales by Period</h3>
                 <p class="text-sm text-gray-500">Revenue analysis (Coming Soon)</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  `
})
export class FinanceReportsComponent { }
