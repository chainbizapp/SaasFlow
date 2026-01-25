import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FinanceReportService, ArAgingReportDto } from '../../shared/services/finance-report.service';

@Component({
   selector: 'app-ar-aging-report',
   standalone: true,
   imports: [CommonModule, FormsModule],
   template: `
    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">AR Aging Summary</h1>
          <p class="text-sm text-gray-500">Unpaid invoices aged by due date</p>
        </div>
        <div class="flex items-center gap-4">
           <div>
             <label class="text-sm text-gray-700 mr-2">As of:</label>
             <input type="date" [ngModel]="asOfDate()" (ngModelChange)="onDateChange($event)" class="border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm">
           </div>
           <button (click)="export('excel')" class="px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm flex items-center gap-1">
              <span>Excel</span>
           </button>
           <button (click)="export('pdf')" class="px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm flex items-center gap-1">
              <span>PDF</span>
           </button>
        </div>
      </div>

      <div class="bg-white shadow rounded-lg overflow-hidden" *ngIf="report() as r">
         <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
               <thead class="bg-gray-50">
                  <tr>
                     <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                     <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Current</th>
                     <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">1-30 Days</th>
                     <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">31-60 Days</th>
                     <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">61-90 Days</th>
                     <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">> 90 Days</th>
                     <th class="px-6 py-3 text-right text-xs font-bold text-gray-900 uppercase">Total</th>
                  </tr>
               </thead>
               <tbody class="divide-y divide-gray-200">
                  <tr *ngFor="let item of r.items" class="hover:bg-gray-50">
                     <td class="px-6 py-4 text-sm font-medium text-gray-900">{{ item.customerName }}</td>
                     <td class="px-6 py-4 text-sm text-right text-gray-500">{{ item.current | number:'1.2-2' }}</td>
                     <td class="px-6 py-4 text-sm text-right text-gray-500">{{ item.days1To30 | number:'1.2-2' }}</td>
                     <td class="px-6 py-4 text-sm text-right text-gray-500">{{ item.days31To60 | number:'1.2-2' }}</td>
                     <td class="px-6 py-4 text-sm text-right text-gray-500">{{ item.days61To90 | number:'1.2-2' }}</td>
                     <td class="px-6 py-4 text-sm text-right text-red-600 font-medium">{{ item.daysOver90 | number:'1.2-2' }}</td>
                     <td class="px-6 py-4 text-sm text-right font-bold text-gray-900">{{ item.total | number:'1.2-2' }}</td>
                  </tr>
                  <!-- Totals Row -->
                  <tr class="bg-gray-100 font-bold">
                     <td class="px-6 py-4 text-sm text-gray-900">Total</td>
                     <td class="px-6 py-4 text-sm text-right text-gray-900">{{ r.totalCurrent | number:'1.2-2' }}</td>
                     <td class="px-6 py-4 text-sm text-right text-gray-900">{{ r.total1To30 | number:'1.2-2' }}</td>
                     <td class="px-6 py-4 text-sm text-right text-gray-900">{{ r.total31To60 | number:'1.2-2' }}</td>
                     <td class="px-6 py-4 text-sm text-right text-gray-900">{{ r.total61To90 | number:'1.2-2' }}</td>
                     <td class="px-6 py-4 text-sm text-right text-red-600">{{ r.totalOver90 | number:'1.2-2' }}</td>
                     <td class="px-6 py-4 text-sm text-right text-gray-900 text-lg">{{ r.totalOutstanding | number:'1.2-2' }}</td>
                  </tr>
               </tbody>
            </table>
         </div>
         
         <div *ngIf="r.items.length === 0" class="p-8 text-center text-gray-500">
            No outstanding balances found as of {{ r.asOfDate | date }}.
         </div>
      </div>
    </div>
  `
})
export class ArAgingReportComponent {
   private reportService = inject(FinanceReportService);

   asOfDate = signal(new Date().toISOString().split('T')[0]);
   report = signal<ArAgingReportDto | null>(null);

   constructor() {
      this.loadReport();
   }

   onDateChange(newDate: string) {
      this.asOfDate.set(newDate);
      this.loadReport();
   }

   loadReport() {
      this.reportService.getArAging(this.asOfDate()).subscribe(res => this.report.set(res));
   }

   export(format: 'excel' | 'pdf') {
      this.reportService.exportReport('ar-aging', format, this.asOfDate()).subscribe(response => {
         const blob = response;
         const url = window.URL.createObjectURL(blob);
         const a = document.createElement('a');
         a.href = url;
         const ext = format === 'excel' ? 'xlsx' : 'pdf';
         a.download = `ARAging_${this.asOfDate()}.${ext}`;
         document.body.appendChild(a);
         a.click();
         window.URL.revokeObjectURL(url);
         a.remove();
      });
   }
}
