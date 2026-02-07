import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CalendarService, CalendarLeave, CalendarMember } from '../../../core/services/calendar.service';
import { TranslationService } from '../../../core/services/translation.service';

interface CalendarDay {
    date: Date;
    dayOfMonth: number;
    isCurrentMonth: boolean;
    isToday: boolean;
    isWeekend: boolean;
    leaves: CalendarLeave[];
}

@Component({
    selector: 'app-calendar',
    standalone: true,
    imports: [CommonModule, TranslateModule],
    templateUrl: './calendar.component.html',
    styleUrls: ['./calendar.component.css']
})
export class CalendarComponent implements OnInit {
    private calendarService = inject(CalendarService);
    private translateService = inject(TranslateService);
    private translationService = inject(TranslationService);

    currentDate = new Date();
    currentMonth = this.currentDate.getMonth();
    currentYear = this.currentDate.getFullYear();

    calendarDays: CalendarDay[] = [];
    leaves: CalendarLeave[] = [];
    members: CalendarMember[] = [];
    selectedLeave: CalendarLeave | null = null;

    loading = false;
    error: string | null = null;

    weekDayKeys = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

    // Leave type colors
    leaveColors: { [key: string]: string } = {
        'Vacation': 'bg-blue-100 text-blue-800 border-blue-300',
        'Sick': 'bg-red-100 text-red-800 border-red-300',
        'Personal': 'bg-purple-100 text-purple-800 border-purple-300',
        'Maternity Leave': 'bg-pink-100 text-pink-800 border-pink-300',
        'default': 'bg-gray-100 text-gray-800 border-gray-300'
    };

    ngOnInit() {
        this.loadData();
    }

    loadData() {
        this.loading = true;
        const startDate = new Date(this.currentYear, this.currentMonth, 1);
        const endDate = new Date(this.currentYear, this.currentMonth + 1, 0);

        // Load leaves
        this.calendarService.getCompanyLeaves(startDate, endDate).subscribe({
            next: (leaves) => {
                this.leaves = leaves;
                this.generateCalendar();
                this.loading = false;
            },
            error: () => {
                this.error = 'Failed to load leave data.';
                this.loading = false;
            }
        });

        // Load members
        this.calendarService.getCompanyMembers().subscribe({
            next: (members) => {
                this.members = members;
            }
        });
    }

    generateCalendar() {
        const firstDay = new Date(this.currentYear, this.currentMonth, 1);
        const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
        const startingDayOfWeek = firstDay.getDay();
        const daysInMonth = lastDay.getDate();

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        this.calendarDays = [];

        // Add days from previous month
        const prevMonthLastDay = new Date(this.currentYear, this.currentMonth, 0).getDate();
        for (let i = startingDayOfWeek - 1; i >= 0; i--) {
            const date = new Date(this.currentYear, this.currentMonth - 1, prevMonthLastDay - i);
            const dayOfWeek = date.getDay();
            this.calendarDays.push({
                date,
                dayOfMonth: prevMonthLastDay - i,
                isCurrentMonth: false,
                isToday: false,
                isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
                leaves: this.getLeavesForDate(date)
            });
        }

        // Add days of current month
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(this.currentYear, this.currentMonth, day);
            const dayOfWeek = date.getDay();
            this.calendarDays.push({
                date,
                dayOfMonth: day,
                isCurrentMonth: true,
                isToday: date.getTime() === today.getTime(),
                isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
                leaves: this.getLeavesForDate(date)
            });
        }

        // Add days from next month
        const remainingDays = 42 - this.calendarDays.length; // 6 rows * 7 days
        for (let day = 1; day <= remainingDays; day++) {
            const date = new Date(this.currentYear, this.currentMonth + 1, day);
            const dayOfWeek = date.getDay();
            this.calendarDays.push({
                date,
                dayOfMonth: day,
                isCurrentMonth: false,
                isToday: false,
                isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
                leaves: this.getLeavesForDate(date)
            });
        }
    }

    getLeavesForDate(date: Date): CalendarLeave[] {
        return this.leaves.filter(leave => {
            const startDate = new Date(leave.startDate);
            const endDate = new Date(leave.endDate);
            startDate.setHours(0, 0, 0, 0);
            endDate.setHours(23, 59, 59, 999);
            return date >= startDate && date <= endDate;
        });
    }

    previousMonth() {
        this.currentMonth--;
        if (this.currentMonth < 0) {
            this.currentMonth = 11;
            this.currentYear--;
        }
        this.loadData();
    }

    nextMonth() {
        this.currentMonth++;
        if (this.currentMonth > 11) {
            this.currentMonth = 0;
            this.currentYear++;
        }
        this.loadData();
    }

    goToToday() {
        const today = new Date();
        this.currentMonth = today.getMonth();
        this.currentYear = today.getFullYear();
        this.loadData();
    }

    getMonthName(): string {
        const locale = this.translationService.currentLang() === 'th' ? 'th-TH' : 'en-US';
        return new Date(this.currentYear, this.currentMonth).toLocaleString(locale, { month: 'long', year: 'numeric' });
    }

    getLeaveColor(leaveType: string): string {
        return this.leaveColors[leaveType] || this.leaveColors['default'];
    }

    getStatusBadge(status: string): string {
        if (status === 'Approved') return 'bg-green-500';
        if (status === 'Pending') return 'bg-yellow-500';
        return 'bg-gray-500';
    }

    showLeaveDetails(leave: CalendarLeave) {
        this.selectedLeave = leave;
    }

    closeDetails() {
        this.selectedLeave = null;
    }

    getInitials(name: string): string {
        return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
    }

    getLeaveTypeKey(leaveType: string): string {
        // Convert "Sick" -> "SICK", "Maternity Leave" -> "MATERNITY_LEAVE"
        return leaveType.toUpperCase().replace(/\s+/g, '_');
    }

    getStatusKey(status: string): string {
        return status.toUpperCase();
    }

    getLeaveTooltip(leave: CalendarLeave): string {
        const startDate = new Date(leave.startDate).toLocaleDateString();
        const endDate = new Date(leave.endDate).toLocaleDateString();
        const dateRange = startDate === endDate ? startDate : `${startDate} - ${endDate}`;

        let tooltip = `${leave.userName}\n${leave.leaveType} (${leave.status})\n${dateRange}`;

        if (leave.isHalfDay && leave.halfDaySession) {
            tooltip += ` (${leave.halfDaySession})`;
        }

        if (leave.reason) {
            tooltip += `\n\n${this.translateService.instant('COMMON.REASON')}: ${leave.reason}`;
        }

        return tooltip;
    }
}
