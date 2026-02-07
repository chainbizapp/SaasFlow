import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { Observable } from 'rxjs';

export interface Account {
    id: number;
    code: string;
    name: string;
    accountType: number; // Enum
    parentId?: number;
    parentName?: string;
    isSystemAccount: boolean;
    level: number;
    children: Account[];
}

@Injectable({
    providedIn: 'root'
})
export class AccountService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/api/finance/accounts`;

    getChartOfAccounts(): Observable<Account[]> {
        return this.http.get<Account[]>(this.apiUrl);
    }

    getById(id: number): Observable<Account> {
        return this.http.get<Account>(`${this.apiUrl}/${id}`);
    }

    create(account: Partial<Account>): Observable<Account> {
        return this.http.post<Account>(this.apiUrl, account);
    }

    update(id: number, account: Partial<Account>): Observable<Account> {
        return this.http.put<Account>(`${this.apiUrl}/${id}`, account);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
