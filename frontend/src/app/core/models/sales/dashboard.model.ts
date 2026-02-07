/**
 * Sales Dashboard Models
 */

export interface DashboardResponse {
    period: DateRange;
    metrics: DashboardMetrics;
    trends: DashboardTrends;
    recentActivity: ActivityItem[];
}

export interface DateRange {
    fromDate: string;
    toDate: string;
}

export interface DashboardMetrics {
    totalPipelineValue: number;
    quotationsThisMonth: number;
    acceptedQuotations: number;
    conversionRate: number;
    activeProjects: number;
    overdueProjects: number;
    totalCustomers: number;
    newCustomersThisMonth: number;
}

export interface DashboardTrends {
    quotationsChange: number;
    conversionChange: number;
    pipelineChange: number;
}

export interface ActivityItem {
    type: 'QuotationCreated' | 'QuotationAccepted' | 'ProjectCompleted' | 'CustomerAdded';
    entityType: string;
    entityId: number;
    entityName: string;
    timestamp: string;
    userName: string;
}

export interface FunnelResponse {
    stages: FunnelStage[];
    funnelData: FunnelSummary;
}

export interface FunnelStage {
    name: string;
    count: number;
    value: number;
    percentage: number;
}

export interface FunnelSummary {
    totalQuotations: number;
    issuedQuotations: number;
    acceptedQuotations: number;
    activeProjects: number;
    completedProjects: number;
}

export interface TeamPerformanceResponse {
    period: DateRange;
    members: TeamMember[];
}

export interface TeamMember {
    userId: number;
    userName: string;
    quotationsCreated: number;
    quotationsAccepted: number;
    conversionRate: number;
    totalValue: number;
    projectsWon: number;
    projectsCompleted: number;
}

export interface DashboardFilters {
    fromDate?: string;
    toDate?: string;
}

export interface AcquisitionStatsResponse {
    year: number;
    monthlyStats: MonthlyAcquisitionStats[];
}

export interface MonthlyAcquisitionStats {
    month: number;
    monthName: string;
    contactedCount: number;
    feedbackCount: number;
    unlikelyCount: number;
}
