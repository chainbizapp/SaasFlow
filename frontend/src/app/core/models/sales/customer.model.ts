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
}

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
