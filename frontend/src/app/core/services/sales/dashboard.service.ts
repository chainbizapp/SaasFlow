import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
    DashboardResponse,
    FunnelResponse,
    TeamPerformanceResponse,
    DashboardFilters
} from '../../models/sales/dashboard.model';

@Injectable({
    providedIn: 'root'
})
export class DashboardService {
    private apiUrl = `${environment.apiUrl}/sales/dashboard`;

    // Signals for reactive state management
    private _dashboard = signal<DashboardResponse | null>(null);
    private _funnel = signal<FunnelResponse | null>(null);
    private _teamPerformance = signal<TeamPerformanceResponse | null>(null);
    private _isLoading = signal(false);

    readonly dashboard = this._dashboard.asReadonly();
    readonly funnel = this._funnel.asReadonly();
    readonly teamPerformance = this._teamPerformance.asReadonly();
    readonly isLoading = this._isLoading.asReadonly();

    constructor(private http: HttpClient) { }

    /**
     * Get main dashboard data
     */
    getDashboard(filters?: DashboardFilters): Observable<DashboardResponse> {
        let params = new HttpParams();

        if (filters?.fromDate) {
            params = params.set('fromDate', filters.fromDate);
        }
        if (filters?.toDate) {
            params = params.set('toDate', filters.toDate);
        }

        this._isLoading.set(true);

        return this.http.get<DashboardResponse>(this.apiUrl, { params }).pipe(
            tap(response => {
                this._dashboard.set(response);
                this._isLoading.set(false);
            })
        );
    }

    /**
     * Get sales funnel data
     */
    getFunnel(filters?: DashboardFilters): Observable<FunnelResponse> {
        let params = new HttpParams();

        if (filters?.fromDate) {
            params = params.set('fromDate', filters.fromDate);
        }
        if (filters?.toDate) {
            params = params.set('toDate', filters.toDate);
        }

        return this.http.get<FunnelResponse>(`${this.apiUrl}/funnel`, { params }).pipe(
            tap(response => this._funnel.set(response))
        );
    }

    /**
     * Get team performance metrics
     */
    getTeamPerformance(filters?: DashboardFilters): Observable<TeamPerformanceResponse> {
        let params = new HttpParams();

        if (filters?.fromDate) {
            params = params.set('fromDate', filters.fromDate);
        }
        if (filters?.toDate) {
            params = params.set('toDate', filters.toDate);
        }

        return this.http.get<TeamPerformanceResponse>(`${this.apiUrl}/team-performance`, { params }).pipe(
            tap(response => this._teamPerformance.set(response))
        );
    }

    /**
     * Get acquisition stats
     */
    getAcquisitionStats(year?: number): Observable<any> {
        let params = new HttpParams();
        if (year) {
            params = params.set('year', year.toString());
        }
        return this.http.get<any>(`${this.apiUrl}/acquisition`, { params });
    }

    /**
     * Format currency for display
     */
    formatCurrency(amount: number): string {
        return new Intl.NumberFormat('th-TH', {
            style: 'currency',
            currency: 'THB',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    }

    /**
     * Format percentage for display
     */
    formatPercentage(value: number): string {
        const sign = value >= 0 ? '+' : '';
        return `${sign}${value.toFixed(1)}%`;
    }

    /**
     * Get trend icon based on value
     */
    getTrendIcon(value: number): 'up' | 'down' | 'neutral' {
        if (value > 0) return 'up';
        if (value < 0) return 'down';
        return 'neutral';
    }
}
