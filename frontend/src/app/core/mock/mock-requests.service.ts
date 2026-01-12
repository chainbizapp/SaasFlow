import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { LeaveRequest } from '../models';

@Injectable({
    providedIn: 'root'
})
export class MockRequestsService {
    getRecentRequests(): Observable<LeaveRequest[]> {
        const data: LeaveRequest[] = [
            {
                id: '1',
                userId: 'u1',
                companyId: 'c1',
                startDate: '2024-03-10',
                endDate: '2024-03-12',
                type: 'Sick',
                reason: 'Flu',
                status: 'Approved',
                createdAt: '2024-02-28',
                requesterName: 'John Doe'
            },
            {
                id: '2',
                userId: 'u1',
                companyId: 'c1',
                startDate: '2024-04-05',
                endDate: '2024-04-05',
                type: 'Personal',
                reason: 'Appointment',
                status: 'Pending',
                createdAt: '2024-03-01',
                requesterName: 'John Doe'
            },
            {
                id: '3',
                userId: 'u1',
                companyId: 'c1',
                startDate: '2024-05-20',
                endDate: '2024-05-25',
                type: 'Vacation',
                reason: 'Summer Trip',
                status: 'Rejected',
                createdAt: '2024-03-05',
                requesterName: 'John Doe'
            }
        ];
        return of(data).pipe(delay(80));
    }
}
