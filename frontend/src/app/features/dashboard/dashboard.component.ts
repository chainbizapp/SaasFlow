import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../core/services/dashboard.service';
import { Observable } from 'rxjs';
import { LeaveBalance } from '../../core/models';
import { BalanceCardComponent } from './components/balance-card/balance-card.component';
import { RequestFormComponent } from './components/request-form/request-form.component';
import { RecentRequestsComponent } from './components/recent-requests/recent-requests.component';
import { ApprovalsWidgetComponent } from './components/approvals-widget/approvals-widget.component';
import { AttendanceWidgetComponent } from './components/attendance-widget/attendance-widget.component';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    BalanceCardComponent,
    RequestFormComponent,
    RecentRequestsComponent,
    ApprovalsWidgetComponent,
    AttendanceWidgetComponent
  ],
  template: `
    <div class="space-y-8">
      <!-- Welcome Section -->
      <div>
        <h2 class="text-2xl font-bold text-gray-800">Overview</h2>
      </div>

      <!-- Balance Cards (US1) -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        @for (balance of balances$ | async; track balance.id) {
          <app-balance-card
            [type]="balance.type"
            [remainingDays]="balance.remainingDays"
            [totalDays]="balance.totalDays"
            [usedDays]="balance.usedDays"
          ></app-balance-card>
        }
      </div>
      
      <!-- Content Grid (US3/US4) -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
         <div class="lg:col-span-2 space-y-8">
            <!-- Recent Requests (US4) ✅ -->
            <app-recent-requests #recentRequests></app-recent-requests>

            <!-- Approvals (US5) -->
            <app-approvals-widget></app-approvals-widget>
         </div>
         <div class="space-y-8">
            <!-- Attendance Widget -->
            <app-attendance-widget></app-attendance-widget>

            <!-- Request Form (US3) ✅ -->
            <app-request-form (requestCreated)="recentRequests.refresh()"></app-request-form>
         </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private authService = inject(AuthService);
  balances$!: Observable<LeaveBalance[]>;

  ngOnInit() {
    this.balances$ = this.dashboardService.getLeaveBalances();
  }

  isAdmin(): boolean {
    const user = this.authService.getUser();
    return user?.role === 'Admin' || user?.role === 'CompanyAdmin'; // Check for both just in case
  }
}

