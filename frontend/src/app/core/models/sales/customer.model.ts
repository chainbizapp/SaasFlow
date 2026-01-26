// Customer model interfaces for Sales module

export interface Customer {
    id: number;
    companyName: string;
    taxId?: string;
    address: string;
    contactName: string;
    contactPosition?: string;
    contactPhone: string;
    contactEmail: string;
    tags?: string;
    notes?: string;
    stage: CustomerStage;
    industry: CustomerIndustry;
    createdAt: string;
    createdByName?: string;
    updatedAt?: string;
    pendingFollowUpsCount: number;
}

export interface CustomerCreateRequest {
    companyName: string;
    taxId?: string;
    address: string;
    contactName: string;
    contactPosition?: string;
    contactPhone: string;
    contactEmail: string;
    tags?: string;
    notes?: string;
    stage: CustomerStage;
    industry: CustomerIndustry;
}

export enum CustomerStage {
    Prospect = 0,
    Contacted = 1,
    Engagement = 2,
    Active = 3,
    Inactive = 4
}

export enum CustomerIndustry {
    Other = 0,
    BankingFinancial = 1,
    ERPPartner = 2,
    Insurance = 3,
    Logistics = 4,
    Lending = 5,
    ITServices = 6,
    FinTech = 7
}

export const CUSTOMER_STAGE_LABELS: Record<CustomerStage, string> = {
    [CustomerStage.Prospect]: 'Prospect (Start)',
    [CustomerStage.Contacted]: 'Contacted (Pending)',
    [CustomerStage.Engagement]: 'Engagement (Discussion)',
    [CustomerStage.Active]: 'Active (Customer)',
    [CustomerStage.Inactive]: 'Inactive/Lost'
};

export const CUSTOMER_INDUSTRY_LABELS: Record<CustomerIndustry, string> = {
    [CustomerIndustry.Other]: 'Other',
    [CustomerIndustry.BankingFinancial]: 'Banking & Financial',
    [CustomerIndustry.ERPPartner]: 'ERP Partner',
    [CustomerIndustry.Insurance]: 'Insurance',
    [CustomerIndustry.Logistics]: 'Logistics',
    [CustomerIndustry.Lending]: 'Lending',
    [CustomerIndustry.ITServices]: 'Information Technology & Services',
    [CustomerIndustry.FinTech]: 'Financial Technology'
};

export interface CustomerUpdateRequest extends CustomerCreateRequest { }

export interface CustomerListResponse {
    items: Customer[];
    totalCount: number;
    page: number;
    pageSize: number;
    totalPages: number;
}

export interface CustomerSearchResult {
    id: number;
    companyName: string;
    contactName: string;
}

export interface FollowUpReminder {
    id: number;
    customerId: number;
    scheduledDate: string;
    note?: string;
    isCompleted: boolean;
    completedAt?: string;
    createdAt: string;
    createdByName?: string;
}

export interface FollowUpCreateRequest {
    scheduledDate: string;
    note?: string;
}

export interface CustomerHistory {
    customerId: number;
    quotationCount: number;
    projectCount: number;
    totalQuotedValue: number;
    totalProjectValue: number;
    pendingFollowUps: FollowUpReminder[];
}

// Tag options for customer categorization
export const CUSTOMER_TAGS = [
    'Lead',
    'Prospect',
    'Active',
    'VIP',
    'Priority',
    'Government',
    'Enterprise',
    'SME',
    'Startup'
] as const;

export type CustomerTag = typeof CUSTOMER_TAGS[number];
