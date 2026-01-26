import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DashboardService } from '../../../../core/services/sales/dashboard.service';
import { DashboardResponse, FunnelResponse, DashboardFilters } from '../../../../core/models/sales/dashboard.model';
import { MetricsCardsComponent } from '../metrics-cards/metrics-cards.component';
import { SalesFunnelComponent } from '../sales-funnel/sales-funnel.component';
import { RecentActivityComponent } from '../recent-activity/recent-activity.component';

@Component({
  selector: 'app-sales-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MetricsCardsComponent,
    SalesFunnelComponent,
    RecentActivityComponent
  ],
  templateUrl: './sales-dashboard.component.html',
  styleUrls: ['./sales-dashboard.component.css']
})
export class SalesDashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);

  dashboard = signal<DashboardResponse | null>(null);
  funnel = signal<FunnelResponse | null>(null);
  isLoading = signal(true);
  error = signal<string | null>(null);

  // Date range filters
  fromDate = signal<string>(this.getFirstOfMonth());
  toDate = signal<string>(this.getToday());

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.isLoading.set(true);
    this.error.set(null);

    const filters: DashboardFilters = {
      fromDate: this.fromDate(),
      toDate: this.toDate()
    };

    // Load dashboard data
    this.dashboardService.getDashboard(filters).subscribe({
      next: (data) => {
        this.dashboard.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load dashboard', err);
        this.error.set('Failed to load dashboard data');
        this.isLoading.set(false);
      }
    });

    // Load funnel data
    this.dashboardService.getFunnel(filters).subscribe({
      next: (data) => this.funnel.set(data),
      error: (err) => console.error('Failed to load funnel', err)
    });
  }

  onDateChange(): void {
    this.loadDashboard();
  }

  private getFirstOfMonth(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  }

  private getToday(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }
}
