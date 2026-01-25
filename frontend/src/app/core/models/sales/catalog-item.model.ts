/**
 * Catalog Item Models
 */

export interface CatalogAttachment {
    id: number;
    fileName: string;
    filePath: string;
    contentType: string;
    size: number;
    uploadedAt: string;
}

export interface CatalogItem {
    id: number;
    name: string;
    sku?: string;
    description: string;
    unitPrice: number;
    minPrice?: number;
    maxPrice?: number;
    unit: string;
    category?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt?: string;
    attachments?: CatalogAttachment[];
}

export interface CatalogItemRequest {
    name: string;
    sku?: string;
    description: string;
    unitPrice: number;
    minPrice?: number;
    maxPrice?: number;
    unit: string;
    category?: string;
    isActive?: boolean;
}

export interface CatalogListResponse {
    items: CatalogItem[];
    totalCount: number;
    page: number;
    pageSize: number;
}

export interface CatalogFilters {
    search?: string;
    category?: string;
    isActive?: boolean;
    page?: number;
    pageSize?: number;
}
