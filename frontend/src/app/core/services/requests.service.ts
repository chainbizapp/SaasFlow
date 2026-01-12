import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LeaveRequest } from '../models/leave-request.model';
import { environment } from '../../../environments/environment';

export interface CreateLeaveRequestDto {
    startDate: string;
    endDate: string;
    type: string;
    reason?: string;
    isHalfDay: boolean;
    halfDaySession?: string;
}

@Injectable({
    providedIn: 'root'
})
export class RequestsService {
    private apiUrl = environment.apiUrl;

    constructor(private http: HttpClient) { }

    getLeaveRequests(): Observable<LeaveRequest[]> {
        return this.http.get<LeaveRequest[]>(`${this.apiUrl}/leave-requests`);
    }

    createLeaveRequest(request: CreateLeaveRequestDto): Observable<LeaveRequest> {
        return this.http.post<LeaveRequest>(`${this.apiUrl}/leave-requests`, request);
    }

    getApprovalQueue(): Observable<LeaveRequest[]> {
        return this.http.get<LeaveRequest[]>(`${this.apiUrl}/leave-requests/approval-queue`);
    }

    approveRequest(id: string): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/leave-requests/${id}/approve`, {});
    }

    rejectRequest(id: string): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/leave-requests/${id}/reject`, {});
    }
}
