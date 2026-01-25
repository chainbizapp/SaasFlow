import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { Observable } from 'rxjs';

export interface JournalEntryLine {
    id?: number;
    accountId: number;
    accountCode?: string;
    accountName?: string;
    description: string;
    debit: number;
    credit: number;
}

export interface JournalEntry {
    id: number;
    journalNumber: string;
    date: string; // ISO date
    description: string;
    reference?: string;
    status: number; // 1=Draft, 2=Pending, 3=Approved/Posted, 9=Cancelled
    sourceType: number;
    totalDebit: number;
    totalCredit: number;
    createdByName: string;
    createdAt?: string; // ISO
    postedByName?: string;
    postedAt?: string; // ISO
    lines: JournalEntryLine[];
}

@Injectable({
    providedIn: 'root'
})
export class JournalEntryService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/api/finance/journal-entries`;

    getEntries(from?: string, to?: string): Observable<JournalEntry[]> {
        let params = new HttpParams();
        if (from) params = params.set('from', from);
        if (to) params = params.set('to', to);
        return this.http.get<JournalEntry[]>(this.apiUrl, { params });
    }

    getById(id: number): Observable<JournalEntry> {
        return this.http.get<JournalEntry>(`${this.apiUrl}/${id}`);
    }

    create(entry: Partial<JournalEntry>): Observable<JournalEntry> {
        return this.http.post<JournalEntry>(this.apiUrl, entry);
    }

    post(id: number): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/${id}/post`, {});
    }

    void(id: number): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/${id}/void`, {});
    }
}
