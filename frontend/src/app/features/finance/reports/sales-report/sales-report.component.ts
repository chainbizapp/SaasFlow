import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FinanceReportService, SalesReportDto } from '../../shared/services/finance-report.service';

@Component({
    selector: 'app-sales-report',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="p-6">
       <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h1 class="text-2xl font-bold text-gray-900">Sales by Period</h1>
          
          <div class="flex flex-wrap gap-2 items-end">
             <div>
                <label class="block text-xs font-medium text-gray-500 mb-1">From</label>
                <input type="date" [(ngModel)]="fromDate" (change)="loadReport()" class="rounded-md border-gray-300 shadow-sm sm:text-sm">
             </div>
             <div>
                <label class="block text-xs font-medium text-gray-500 mb-1">To</label>
                <input type="date" [(ngModel)]="toDate" (change)="loadReport()" class="rounded-md border-gray-300 shadow-sm sm:text-sm">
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
          <table class="min-w-full divide-y divide-gray-200">
             <thead class="bg-gray-50">
                <tr>
                   <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                   <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice #</th>
                   <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                   <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reference</th>
                   <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                   <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Subtotal</th>
                   <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">VAT</th>
                   <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Grand Total</th>
                </tr>
             </thead>
             <tbody class="divide-y divide-gray-200 bg-white">
                <tr *ngFor="let item of r.items" class="hover:bg-gray-50">
                   <td class="px-6 py-4 text-sm text-gray-900">{{ item.date | date:'dd MMM yyyy' }}</td>
                   <td class="px-6 py-4 text-sm font-medium text-blue-600">{{ item.invoiceNumber }}</td>
                   <td class="px-6 py-4 text-sm text-gray-900 truncate max-w-xs">{{ item.customerName }}</td>
                   <td class="px-6 py-4 text-sm text-gray-500">{{ item.reference || '-' }}</td>
                   <td class="px-6 py-4 text-sm text-gray-500">{{ item.status }}</td>
                   
                   <td class="px-6 py-4 text-sm text-gray-900 text-right">{{ item.subtotal | number:'1.2-2' }}</td>
                   <td class="px-6 py-4 text-sm text-gray-900 text-right">{{ item.vatAmount | number:'1.2-2' }}</td>
                   <td class="px-6 py-4 text-sm font-medium text-gray-900 text-right">{{ item.grandTotal | number:'1.2-2' }}</td>
                </tr>
                <tr *ngIf="r.items.length === 0">
                   <td colspan="8" class="px-6 py-10 text-center text-gray-500">No invoices found for this period.</td>
                </tr>
             </tbody>
             <tfoot class="bg-gray-50 font-bold border-t border-gray-200">
                <tr>
                   <td colspan="5" class="px-6 py-4 text-right">TOTAL</td>
                   <td class="px-6 py-4 text-right">{{ r.totalSales | number:'1.2-2' }}</td>
                   <td class="px-6 py-4 text-right">{{ r.totalVat | number:'1.2-2' }}</td>
                   <td class="px-6 py-4 text-right">{{ r.totalGrand | number:'1.2-2' }}</td>
                </tr>
             </tfoot>
          </table>
       </div>
    </div>
  `
})
export class SalesReportComponent {
    private reportService = inject(FinanceReportService);
    report = signal<SalesReportDto | null>(null);

    // Defaults: This month
    fromDate = '';
    toDate = '';

    constructor() {
        const today = new Date();
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

        // Adjust current date timezone offset handling or simple stirng
        // toISOString gives UTC. Local YYYY-MM-DD needed for input[type=date].
        // Simple trick:
        this.fromDate = this.formatDate(firstDay);
        this.toDate = this.formatDate(lastDay);

        this.loadReport();
    }

    formatDate(d: Date): string {
        const pad = (n: number) => n < 10 ? '0' + n : n;
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    }

    loadReport() {
        this.reportService.getSalesReport(this.fromDate, this.toDate).subscribe(data => this.report.set(data));
    }

    export(format: 'excel' | 'pdf') {
        this.reportService.exportSalesReport(format, this.fromDate, this.toDate).subscribe(response => {
            const blob = response;
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const ext = format === 'excel' ? 'xlsx' : 'pdf';
            a.download = `SalesReport_${this.fromDate}_${this.toDate}.${ext}`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            a.remove();
        });
    }
}
