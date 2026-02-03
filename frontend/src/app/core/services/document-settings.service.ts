import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

export interface DocumentSetting {
    documentType: number; // Enum value
    prefix: string;
    dateFormat: string;
    runningLength: number;
    separator: string;
}

export const DocumentTypeLabel: Record<number, string> = {
    10: 'Quotation',
    20: 'Invoice', // FinanceInvoice
    30: 'Receipt',
    40: 'Tax Invoice',
    50: 'Bill',
    60: 'Payment Voucher'
};

@Injectable({
    providedIn: 'root'
})
export class DocumentSettingsService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/finance/document-settings`;

    getSettings(): Observable<DocumentSetting[]> {
        return this.http.get<DocumentSetting[]>(this.apiUrl);
    }

    updateSettings(settings: DocumentSetting[]): Observable<void> {
        return this.http.put<void>(this.apiUrl, { settings });
    }
}
