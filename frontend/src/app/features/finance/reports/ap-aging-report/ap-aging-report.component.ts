import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { FinanceReportService, ApAgingReportDto } from '../../shared/services/finance-report.service';

@Component({
  selector: 'app-ap-aging-report',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="container mx-auto px-4 py-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold text-gray-900">AP Aging Report</h1>
        <div class="flex items-center space-x-2">
          <label class="text-sm font-medium text-gray-700">As of:</label>
           <input type="date" [ngModel]="asOfDate" (ngModelChange)="loadReport($event)" class="rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm">
           <button (click)="export('excel')" class="px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm flex items-center gap-1">
              <span>Excel</span>
           </button>
           <button (click)="export('pdf')" class="px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm flex items-center gap-1">
              <span>PDF</span>
           </button>
        </div>
      </div>

      <div class="bg-white shadow rounded-lg overflow-hidden" *ngIf="report()">
        <div class="p-4 bg-gray-50 border-b border-gray-200">
           <div class="grid grid-cols-6 gap-4 text-center">
              <div>
                 <div class="text-xs text-gray-500 uppercase">Current</div>
                 <div class="text-lg font-bold text-gray-900">{{ report()?.totalCurrent | number:'1.2-2' }}</div>
              </div>
              <div>
                 <div class="text-xs text-gray-500 uppercase">1 - 30 Days</div>
                 <div class="text-lg font-bold text-gray-900">{{ report()?.total1To30 | number:'1.2-2' }}</div>
              </div>
              <div>
                 <div class="text-xs text-gray-500 uppercase">31 - 60 Days</div>
                 <div class="text-lg font-bold text-gray-900">{{ report()?.total31To60 | number:'1.2-2' }}</div>
              </div>
              <div>
                 <div class="text-xs text-gray-500 uppercase">61 - 90 Days</div>
                 <div class="text-lg font-bold text-gray-900">{{ report()?.total61To90 | number:'1.2-2' }}</div>
              </div>
              <div>
                 <div class="text-xs text-gray-500 uppercase">> 90 Days</div>
                 <div class="text-lg font-bold text-gray-900">{{ report()?.totalOver90 | number:'1.2-2' }}</div>
              </div>
              <div>
                 <div class="text-xs text-gray-500 uppercase">Total Outstanding</div>
                 <div class="text-lg font-bold text-indigo-600">{{ report()?.totalOutstanding | number:'1.2-2' }}</div>
              </div>
           </div>
        </div>

        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vendor</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Current</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">1-30</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">31-60</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">61-90</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">> 90</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr *ngFor="let item of report()?.items">
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                <a [routerLink]="['/app/finance/vendors', item.vendorId, 'edit']" class="text-indigo-600 hover:text-indigo-900">
                  {{ item.vendorName }}
                </a>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{{ item.current | number:'1.2-2' }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{{ item.days1To30 | number:'1.2-2' }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{{ item.days31To60 | number:'1.2-2' }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{{ item.days61To90 | number:'1.2-2' }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{{ item.daysOver90 | number:'1.2-2' }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 text-right">{{ item.total | number:'1.2-2' }}</td>
            </tr>
             <tr *ngIf="report()?.items?.length === 0">
              <td colspan="7" class="px-6 py-4 text-center text-gray-500">No data found for this date.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class ApAgingReportComponent {
  private reportService = inject(FinanceReportService);

  asOfDate = new Date().toISOString().split('T')[0];
  report = signal<ApAgingReportDto | null>(null);

  constructor() {
    this.loadReport(this.asOfDate);
  }

  loadReport(date: string) {
    this.asOfDate = date;
    this.reportService.getApAging(date).subscribe(data => {
      this.report.set(data);
    });
  }

  export(format: 'excel' | 'pdf') {
    this.reportService.exportReport('ap-aging', format, this.asOfDate).subscribe(response => {
      const blob = response;
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const ext = format === 'excel' ? 'xlsx' : 'pdf';
      a.download = `APAging_${this.asOfDate}.${ext}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    });
  }
}
