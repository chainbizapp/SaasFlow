import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { Observable } from 'rxjs';

export interface AccountingPeriod {
    id: number;
    year: number;
    month: number;
    startDate: string;
    endDate: string;
    isClosed: boolean;
    closedAt?: string;
    closedByName?: string;
}

@Injectable({
    providedIn: 'root'
})
export class AccountingPeriodService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/api/finance/periods`;

    getPeriods(year: number): Observable<AccountingPeriod[]> {
        const params = new HttpParams().set('year', year.toString());
        return this.http.get<AccountingPeriod[]>(this.apiUrl, { params });
    }

    closePeriod(id: number): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/${id}/close`, {});
    }

    reopenPeriod(id: number): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/${id}/reopen`, {});
    }
}
