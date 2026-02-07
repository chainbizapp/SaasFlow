import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

export interface AuditLog {
    id: number;
    entityName: string;
    entityId: string;
    action: string;
    changes: string; // JSON string
    userId: number;
    timestamp: string; // DateTime
    companyId: number;
    // Metadata for UI (not in DB entity but joined)
    userName?: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuditService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/audit`;

    getLogs(entityName?: string, entityId?: string, fromDate?: string, toDate?: string): Observable<AuditLog[]> {
        let params = new HttpParams();
        if (entityName) params = params.set('entityName', entityName);
        if (entityId) params = params.set('entityId', entityId);
        if (fromDate) params = params.set('fromDate', fromDate);
        if (toDate) params = params.set('toDate', toDate);

        return this.http.get<AuditLog[]>(this.apiUrl, { params });
    }
}
