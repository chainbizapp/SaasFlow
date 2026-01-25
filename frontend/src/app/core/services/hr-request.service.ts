import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PagedResult } from './employee.service';

// Overtime Request
export interface OvertimeRequest {
    id: number;
    employeeId: number;
    employeeName: string;
    employeeCode?: string;
    overtimeDate: string;
    expectedHours: number;
    actualHours?: number;
    reason: string;
    status: string;
    requestedAt: string;
    approverName?: string;
    approverComments?: string;
}

export interface OvertimeRequestDetail extends OvertimeRequest {
    approverId?: number;
    approverName?: string;
    approvedAt?: string;
    approverComments?: string;
}

export interface CreateOvertimeRequest {
    overtimeDate: string;
    expectedHours: number;
    reason: string;
}

// WFH Request
export interface WFHRequest {
    id: number;
    employeeId: number;
    employeeName: string;
    employeeCode?: string;
    wfhDate: string;
    reason: string;
    status: string;
    requestedAt: string;
    approverName?: string;
    approverComments?: string;
}

export interface WFHRequestDetail extends WFHRequest {
    approverId?: number;
    approverName?: string;
    approvedAt?: string;
    approverComments?: string;
}

export interface CreateWFHRequest {
    wfhDate: string;
    reason: string;
}

export interface RequestFilter {
    status?: string;
    startDate?: string;
    endDate?: string;
    employeeId?: number;
    page?: number;
    pageSize?: number;
}

@Injectable({
    providedIn: 'root'
})
export class HRRequestService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = `${environment.apiUrl}/hr/requests`;

    // ========== OVERTIME REQUESTS ==========

    getOvertimeRequests(filter: RequestFilter = {}): Observable<PagedResult<OvertimeRequest>> {
        let params = this.buildFilterParams(filter);
        return this.http.get<PagedResult<OvertimeRequest>>(`${this.baseUrl}/overtime`, { params });
    }

    getPendingOvertimeRequests(): Observable<OvertimeRequest[]> {
        return this.http.get<OvertimeRequest[]>(`${this.baseUrl}/overtime/pending`);
    }

    getOvertimeRequest(id: number): Observable<OvertimeRequestDetail> {
        return this.http.get<OvertimeRequestDetail>(`${this.baseUrl}/overtime/${id}`);
    }

    submitOvertimeRequest(request: CreateOvertimeRequest): Observable<OvertimeRequest> {
        return this.http.post<OvertimeRequest>(`${this.baseUrl}/overtime`, request);
    }

    approveOvertimeRequest(id: number, comments?: string): Observable<void> {
        return this.http.post<void>(`${this.baseUrl}/overtime/${id}/approve`, { comments });
    }

    rejectOvertimeRequest(id: number, comments?: string): Observable<void> {
        return this.http.post<void>(`${this.baseUrl}/overtime/${id}/reject`, { comments });
    }

    cancelOvertimeRequest(id: number): Observable<void> {
        return this.http.post<void>(`${this.baseUrl}/overtime/${id}/cancel`, {});
    }

    // ========== WFH REQUESTS ==========

    getWFHRequests(filter: RequestFilter = {}): Observable<PagedResult<WFHRequest>> {
        let params = this.buildFilterParams(filter);
        return this.http.get<PagedResult<WFHRequest>>(`${this.baseUrl}/wfh`, { params });
    }

    getPendingWFHRequests(): Observable<WFHRequest[]> {
        return this.http.get<WFHRequest[]>(`${this.baseUrl}/wfh/pending`);
    }

    getWFHRequest(id: number): Observable<WFHRequestDetail> {
        return this.http.get<WFHRequestDetail>(`${this.baseUrl}/wfh/${id}`);
    }

    submitWFHRequest(request: CreateWFHRequest): Observable<WFHRequest> {
        return this.http.post<WFHRequest>(`${this.baseUrl}/wfh`, request);
    }

    approveWFHRequest(id: number, comments?: string): Observable<void> {
        return this.http.post<void>(`${this.baseUrl}/wfh/${id}/approve`, { comments });
    }

    rejectWFHRequest(id: number, comments?: string): Observable<void> {
        return this.http.post<void>(`${this.baseUrl}/wfh/${id}/reject`, { comments });
    }

    cancelWFHRequest(id: number): Observable<void> {
        return this.http.post<void>(`${this.baseUrl}/wfh/${id}/cancel`, {});
    }

    // Helper
    private buildFilterParams(filter: RequestFilter): HttpParams {
        let params = new HttpParams();
        if (filter.status) params = params.set('status', filter.status);
        if (filter.startDate) params = params.set('startDate', filter.startDate);
        if (filter.endDate) params = params.set('endDate', filter.endDate);
        if (filter.employeeId) params = params.set('employeeId', filter.employeeId.toString());
        if (filter.page) params = params.set('page', filter.page.toString());
        if (filter.pageSize) params = params.set('pageSize', filter.pageSize.toString());
        return params;
    }
}
