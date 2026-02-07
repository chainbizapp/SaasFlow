import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
    Quotation,
    QuotationSummary,
    QuotationListResponse,
    QuotationCreateRequest,
    QuotationUpdateRequest,
    LineItemRequest,
    PaymentMilestoneRequest
} from '../../models/sales/quotation.model';
import { QuotationStatus } from '../../models/sales/enums';

@Injectable({
    providedIn: 'root'
})
export class QuotationService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = `${environment.apiUrl}/sales/quotations`;

    /**
     * Get paginated list of quotations
     */
    getList(
        page = 1,
        pageSize = 20,
        status?: QuotationStatus,
        customerId?: number,
        search?: string,
        fromDate?: string,
        toDate?: string,
        sortBy?: string,
        sortDescending = false
    ): Observable<QuotationListResponse> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('pageSize', pageSize.toString())
            .set('sortDescending', sortDescending.toString());

        if (status !== undefined) params = params.set('status', status.toString());
        if (customerId) params = params.set('customerId', customerId.toString());
        if (search) params = params.set('search', search);
        if (fromDate) params = params.set('fromDate', fromDate);
        if (toDate) params = params.set('toDate', toDate);
        if (sortBy) params = params.set('sortBy', sortBy);

        return this.http.get<QuotationListResponse>(this.baseUrl, { params });
    }

    /**
     * Get quotation by ID with all details
     */
    getById(id: number): Observable<Quotation> {
        return this.http.get<Quotation>(`${this.baseUrl}/${id}`);
    }

    /**
     * Create a new quotation
     */
    create(request: QuotationCreateRequest): Observable<Quotation> {
        return this.http.post<Quotation>(this.baseUrl, request);
    }

    /**
     * Update an existing quotation
     */
    update(id: number, request: QuotationUpdateRequest): Observable<Quotation> {
        return this.http.put<Quotation>(`${this.baseUrl}/${id}`, request);
    }

    /**
     * Delete a quotation (draft only)
     */
    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }

    // ==================== Status Transitions ====================

    /**
     * Issue a quotation (Draft -> Issued)
     */
    issue(id: number): Observable<Quotation> {
        return this.http.post<Quotation>(`${this.baseUrl}/${id}/issue`, {});
    }

    /**
     * Accept a quotation (Issued -> Accepted)
     */
    accept(id: number): Observable<Quotation> {
        return this.http.post<Quotation>(`${this.baseUrl}/${id}/accept`, {});
    }

    /**
     * Reject a quotation (Issued -> Rejected)
     */
    reject(id: number, reason?: string): Observable<Quotation> {
        return this.http.post<Quotation>(`${this.baseUrl}/${id}/reject`, { reason });
    }

    // ==================== Line Items ====================

    /**
     * Add a line item to a quotation
     */
    addLineItem(quotationId: number, item: LineItemRequest): Observable<Quotation> {
        return this.http.post<Quotation>(`${this.baseUrl}/${quotationId}/line-items`, item);
    }

    /**
     * Update a line item
     */
    updateLineItem(quotationId: number, lineItemId: number, item: LineItemRequest): Observable<Quotation> {
        return this.http.put<Quotation>(
            `${this.baseUrl}/${quotationId}/line-items/${lineItemId}`,
            item
        );
    }

    /**
     * Remove a line item
     */
    removeLineItem(quotationId: number, lineItemId: number): Observable<Quotation> {
        return this.http.delete<Quotation>(
            `${this.baseUrl}/${quotationId}/line-items/${lineItemId}`
        );
    }

    /**
     * Reorder line items
     */
    reorderLineItems(quotationId: number, itemIds: number[]): Observable<Quotation> {
        return this.http.post<Quotation>(
            `${this.baseUrl}/${quotationId}/line-items/reorder`,
            itemIds
        );
    }

    // ==================== Payment Milestones ====================

    /**
     * Set payment milestones for a quotation
     */
    setPaymentMilestones(quotationId: number, milestones: PaymentMilestoneRequest[]): Observable<Quotation> {
        return this.http.put<Quotation>(
            `${this.baseUrl}/${quotationId}/payment-milestones`,
            milestones
        );
    }

    // ==================== PDF Generation ====================

    /**
     * Generate PDF for a quotation
     */
    generatePdf(id: number): Observable<Blob> {
        return this.http.get(`${this.baseUrl}/${id}/pdf`, {
            responseType: 'blob'
        });
    }

    /**
     * Download PDF for a quotation
     */
    downloadPdf(id: number, quotationNo: string): void {
        this.generatePdf(id).subscribe(blob => {
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `Quotation_${quotationNo}.pdf`;
            link.click();
            window.URL.revokeObjectURL(url);
        });
    }
    printPdf(id: number, quotationNo: string): void {
        this.generatePdf(id).subscribe(blob => {
            const url = window.URL.createObjectURL(blob);
            window.open(url, '_blank');
            setTimeout(() => window.URL.revokeObjectURL(url), 1000);

        });
    }
    // ==================== Versioning ====================

    /**
     * Create a new version of a quotation
     */
    createNewVersion(id: number): Observable<Quotation> {
        return this.http.post<Quotation>(`${this.baseUrl}/${id}/new-version`, {});
    }
}
