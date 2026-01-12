import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RequestsService } from '../../../../core/services/requests.service';
import { LeaveRequest } from '../../../../core/models';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-recent-requests',
  standalone: true,
  imports: [CommonModule, StatusBadgeComponent],
  template: `
    <div class="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden h-full flex flex-col">
      <div class="p-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0">
        <h3 class="text-lg font-bold text-gray-800">Recent Requests</h3>
        <button class="text-blue-600 text-sm font-medium hover:underline">View All</button>
      </div>

      <div class="overflow-x-auto flex-1">
        <table class="w-full text-left text-sm text-gray-600">
          <thead class="bg-gray-50 text-gray-500 font-medium">
             <tr>
               <th class="px-6 py-3">Date</th>
               <th class="px-6 py-3">Type</th>
               <th class="px-6 py-3">Status</th>
               <th class="px-6 py-3"></th>
             </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            @for (req of requests$ | async; track req.id) {
              <tr class="hover:bg-gray-50 transition-colors">
                 <td class="px-6 py-4">{{ req.startDate | date:'MMM d' }} - {{ req.endDate | date:'MMM d' }}</td>
                 <td class="px-6 py-4 font-medium text-gray-900">{{ req.type }} Leave</td>
                 <td class="px-6 py-4">
                    <app-status-badge [status]="req.status"></app-status-badge>
                 </td>
                 <td class="px-6 py-4 text-right">
                    <button class="text-gray-400 hover:text-gray-600">⋮</button>
                 </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class RecentRequestsComponent implements OnInit {
  private requestsService = inject(RequestsService);
  requests$!: Observable<LeaveRequest[]>;

  ngOnInit() {
    this.refresh();
  }

  refresh() {
    this.requests$ = this.requestsService.getLeaveRequests();
  }
}
