export type LeaveType = 'Sick' | 'Vacation' | 'Personal';

export interface LeaveBalance {
    id: string;
    userId: string;
    type: LeaveType;
    totalDays: number;
    usedDays: number;
    remainingDays: number;
}
