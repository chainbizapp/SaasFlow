import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';

export interface CustomerFinanceInfo {
    id: number;
    customerId: number;
    paymentTermsDays: number;
    creditLimit: number;
    defaultRevenueAccountId?: number;
}

@Injectable({
    providedIn: 'root'
})
export class CustomerFinanceService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = `${environment.apiUrl}/finance/customer-finance`;

    getByCustomer(customerId: number): Observable<CustomerFinanceInfo> {
        return this.http.get<CustomerFinanceInfo>(`${this.baseUrl}/by-customer/${customerId}`);
    }

    save(info: CustomerFinanceInfo): Observable<CustomerFinanceInfo> {
        return this.http.post<CustomerFinanceInfo>(`${this.baseUrl}`, info);
    }
}
