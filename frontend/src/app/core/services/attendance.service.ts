import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PagedResult } from './employee.service';

export interface AttendanceRecord {
    id: number;
    employeeId: number;
    employeeName: string;
    date: string;
    checkInTime?: string;
    checkOutTime?: string;
    workedHours?: number;
    status: string;
    flags: string[];
    isLate?: boolean;
    isEarlyDeparture?: boolean;
    // Extended properties
    employeeCode?: string;
    department?: string;
    isManualEntry?: boolean;
}

export interface AttendanceDetail extends AttendanceRecord {
    notes?: string;
    isManualEntry: boolean;
    modifiedBy?: string;
    createdAt: string;
    updatedAt?: string;
}

export interface AttendanceStatus {
    date: string;
    isCheckedIn: boolean;
    isCheckedOut: boolean;
    checkInTime?: string;
    checkOutTime?: string;
    workedHours?: number;
    status: string;
    schedule?: {
        name: string;
        startTime: string;
        endTime: string;
        isWorkingDay: boolean;
    };
}

export interface AttendanceFilter {
    date?: string;
    startDate?: string;
    endDate?: string;
    employeeId?: number;
    departmentId?: number;
    status?: string;
    flagsOnly?: boolean;
    page?: number;
    pageSize?: number;
}

export interface AttendanceSummary {
    totalEmployees: number;
    totalWorkDays: number;
    presentCount: number;
    absentCount: number;
    lateCount: number;
    wfhCount: number;
    averageWorkedHours: number;
    attendanceRate: number;
}

export interface UpdateAttendanceRequest {
    checkInTime?: string;
    checkOutTime?: string;
    status?: string;
    notes?: string;
}

export interface CreateAttendanceRequest {
    date: string;
    checkInTime?: string;
    checkOutTime?: string;
    status: string;
    notes?: string;
}

@Injectable({
    providedIn: 'root'
})
export class AttendanceService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = `${environment.apiUrl}/hr/attendance`;

    // Self-service
    checkIn(): Observable<AttendanceRecord> {
        return this.http.post<AttendanceRecord>(`${this.baseUrl}/check-in`, {});
    }

    checkOut(): Observable<AttendanceRecord> {
        return this.http.post<AttendanceRecord>(`${this.baseUrl}/check-out`, {});
    }

    getToday(): Observable<AttendanceStatus> {
        return this.http.get<AttendanceStatus>(`${this.baseUrl}/today`);
    }

    getMyHistory(startDate: string, endDate: string): Observable<AttendanceRecord[]> {
        const params = new HttpParams()
            .set('startDate', startDate)
            .set('endDate', endDate);
        return this.http.get<AttendanceRecord[]>(`${this.baseUrl}/my-history`, { params });
    }

    // HR Management
    getAll(filter: AttendanceFilter = {}): Observable<PagedResult<AttendanceRecord>> {
        let params = new HttpParams();
        if (filter.date) params = params.set('date', filter.date);
        if (filter.startDate) params = params.set('startDate', filter.startDate);
        if (filter.endDate) params = params.set('endDate', filter.endDate);
        if (filter.employeeId) params = params.set('employeeId', filter.employeeId.toString());
        if (filter.departmentId) params = params.set('departmentId', filter.departmentId.toString());
        if (filter.status) params = params.set('status', filter.status);
        if (filter.flagsOnly) params = params.set('flagsOnly', 'true');
        if (filter.page) params = params.set('page', filter.page.toString());
        if (filter.pageSize) params = params.set('pageSize', filter.pageSize.toString());

        return this.http.get<PagedResult<AttendanceRecord>>(this.baseUrl, { params });
    }

    getById(id: number): Observable<AttendanceDetail> {
        return this.http.get<AttendanceDetail>(`${this.baseUrl}/${id}`);
    }

    update(id: number, request: UpdateAttendanceRequest): Observable<AttendanceRecord> {
        return this.http.put<AttendanceRecord>(`${this.baseUrl}/${id}`, request);
    }

    createManualEntry(employeeId: number, request: CreateAttendanceRequest): Observable<AttendanceRecord> {
        return this.http.post<AttendanceRecord>(`${this.baseUrl}/employee/${employeeId}`, request);
    }

    getSummary(startDate: string, endDate: string, departmentId?: number): Observable<AttendanceSummary> {
        let params = new HttpParams()
            .set('startDate', startDate)
            .set('endDate', endDate);
        if (departmentId) params = params.set('departmentId', departmentId.toString());

        return this.http.get<AttendanceSummary>(`${this.baseUrl}/summary`, { params });
    }

    export(startDate: string, endDate: string, departmentId?: number, employeeId?: number): Observable<Blob> {
        let params = new HttpParams()
            .set('startDate', startDate)
            .set('endDate', endDate);
        if (departmentId) params = params.set('departmentId', departmentId.toString());
        if (employeeId) params = params.set('employeeId', employeeId.toString());

        return this.http.get(`${this.baseUrl}/export`, { params, responseType: 'blob' });
    }
}
