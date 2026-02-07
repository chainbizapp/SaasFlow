import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

// DTOs
export interface EmployeeSummary {
    id: number;
    employeeCode: string;
    fullName: string;
    email: string;
    department?: string;
    jobTitle?: string;
    status: string;
    hireDate: string;
    profilePhotoUrl?: string;
}

export interface EmployeeDetail extends EmployeeSummary {
    departmentId?: number;
    phone?: string;
    dateOfBirth?: string;
    gender?: string;
    address?: string;
    jobGrade?: string;
    employmentType: string;
    managerId?: number;
    managerName?: string;
    workScheduleId?: number;
    workScheduleName?: string;
    terminationDate?: string;
    // New Fields
    registeredAddress?: string;
    firstNameEn?: string;
    lastNameEn?: string;
    firstNameTh?: string;
    lastNameTh?: string;
    thaiCitizenId?: string;
    passportNumber?: string;
    passportExpiry?: string;
    nationality?: string;
    maritalStatus?: string;
    probationEndDate?: string;
    customValues?: { [key: string]: any };
    emergencyContacts?: EmergencyContact[];
    documents?: EmployeeDocument[];
    directReports?: EmployeeSummary[];
}

export interface CreateEmployeeRequest {
    employeeCode?: string;
    fullName: string;
    email: string;
    phone?: string;
    dateOfBirth?: string;
    gender?: string;
    address?: string;
    departmentId?: number;
    jobTitle?: string;
    jobGrade?: string;
    hireDate: string;
    employmentType: string;
    managerId?: number;
    workScheduleId?: number;
    // New Fields
    registeredAddress?: string;
    firstNameEn?: string;
    lastNameEn?: string;
    firstNameTh?: string;
    lastNameTh?: string;
    thaiCitizenId?: string;
    passportNumber?: string;
    passportExpiry?: string;
    nationality?: string;
    maritalStatus?: string;
    probationEndDate?: string;
    customValues?: { [key: string]: any };
}

export interface UpdateEmployeeRequest {
    fullName?: string;
    email?: string;
    phone?: string;
    dateOfBirth?: string;
    gender?: string;
    address?: string;
    departmentId?: number;
    jobTitle?: string;
    jobGrade?: string;
    employmentType?: string;
    status?: string;
    managerId?: number;
    workScheduleId?: number;
    // New Fields
    registeredAddress?: string;
    firstNameEn?: string;
    lastNameEn?: string;
    firstNameTh?: string;
    lastNameTh?: string;
    thaiCitizenId?: string;
    passportNumber?: string;
    passportExpiry?: string;
    nationality?: string;
    maritalStatus?: string;
    probationEndDate?: string;
    customValues?: { [key: string]: any };
}

export interface OffboardRequest {
    separationType: string;
    lastWorkingDay: string;
    notes?: string;
}

export interface TransitionStatusRequest {
    newStatus: string;
    reason?: string;
    effectiveDate?: string;
    probationEndDate?: string;
}

export interface EmergencyContact {
    id?: number;
    name: string;
    relationship: string;
    phone: string;
    alternatePhone?: string;
    isPrimary: boolean;
}

export interface EmployeeDocument {
    id: number;
    documentType: string;
    fileName: string;
    downloadUrl: string;
    expiryDate?: string;
    status: string;
    uploadedAt: string;
    documentRequirementId?: number;
}

export interface EmploymentHistory {
    id: number;
    changeType: string;
    effectiveDate: string;
    previousDepartment?: string;
    newDepartment?: string;
    previousJobTitle?: string;
    newJobTitle?: string;
    previousStatus?: string;
    newStatus?: string;
    notes?: string;
    createdBy?: string;
    createdAt: string;
}

export interface PagedResult<T> {
    items: T[];
    totalCount: number;
    page: number;
    pageSize: number;
    totalPages: number;
}

export interface EmployeeListFilter {
    search?: string;
    departmentId?: number;
    status?: string;
    includeInactive?: boolean;
    page?: number;
    pageSize?: number;
    sortBy?: string;
    sortDir?: string;
}

@Injectable({
    providedIn: 'root'
})
export class EmployeeService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = `${environment.apiUrl}/hr/employees`;

    getAll(filter: EmployeeListFilter = {}): Observable<PagedResult<EmployeeSummary>> {
        let params = new HttpParams();
        if (filter.search) params = params.set('search', filter.search);
        if (filter.departmentId) params = params.set('departmentId', filter.departmentId.toString());
        if (filter.status) params = params.set('status', filter.status);
        if (filter.includeInactive) params = params.set('includeInactive', 'true');
        if (filter.page) params = params.set('page', filter.page.toString());
        if (filter.pageSize) params = params.set('pageSize', filter.pageSize.toString());
        if (filter.sortBy) params = params.set('sortBy', filter.sortBy);
        if (filter.sortDir) params = params.set('sortDir', filter.sortDir);

        return this.http.get<PagedResult<EmployeeSummary>>(this.baseUrl, { params });
    }

    getById(id: number): Observable<EmployeeDetail> {
        return this.http.get<EmployeeDetail>(`${this.baseUrl}/${id}`);
    }

    getNextCode(): Observable<{ nextCode: string }> {
        return this.http.get<{ nextCode: string }>(`${this.baseUrl}/next-code`);
    }

    create(request: CreateEmployeeRequest): Observable<EmployeeSummary> {
        return this.http.post<EmployeeSummary>(this.baseUrl, request);
    }

    update(id: number, request: UpdateEmployeeRequest): Observable<EmployeeSummary> {
        return this.http.put<EmployeeSummary>(`${this.baseUrl}/${id}`, request);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }

    offboard(id: number, request: OffboardRequest): Observable<void> {
        return this.http.post<void>(`${this.baseUrl}/${id}/offboard`, request);
    }

    transitionStatus(id: number, request: TransitionStatusRequest): Observable<EmployeeSummary> {
        return this.http.post<EmployeeSummary>(`${this.baseUrl}/${id}/transition`, request);
    }

    // Emergency Contacts
    getEmergencyContacts(employeeId: number): Observable<EmergencyContact[]> {
        return this.http.get<EmergencyContact[]>(`${this.baseUrl}/${employeeId}/emergency-contacts`);
    }

    addEmergencyContact(employeeId: number, contact: EmergencyContact): Observable<EmergencyContact> {
        return this.http.post<EmergencyContact>(`${this.baseUrl}/${employeeId}/emergency-contacts`, contact);
    }

    updateEmergencyContact(employeeId: number, contactId: number, contact: EmergencyContact): Observable<EmergencyContact> {
        return this.http.put<EmergencyContact>(`${this.baseUrl}/${employeeId}/emergency-contacts/${contactId}`, contact);
    }

    deleteEmergencyContact(employeeId: number, contactId: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${employeeId}/emergency-contacts/${contactId}`);
    }

    // Documents
    getDocuments(employeeId: number): Observable<EmployeeDocument[]> {
        return this.http.get<EmployeeDocument[]>(`${this.baseUrl}/${employeeId}/documents`);
    }

    uploadDocument(employeeId: number, file: File, documentType: string, expiryDate?: string, notes?: string, documentRequirementId?: number): Observable<EmployeeDocument> {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('documentType', documentType);
        if (expiryDate) formData.append('expiryDate', expiryDate);
        if (notes) formData.append('notes', notes);
        if (documentRequirementId) formData.append('documentRequirementId', documentRequirementId.toString());

        return this.http.post<EmployeeDocument>(`${this.baseUrl}/${employeeId}/documents`, formData);
    }

    deleteDocument(employeeId: number, documentId: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${employeeId}/documents/${documentId}`);
    }

    // Employment History
    getHistory(employeeId: number): Observable<EmploymentHistory[]> {
        return this.http.get<EmploymentHistory[]>(`${this.baseUrl}/${employeeId}/history`);
    }

    // Export
    export(filter: EmployeeListFilter = {}): Observable<Blob> {
        let params = new HttpParams();
        if (filter.search) params = params.set('search', filter.search);
        if (filter.departmentId) params = params.set('departmentId', filter.departmentId.toString());
        if (filter.status) params = params.set('status', filter.status);
        if (filter.includeInactive) params = params.set('includeInactive', 'true');
        // Export ignores pagination

        return this.http.get(`${this.baseUrl}/export`, { params, responseType: 'blob' });
    }
}
