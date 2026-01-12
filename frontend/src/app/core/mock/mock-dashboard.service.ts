import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { LeaveBalance } from '../models';

@Injectable({
    providedIn: 'root'
})
export class MockDashboardService {

    getLeaveBalances(): Observable<LeaveBalance[]> {
        const data: LeaveBalance[] = [
            {
                id: '1',
                userId: 'u1',
                type: 'Sick',
                totalDays: 20,
                usedDays: 12,
                remainingDays: 8
            },
            {
                id: '2',
                userId: 'u1',
                type: 'Vacation',
                totalDays: 25,
                usedDays: 13,
                remainingDays: 12
            },
            {
                id: '3',
                userId: 'u1',
                type: 'Personal',
                totalDays: 5,
                usedDays: 2,
                remainingDays: 3
            }
        ];

        // Simulate network latency (FR-004 loads instantly < 100ms, using 50ms here)
        return of(data).pipe(delay(50));
    }
}
