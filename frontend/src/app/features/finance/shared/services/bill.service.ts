import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { Observable } from 'rxjs';
// import { Bill } from '../models/bill.model';

// Defining model here for simplicity 
export interface BillLineItem {
    id?: number;
    description: string;
    quantity: number;
    unit?: string;
    unitPrice: number;
    amount: number;
    isVatable: boolean;
    whtType?: number; // 3 or 5
    whtAmount: number;
    expenseAccountId?: number;
}

export interface Bill {
    id: number;
    companyId: number;
    billNumber: string;
    vendorId: number;
    vendor?: any; // Vendor
    vendorInvoiceNumber?: string;
    billDate: string; // ISO
    dueDate: string; // ISO
    vatMode: number; // 1=Ex, 2=In
    currency: string;
    subtotal: number;
    vatAmount: number;
    whtAmount: number;
    grandTotal: number;
    amountPaid: number;
    balanceDue: number;
    status: number;
    notes?: string;
    lineItems: BillLineItem[];
    paymentAllocations?: any[];
}

@Injectable({
    providedIn: 'root'
})
export class BillService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/api/finance/bills`;

    getList(status?: number, vendorId?: number): Observable<Bill[]> {
        let params = new HttpParams();
        if (status !== undefined) params = params.set('status', status.toString());
        if (vendorId !== undefined) params = params.set('vendorId', vendorId.toString());

        return this.http.get<Bill[]>(this.apiUrl, { params });
    }

    getById(id: number): Observable<Bill> {
        return this.http.get<Bill>(`${this.apiUrl}/${id}`);
    }

    create(bill: Partial<Bill>): Observable<Bill> {
        return this.http.post<Bill>(this.apiUrl, bill);
    }

    update(id: number, bill: Partial<Bill>): Observable<Bill> {
        return this.http.put<Bill>(`${this.apiUrl}/${id}`, bill);
    }

    updateStatus(id: number, status: number): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/${id}/status`, {}, { params: { status: status.toString() } });
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
