import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class ReportsService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/reports`;

    downloadLeaveSummary(month: number, year: number) {
        return this.http.get(`${this.apiUrl}/leave-summary`, {
            params: { month, year },
            responseType: 'blob', // Important for file download
            observe: 'response'   // To access headers if needed
        });
    }
}
