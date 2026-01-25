// Quotation model interfaces for Sales module

import { DiscountType, LineItemType, QuotationStatus } from './enums';

export interface Quotation {
    id: number;
    quotationNo: string;
    templateCode?: string;
    version: number;
    status: QuotationStatus;
    issueDate: string;
    validUntilDate: string;

    // Project
    projectName?: string;
    projectCode?: string;
    referenceDocument?: string;

    // Customer
    customerId: number;
    customerCompanyName: string;
    customerAddress: string;
    customerTaxId?: string;
    customerContactName: string;
    customerContactPosition?: string;
    customerContactPhone: string;
    customerContactEmail: string;

    // Commercial
    currency: string;
    vatRate: number;
    withholdingTaxRate?: number;
    warrantyMonths?: number;

    // Payment
    paymentTermDescription?: string;
    deliveryTimeline?: string;
    serviceStartDate?: string;
    serviceEndDate?: string;

    // Discounts
    specialDiscountName?: string;
    specialDiscountType?: DiscountType;
    specialDiscountValue?: number;
    promotionName?: string;
    promotionAmount?: number;

    // Totals
    subtotal: number;
    totalDiscount: number;
    totalBeforeVat: number;
    vatAmount: number;
    grandTotal: number;

    // MA
    maIncluded: boolean;
    maFreeMonths?: number;
    maRate?: number;
    maAmount?: number;
    maCoverageDescription?: string;
    maStartDate?: string;
    maEndDate?: string;

    // Warranty
    warrantyIncluded: boolean;
    warrantyDurationMonths?: number;
    warrantyCoverageDescription?: string;
    warrantyStartCondition?: string;

    // T&C
    termsAndConditions?: string;

    // Signatures
    supplierAuthorizedName?: string;
    supplierPosition?: string;
    supplierSignatureDate?: string;
    customerAuthorizedName?: string;
    customerPosition?: string;
    customerSignatureDate?: string;
    companySealRequired: boolean;

    // Footer
    confidentialityNotice?: string;
    contactReminder?: string;

    // Lifecycle
    sentDate?: string;
    acceptedDate?: string;
    rejectedDate?: string;
    rejectionReason?: string;
    approvedDate?: string;

    // Audit
    createdAt: string;
    createdByName?: string;
    updatedAt?: string;

    // Collections
    lineItems: QuotationLineItem[];
    paymentMilestones: PaymentMilestone[];
}

export interface QuotationSummary {
    id: number;
    quotationNo: string;
    projectName?: string;
    customerCompanyName: string;
    status: QuotationStatus;
    issueDate: string;
    validUntilDate: string;
    grandTotal: number;
    currency: string;
    version: number;
    createdAt: string;
    createdByName?: string;
}

export interface QuotationLineItem {
    id: number;
    itemNo: number;
    itemType: LineItemType;
    isSectionHeader: boolean;
    description: string;
    phaseName?: string;
    quantity?: number;
    unit?: string;
    unitPrice?: number;
    lineDiscountType?: DiscountType;
    lineDiscountValue?: number;
    lineAmount?: number;
    catalogItemId?: number;
}

export interface PaymentMilestone {
    id: number;
    milestoneCode: string;
    description: string;
    paymentPercentage: number;
    displayOrder: number;
    targetDate?: string;
    alertEnabled: boolean;
    notifyBeforeDays?: number;
}

export interface QuotationListResponse {
    items: QuotationSummary[];
    totalCount: number;
    page: number;
    pageSize: number;
    totalPages: number;
}

// Request DTOs
export interface QuotationCreateRequest {
    customerId: number;
    issueDate?: string;
    validUntilDate?: string;
    projectName?: string;
    projectCode?: string;
    referenceDocument?: string;
    currency?: string;
    vatRate?: number;
    withholdingTaxRate?: number;
    warrantyMonths?: number;
    paymentTermDescription?: string;
    deliveryTimeline?: string;
    serviceStartDate?: string;
    serviceEndDate?: string;
    specialDiscountName?: string;
    specialDiscountType?: DiscountType;
    specialDiscountValue?: number;
    promotionName?: string;
    promotionAmount?: number;
    maIncluded?: boolean;
    maFreeMonths?: number;
    maRate?: number;
    maAmount?: number;
    maCoverageDescription?: string;
    maStartDate?: string;
    maEndDate?: string;
    warrantyIncluded?: boolean;
    warrantyDurationMonths?: number;
    warrantyCoverageDescription?: string;
    warrantyStartCondition?: string;
    termsAndConditions?: string;
    supplierAuthorizedName?: string;
    supplierPosition?: string;
    companySealRequired?: boolean;
    confidentialityNotice?: string;
    contactReminder?: string;
}

export interface QuotationUpdateRequest extends QuotationCreateRequest { }

export interface LineItemRequest {
    description: string;
    itemType: LineItemType;
    isSectionHeader: boolean;
    phaseName?: string;
    quantity?: number;
    unit?: string;
    unitPrice?: number;
    lineDiscountType?: DiscountType;
    lineDiscountValue?: number;
    catalogItemId?: number;
}

export interface PaymentMilestoneRequest {
    milestoneCode: string;
    description: string;
    paymentPercentage: number;
    targetDate?: string;
    alertEnabled: boolean;
    notifyBeforeDays?: number;
}

// Status helpers
export const QUOTATION_STATUS_LABELS: Record<QuotationStatus, string> = {
    [QuotationStatus.Draft]: 'Draft',
    [QuotationStatus.Issued]: 'Issued',
    [QuotationStatus.Accepted]: 'Accepted',
    [QuotationStatus.Rejected]: 'Rejected',
    [QuotationStatus.Expired]: 'Expired'
};

export const QUOTATION_STATUS_COLORS: Record<QuotationStatus, string> = {
    [QuotationStatus.Draft]: 'gray',
    [QuotationStatus.Issued]: 'blue',
    [QuotationStatus.Accepted]: 'green',
    [QuotationStatus.Rejected]: 'red',
    [QuotationStatus.Expired]: 'yellow'
};

// Unit options for line items
export const LINE_ITEM_UNITS = [
    'Job',
    'Man-day',
    'Month',
    'Piece',
    'Hour',
    'License',
    'Set',
    'Unit'
] as const;

export type LineItemUnit = typeof LINE_ITEM_UNITS[number];
