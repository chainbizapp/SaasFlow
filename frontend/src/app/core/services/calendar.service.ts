import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

export interface CalendarLeave {
    id: number;
    userId: number;
    userName: string;
    leaveType: string;
    startDate: string;
    endDate: string;
    status: string;
    isHalfDay: boolean;
    halfDaySession?: string;
    reason?: string;
}

export interface CalendarMember {
    id: number;
    fullName: string;
    jobTitle?: string;
}

@Injectable({
    providedIn: 'root'
})
export class CalendarService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/calendar`;

    getCompanyLeaves(startDate?: Date, endDate?: Date): Observable<CalendarLeave[]> {
        let params = new HttpParams();
        if (startDate) {
            params = params.set('startDate', startDate.toISOString());
        }
        if (endDate) {
            params = params.set('endDate', endDate.toISOString());
        }
        return this.http.get<CalendarLeave[]>(`${this.apiUrl}/leaves`, { params });
    }

    getCompanyMembers(): Observable<CalendarMember[]> {
        return this.http.get<CalendarMember[]>(`${this.apiUrl}/members`);
    }
}
