import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { EmployeeSummary } from './employee.service';

export interface WorkSchedule {
    id: number;
    name: string;
    startTime: string;
    endTime: string;
    breakDurationMinutes: number;
    gracePeriodMinutes: number;
    workingDays: string;
    isNightShift: boolean;
    isDefault: boolean;
    isActive: boolean;
    employeeCount: number;
}

export interface WorkScheduleDetail extends WorkSchedule {
    totalWorkedHoursPerDay: number;
    createdAt: string;
}

export interface CreateScheduleRequest {
    name: string;
    startTime: string;
    endTime: string;
    breakDurationMinutes?: number;
    gracePeriodMinutes?: number;
    workingDays: string;
    isNightShift?: boolean;
}

export interface UpdateScheduleRequest {
    name?: string;
    startTime?: string;
    endTime?: string;
    breakDurationMinutes?: number;
    gracePeriodMinutes?: number;
    workingDays?: string;
    isNightShift?: boolean;
    isActive?: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class ScheduleService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = `${environment.apiUrl}/hr/schedules`;

    getAll(includeInactive = false): Observable<WorkSchedule[]> {
        const params = new HttpParams().set('includeInactive', includeInactive.toString());
        return this.http.get<WorkSchedule[]>(this.baseUrl, { params });
    }

    getById(id: number): Observable<WorkScheduleDetail> {
        return this.http.get<WorkScheduleDetail>(`${this.baseUrl}/${id}`);
    }

    create(request: CreateScheduleRequest): Observable<WorkSchedule> {
        return this.http.post<WorkSchedule>(this.baseUrl, request);
    }

    update(id: number, request: UpdateScheduleRequest): Observable<WorkSchedule> {
        return this.http.put<WorkSchedule>(`${this.baseUrl}/${id}`, request);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }

    setDefault(id: number): Observable<void> {
        return this.http.post<void>(`${this.baseUrl}/${id}/set-default`, {});
    }

    assignEmployees(id: number, employeeIds: number[], effectiveDate?: string): Observable<void> {
        return this.http.post<void>(`${this.baseUrl}/${id}/assign`, { employeeIds, effectiveDate });
    }

    getAssignedEmployees(id: number): Observable<EmployeeSummary[]> {
        return this.http.get<EmployeeSummary[]>(`${this.baseUrl}/${id}/employees`);
    }
}
