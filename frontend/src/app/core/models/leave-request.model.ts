import { LeaveType } from './leave-balance.model';

export type RequestStatus = 'Pending' | 'Approved' | 'Rejected';

export interface LeaveRequest {
    id: string;
    userId: string;
    companyId: string;
    startDate: string; // ISO Date
    endDate: string;   // ISO Date
    type: LeaveType;
    reason: string;
    status: RequestStatus;
    isHalfDay?: boolean;
    halfDaySession?: 'AM' | 'PM';
    createdAt: string; // ISO DateTime
    requesterName?: string;
    userName?: string; // Mapped from backend DTO
}
