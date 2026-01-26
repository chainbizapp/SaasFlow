import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
    CatalogItem,
    CatalogItemRequest,
    CatalogListResponse,
    CatalogFilters
} from '../../models/sales/catalog-item.model';

@Injectable({
    providedIn: 'root'
})
export class CatalogService {
    private apiUrl = `${environment.apiUrl}/sales/catalog`;

    // Signals for reactive state management
    private _catalogItems = signal<CatalogItem[]>([]);
    private _categories = signal<string[]>([]);

    readonly catalogItems = this._catalogItems.asReadonly();
    readonly categories = this._categories.asReadonly();

    constructor(private http: HttpClient) { }

    /**
     * Get paginated catalog items with optional filtering
     */
    getCatalogItems(filters?: CatalogFilters): Observable<CatalogListResponse> {
        let params = new HttpParams();

        if (filters) {
            if (filters.search) {
                params = params.set('search', filters.search);
            }
            if (filters.category) {
                params = params.set('category', filters.category);
            }
            if (filters.isActive !== undefined) {
                params = params.set('isActive', filters.isActive.toString());
            }
            if (filters.page) {
                params = params.set('page', filters.page.toString());
            }
            if (filters.pageSize) {
                params = params.set('pageSize', filters.pageSize.toString());
            }
        }

        return this.http.get<CatalogListResponse>(this.apiUrl, { params }).pipe(
            tap(response => this._catalogItems.set(response.items))
        );
    }

    /**
     * Get a single catalog item by ID
     */
    getCatalogItem(id: number): Observable<CatalogItem> {
        return this.http.get<CatalogItem>(`${this.apiUrl}/${id}`);
    }

    /**
     * Create a new catalog item
     */
    createCatalogItem(item: CatalogItemRequest): Observable<CatalogItem> {
        return this.http.post<CatalogItem>(this.apiUrl, item);
    }

    /**
     * Update an existing catalog item
     */
    updateCatalogItem(id: number, item: CatalogItemRequest): Observable<CatalogItem> {
        return this.http.put<CatalogItem>(`${this.apiUrl}/${id}`, item);
    }

    /**
     * Deactivate a catalog item (soft delete)
     */
    deactivateCatalogItem(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    /**
     * Get all distinct categories
     */
    getCategories(): Observable<string[]> {
        return this.http.get<string[]>(`${this.apiUrl}/categories`).pipe(
            tap(categories => this._categories.set(categories))
        );
    }

    /**
     * Format price for display
     */
    formatPrice(price: number): string {
        return new Intl.NumberFormat('th-TH', {
            style: 'currency',
            currency: 'THB',
            minimumFractionDigits: 2
        }).format(price);
    }

    /**
     * Upload an attachment for a catalog item
     */
    uploadAttachment(id: number, file: File): Observable<{ id: number, fileName: string, filePath: string, size: number }> {
        const formData = new FormData();
        formData.append('file', file);
        return this.http.post<{ id: number, fileName: string, filePath: string, size: number }>(`${this.apiUrl}/${id}/attachments`, formData);
    }

    /**
     * Delete an attachment from a catalog item
     */
    deleteAttachment(attachmentId: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/attachments/${attachmentId}`);
    }

    /**
     * Get attachments for a catalog item
     */
    getAttachments(id: number): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/${id}/attachments`);
    }
}
