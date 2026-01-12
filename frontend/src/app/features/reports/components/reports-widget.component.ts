import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReportsService } from '../../../core/services/reports.service';

@Component({
    selector: 'app-reports-widget',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './reports-widget.component.html'
})
export class ReportsWidgetComponent {
    private reportsService = inject(ReportsService);

    reportType: 'Monthly' | 'Yearly' = 'Monthly';

    months = [
        { value: 1, name: 'January' },
        { value: 2, name: 'February' },
        { value: 3, name: 'March' },
        { value: 4, name: 'April' },
        { value: 5, name: 'May' },
        { value: 6, name: 'June' },
        { value: 7, name: 'July' },
        { value: 8, name: 'August' },
        { value: 9, name: 'September' },
        { value: 10, name: 'October' },
        { value: 11, name: 'November' },
        { value: 12, name: 'December' }
    ];

    years: number[] = [];

    selectedMonth: number;
    selectedYear: number;
    isLoading = false;
    error = '';

    constructor() {
        const currentYear = new Date().getFullYear();
        this.selectedYear = currentYear;
        this.selectedMonth = new Date().getMonth() + 1; // Current month (0-indexed fix)

        // Generate years (Current - 2 to Current + 1)
        for (let i = currentYear - 2; i <= currentYear + 1; i++) {
            this.years.push(i);
        }
    }

    setReportType(type: 'Monthly' | 'Yearly') {
        this.reportType = type;
        if (type === 'Yearly') {
            this.selectedMonth = 0; // 0 for Yearly
        } else {
            this.selectedMonth = new Date().getMonth() + 1;
        }
    }

    downloadReport() {
        this.isLoading = true;
        this.error = '';

        this.reportsService.downloadLeaveSummary(this.selectedMonth, this.selectedYear)
            .subscribe({
                next: (response) => {
                    const blob = response.body;
                    if (!blob) {
                        this.error = 'No data received.';
                        this.isLoading = false;
                        return;
                    }

                    // Generate filename client-side to ensure consistency
                    const filename = `LeaveReport_${this.selectedYear}_${this.selectedMonth.toString().padStart(2, '0')}.xlsx`;
                    console.log('Generated Filename:', filename);

                    // Trigger download
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = filename;
                    a.style.display = 'none';
                    document.body.appendChild(a);
                    a.click();

                    // Cleanup
                    setTimeout(() => {
                        document.body.removeChild(a);
                        window.URL.revokeObjectURL(url);
                    }, 5000);

                    this.isLoading = false;
                },
                error: (err) => {
                    console.error('Download failed', err);
                    this.error = 'Failed to download report. Please try again.';
                    this.isLoading = false;
                }
            });
    }
}
