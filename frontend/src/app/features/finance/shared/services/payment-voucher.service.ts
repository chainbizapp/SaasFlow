import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { Observable } from 'rxjs';

export interface PaymentVoucherAllocation {
    id?: number;
    billId: number;
    bill?: any;
    amountAllocated: number;
}

export interface PaymentVoucher {
    id: number;
    companyId: number;
    voucherNumber: string;
    vendorId: number;
    vendor?: any;
    paymentDate: string;
    paymentMethod: number;
    referenceNumber?: string;
    grossAmount: number;
    whtAmount: number;
    netAmount: number;
    status: number;
    notes?: string;
    bankAccountId?: number;
    allocations: PaymentVoucherAllocation[];
}

@Injectable({
    providedIn: 'root'
})
export class PaymentVoucherService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/api/finance/payment-vouchers`;

    getList(status?: number, vendorId?: number): Observable<PaymentVoucher[]> {
        let params = new HttpParams();
        if (status !== undefined) params = params.set('status', status.toString());
        if (vendorId !== undefined) params = params.set('vendorId', vendorId.toString());

        return this.http.get<PaymentVoucher[]>(this.apiUrl, { params });
    }

    getById(id: number): Observable<PaymentVoucher> {
        return this.http.get<PaymentVoucher>(`${this.apiUrl}/${id}`);
    }

    create(voucher: Partial<PaymentVoucher>): Observable<PaymentVoucher> {
        return this.http.post<PaymentVoucher>(this.apiUrl, voucher);
    }

    update(id: number, voucher: Partial<PaymentVoucher>): Observable<PaymentVoucher> {
        return this.http.put<PaymentVoucher>(`${this.apiUrl}/${id}`, voucher);
    }

    updateStatus(id: number, status: number): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/${id}/status`, {}, { params: { status: status.toString() } });
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
