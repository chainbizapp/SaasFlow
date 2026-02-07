import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

export interface LeaveBalanceDetail {
    id: number;
    leaveTypeId: number;
    leaveTypeName: string;
    totalDays: number;
    usedDays: number;
    remainingDays: number;
}

export interface TeamMember {
    id: number;
    fullName: string;
    email: string;
    jobTitle?: string;
    role: string;
    createdAt: string;
    leaveBalances: LeaveBalanceDetail[];
    approverId?: number;
    approverName?: string;
    reviewerIds?: number[];
    reviewerNames?: string[];
    taskNickName?: string;
}

export interface UpdateApproverRequest {
    approverId: number | null;
}

export interface LeaveType {
    id: number;
    name: string;
    defaultDays: number;
    isActive: boolean;
}

export interface CreateLeaveTypeRequest {
    name: string;
    defaultDays: number;
}

export interface UpdateLeaveTypeRequest {
    name?: string;
    defaultDays?: number;
}

@Injectable({
    providedIn: 'root'
})
export class TeamService {
    private http = inject(HttpClient);
    private usersUrl = `${environment.apiUrl}/users`;
    private leaveTypesUrl = `${environment.apiUrl}/leave-types`;

    // Users/Members endpoints
    getCompanyMembers(): Observable<TeamMember[]> {
        return this.http.get<TeamMember[]>(this.usersUrl);
    }

    updateUserBalance(userId: number, leaveTypeId: number, totalDays: number): Observable<void> {
        return this.http.put<void>(`${this.usersUrl}/${userId}/balances/${leaveTypeId}`, { totalDays });
    }

    updateUserApprover(userId: number, approverId: number | null): Observable<void> {
        return this.http.put<void>(`${this.usersUrl}/${userId}/approver`, { approverId });
    }

    updateUserRole(userId: number, role: string): Observable<void> {
        return this.http.put<void>(`${this.usersUrl}/${userId}/role`, { role });
    }

    updateUserTaskNickName(userId: number, taskNickName: string | null): Observable<void> {
        return this.http.put<void>(`${this.usersUrl}/${userId}/task-nickname`, { taskNickName });
    }

    updateUserReviewers(userId: number, reviewerIds: number[]): Observable<void> {
        return this.http.put<void>(`${this.usersUrl}/${userId}/reviewers`, { reviewerIds });
    }

    // Leave Types endpoints
    getLeaveTypes(): Observable<LeaveType[]> {
        return this.http.get<LeaveType[]>(this.leaveTypesUrl);
    }

    createLeaveType(request: CreateLeaveTypeRequest): Observable<LeaveType> {
        return this.http.post<LeaveType>(this.leaveTypesUrl, request);
    }

    updateLeaveType(id: number, request: UpdateLeaveTypeRequest): Observable<void> {
        return this.http.put<void>(`${this.leaveTypesUrl}/${id}`, request);
    }

    deleteLeaveType(id: number): Observable<void> {
        return this.http.delete<void>(`${this.leaveTypesUrl}/${id}`);
    }

    deleteMember(userId: number): Observable<void> {
        return this.http.delete<void>(`${this.usersUrl}/${userId}`);
    }
}
