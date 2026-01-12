import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LeaveBalance } from '../models/leave-balance.model';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class DashboardService {
    private apiUrl = environment.apiUrl;

    constructor(private http: HttpClient) { }

    getLeaveBalances(): Observable<LeaveBalance[]> {
        return this.http.get<LeaveBalance[]>(`${this.apiUrl}/leave-balances`);
    }
}
