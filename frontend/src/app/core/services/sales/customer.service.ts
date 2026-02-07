import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
    Customer,
    CustomerCreateRequest,
    CustomerUpdateRequest,
    CustomerListResponse,
    CustomerSearchResult,
    CustomerHistory,
    FollowUpReminder,
    FollowUpCreateRequest,
    CustomerStage
} from '../../models/sales/customer.model';

@Injectable({
    providedIn: 'root'
})
export class CustomerService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = `${environment.apiUrl}/sales/customers`;

    /**
     * Get paginated list of customers
     */
    getList(
        page = 1,
        pageSize = 20,
        search?: string,
        tags?: string,
        stage?: CustomerStage,
        sortBy?: string,
        sortDescending = false
    ): Observable<CustomerListResponse> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('pageSize', pageSize.toString())
            .set('sortDescending', sortDescending.toString());

        if (search) params = params.set('search', search);
        if (tags) params = params.set('tags', tags);
        if (stage !== undefined && stage !== null) params = params.set('stage', stage.toString());
        if (sortBy) params = params.set('sortBy', sortBy);

        return this.http.get<CustomerListResponse>(this.baseUrl, { params });
    }

    /**
     * Get customer by ID
     */
    getById(id: number): Observable<Customer> {
        return this.http.get<Customer>(`${this.baseUrl}/${id}`);
    }

    /**
     * Create a new customer
     */
    create(request: CustomerCreateRequest): Observable<Customer> {
        return this.http.post<Customer>(this.baseUrl, request);
    }

    /**
     * Update an existing customer
     */
    update(id: number, request: CustomerUpdateRequest): Observable<Customer> {
        return this.http.put<Customer>(`${this.baseUrl}/${id}`, request);
    }

    /**
     * Delete a customer (soft delete)
     */
    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }

    /**
     * Search customers for autocomplete
     */
    search(query: string, limit = 10): Observable<CustomerSearchResult[]> {
        const params = new HttpParams()
            .set('q', query)
            .set('limit', limit.toString());
        return this.http.get<CustomerSearchResult[]>(`${this.baseUrl}/search`, { params });
    }

    /**
     * Get customer history (quotations, projects, follow-ups)
     */
    getHistory(id: number): Observable<CustomerHistory> {
        return this.http.get<CustomerHistory>(`${this.baseUrl}/${id}/history`);
    }

    // Follow-up Reminder methods

    /**
     * Get follow-up reminders for a customer
     */
    getFollowUps(customerId: number, includeCompleted = false): Observable<FollowUpReminder[]> {
        const params = new HttpParams()
            .set('includeCompleted', includeCompleted.toString());
        return this.http.get<FollowUpReminder[]>(
            `${this.baseUrl}/${customerId}/follow-ups`,
            { params }
        );
    }

    /**
     * Add a follow-up reminder
     */
    addFollowUp(customerId: number, request: FollowUpCreateRequest): Observable<FollowUpReminder> {
        return this.http.post<FollowUpReminder>(
            `${this.baseUrl}/${customerId}/follow-ups`,
            request
        );
    }

    /**
     * Mark a follow-up as completed
     */
    completeFollowUp(customerId: number, reminderId: number): Observable<void> {
        return this.http.post<void>(
            `${this.baseUrl}/${customerId}/follow-ups/${reminderId}/complete`,
            {}
        );
    }

    /**
     * Delete a follow-up reminder
     */
    deleteFollowUp(customerId: number, reminderId: number): Observable<void> {
        return this.http.delete<void>(
            `${this.baseUrl}/${customerId}/follow-ups/${reminderId}`
        );
    }
}
