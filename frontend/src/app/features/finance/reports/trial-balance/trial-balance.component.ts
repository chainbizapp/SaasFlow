import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FinanceReportService, TrialBalanceReportDto } from '../../shared/services/finance-report.service';

@Component({
   selector: 'app-trial-balance',
   standalone: true,
   imports: [CommonModule, FormsModule],
   template: `
    <div class="p-6">
       <div class="flex justify-between items-center mb-6">
          <h1 class="text-2xl font-bold text-gray-900">Trial Balance</h1>
          
          <div class="flex gap-2 items-center">
             <label class="text-sm text-gray-600">As of:</label>
             <input type="date" [(ngModel)]="asOfDate" (change)="loadReport()" class="rounded-md border-gray-300 shadow-sm sm:text-sm">
             <button (click)="export('excel')" class="px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm ml-2">
                Excel
             </button>
             <button (click)="export('pdf')" class="px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm ml-2">
                PDF
             </button>
          </div>
       </div>

       <div class="bg-white shadow rounded-lg overflow-hidden" *ngIf="report() as r">
          <table class="min-w-full divide-y divide-gray-200">
             <thead class="bg-gray-50">
                <tr>
                   <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Account Code</th>
                   <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Account Name</th>
                   <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Debit</th>
                   <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Credit</th>
                </tr>
             </thead>
             <tbody class="divide-y divide-gray-200 bg-white">
                <tr *ngFor="let item of r.items" class="hover:bg-gray-50">
                   <td class="px-6 py-4 text-sm font-medium text-gray-900">{{ item.accountCode }}</td>
                   <td class="px-6 py-4 text-sm text-gray-900">{{ item.accountName }}</td>
                   <td class="px-6 py-4 text-sm text-gray-900 text-right">{{ item.debit ? (item.debit | number:'1.2-2') : '' }}</td>
                   <td class="px-6 py-4 text-sm text-gray-900 text-right">{{ item.credit ? (item.credit | number:'1.2-2') : '' }}</td>
                </tr>
                <tr *ngIf="r.items.length === 0">
                   <td colspan="4" class="px-6 py-10 text-center text-gray-500">No data found for this date.</td>
                </tr>
             </tbody>
             <tfoot class="bg-gray-50 font-bold border-t border-gray-200">
                <tr>
                   <td colspan="2" class="px-6 py-4 text-right">Total</td>
                   <td class="px-6 py-4 text-right">{{ r.totalDebit | number:'1.2-2' }}</td>
                   <td class="px-6 py-4 text-right">{{ r.totalCredit | number:'1.2-2' }}</td>
                </tr>
             </tfoot>
          </table>
       </div>
    </div>
  `
})
export class TrialBalanceComponent {
   private reportService = inject(FinanceReportService);
   report = signal<TrialBalanceReportDto | null>(null);
   asOfDate = new Date().toISOString().split('T')[0];

   constructor() {
      this.loadReport();
   }

   loadReport() {
      this.reportService.getTrialBalance(this.asOfDate).subscribe(data => this.report.set(data));
   }

   print() {
      window.print();
   }

   export(format: 'excel' | 'pdf') {
      this.reportService.exportReport('trial-balance', format, this.asOfDate).subscribe(response => {
         const blob = response;
         const url = window.URL.createObjectURL(blob);
         const a = document.createElement('a');
         a.href = url;
         const ext = format === 'excel' ? 'xlsx' : 'pdf';
         a.download = `TrialBalance_${this.asOfDate}.${ext}`;
         document.body.appendChild(a);
         a.click();
         window.URL.revokeObjectURL(url);
         a.remove();
      });
   }
}
