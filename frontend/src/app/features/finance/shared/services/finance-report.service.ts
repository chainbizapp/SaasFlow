import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';

export interface ArAgingReportDto {
    asOfDate: string;
    items: ArAgingItemDto[];
    totalCurrent: number;
    total1To30: number;
    total31To60: number;
    total61To90: number;
    totalOver90: number;
    totalOutstanding: number;
}

export interface ArAgingItemDto {
    customerId: number;
    customerName: string;
    current: number;
    days1To30: number;
    days31To60: number;
    days61To90: number;
    daysOver90: number;
    total: number;
}

export interface ApAgingReportDto {
    asOfDate: string;
    items: ApAgingItemDto[];
    totalCurrent: number;
    total1To30: number;
    total31To60: number;
    total61To90: number;
    totalOver90: number;
    totalOutstanding: number;
}

export interface ApAgingItemDto {
    vendorId: number;
    vendorName: string;
    vendorCode?: string;
    current: number;
    days1To30: number;
    days31To60: number;
    days61To90: number;
    daysOver90: number;
    total: number;
}

@Injectable({
    providedIn: 'root'
})
export class FinanceReportService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = `${environment.apiUrl}/finance/reports`;

    getArAging(asOfDate?: string): Observable<ArAgingReportDto> {
        let params = new HttpParams();
        if (asOfDate) params = params.set('asOfDate', asOfDate);
        return this.http.get<ArAgingReportDto>(`${this.baseUrl}/ar-aging`, { params });
    }

    getApAging(asOfDate?: string): Observable<ApAgingReportDto> {
        let params = new HttpParams();
        if (asOfDate) params = params.set('asOfDate', asOfDate);
        return this.http.get<ApAgingReportDto>(`${this.baseUrl}/ap-aging`, { params });
    }

    getTrialBalance(asOfDate?: string): Observable<TrialBalanceReportDto> {
        let params = new HttpParams();
        if (asOfDate) params = params.set('asOfDate', asOfDate);
        return this.http.get<TrialBalanceReportDto>(`${this.baseUrl}/trial-balance`, { params });
    }

    getSalesReport(fromDate?: string, toDate?: string): Observable<SalesReportDto> {
        let params = new HttpParams();
        if (fromDate) params = params.set('fromDate', fromDate);
        if (toDate) params = params.set('toDate', toDate);
        return this.http.get<SalesReportDto>(`${this.baseUrl}/sales-by-period`, { params });
    }

    // Export Methods
    exportReport(type: 'ar-aging' | 'ap-aging' | 'trial-balance', format: 'excel' | 'pdf', asOfDate: string) {
        let params = new HttpParams()
            .set('asOfDate', asOfDate)
            .set('format', format);
        return this.http.get(`${this.baseUrl}/${type}/export`, { params, responseType: 'blob' });
    }

    exportSalesReport(format: 'excel' | 'pdf', fromDate: string, toDate: string) {
        let params = new HttpParams()
            .set('fromDate', fromDate)
            .set('toDate', toDate)
            .set('format', format);
        return this.http.get(`${this.baseUrl}/sales-by-period/export`, { params, responseType: 'blob' });
    }
}

export interface TrialBalanceReportDto {
    asOfDate: string;
    items: TrialBalanceItemDto[];
    totalDebit: number;
    totalCredit: number;
}

export interface TrialBalanceItemDto {
    accountId: number;
    accountCode: string;
    accountName: string;
    debit: number;
    credit: number;
    balance: number;
}

export interface SalesReportDto {
    fromDate: string;
    toDate: string;
    items: SalesReportItemDto[];
    totalSales: number;
    totalVat: number;
    totalWht: number;
    totalGrand: number;
}

export interface SalesReportItemDto {
    date: string;
    invoiceNumber: string;
    customerName: string;
    reference: string;
    subtotal: number;
    vatAmount: number;
    whtAmount: number;
    grandTotal: number;
    status: string;
}

