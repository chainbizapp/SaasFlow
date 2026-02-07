import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';

export interface ApprovalLogDto {
    id: number;
    documentType: string;
    documentId: number;
    action: string;
    fromStatus: string;
    toStatus: string;
    userName: string;
    comments?: string;
    actionAt: string;
}

export interface PendingApprovalDto {
    documentId: number;
    documentType: number; // Enum value
    documentNumber: string;
    date: string;
    amount: number;
    reference: string;
    requestedBy: string;
    requestedAt: string;
}

export interface ApprovalActionRequest {
    documentType: string;
    documentId: number;
    comments?: string;
}

@Injectable({
    providedIn: 'root'
})
export class ApprovalService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = `${environment.apiUrl}/finance/approvals`;

    getPendingApprovals(): Observable<PendingApprovalDto[]> {
        return this.http.get<PendingApprovalDto[]>(`${this.baseUrl}/pending`);
    }

    submit(documentType: string, documentId: number, comments?: string): Observable<ApprovalLogDto> {
        return this.http.post<ApprovalLogDto>(`${this.baseUrl}/submit`, { documentType, documentId, comments });
    }

    approve(documentType: string, documentId: number, comments?: string): Observable<ApprovalLogDto> {
        return this.http.post<ApprovalLogDto>(`${this.baseUrl}/approve`, { documentType, documentId, comments });
    }

    reject(documentType: string, documentId: number, reason: string): Observable<ApprovalLogDto> {
        return this.http.post<ApprovalLogDto>(`${this.baseUrl}/reject`, { documentType, documentId, comments: reason });
    }

    getAuditTrail(documentType: string, documentId: number): Observable<ApprovalLogDto[]> {
        return this.http.get<ApprovalLogDto[]>(`${this.baseUrl}/audit-trail/${documentType}/${documentId}`);
    }
}
