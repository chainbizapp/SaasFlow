import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { Observable } from 'rxjs';

export interface Vendor {
    id: number;
    companyId: number;
    vendorCode?: string;
    companyName: string;
    taxId?: string;
    branchNumber?: string;
    address: string;
    contactName?: string;
    contactPhone?: string;
    contactEmail?: string;
    bankName?: string;
    bankAccountNumber?: string;
    bankAccountName?: string;
    isActive: boolean;
    paymentTermsDays: number;
    defaultWhtType: number;
    defaultExpenseAccountId?: number;
}

@Injectable({
    providedIn: 'root'
})
export class VendorService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/api/finance/vendors`;

    getList(includeInactive = false): Observable<Vendor[]> {
        let params = new HttpParams();
        if (includeInactive) {
            params = params.set('includeInactive', 'true');
        }
        return this.http.get<Vendor[]>(this.apiUrl, { params });
    }

    getById(id: number): Observable<Vendor> {
        return this.http.get<Vendor>(`${this.apiUrl}/${id}`);
    }

    create(vendor: Partial<Vendor>): Observable<Vendor> {
        return this.http.post<Vendor>(this.apiUrl, vendor);
    }

    update(id: number, vendor: Partial<Vendor>): Observable<Vendor> {
        return this.http.put<Vendor>(`${this.apiUrl}/${id}`, vendor);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
