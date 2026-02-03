import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

export enum CustomFieldType {
    Text = 0,
    Number = 1,
    Date = 2,
    Boolean = 3,
    Dropdown = 4,
    File = 5,
    EntityRef = 6
}

export const CustomFieldTypeLabels: Record<CustomFieldType, string> = {
    [CustomFieldType.Text]: 'Text',
    [CustomFieldType.Number]: 'Number',
    [CustomFieldType.Date]: 'Date',
    [CustomFieldType.Boolean]: 'Yes/No',
    [CustomFieldType.Dropdown]: 'Dropdown',
    [CustomFieldType.File]: 'File',
    [CustomFieldType.EntityRef]: 'Entity Reference'
};

export interface CustomFieldDefinition {
    id: number;
    companyId: number;
    name: string;
    key: string;
    fieldType: CustomFieldType;
    options?: string; // JSON string
    isRequired: boolean;
    targetEntity: string;
    isActive: boolean;
}

export interface CreateCustomFieldRequest {
    name: string;
    key: string;
    fieldType: CustomFieldType;
    options?: string;
    isRequired: boolean;
    targetEntity: string;
}

export interface UpdateCustomFieldRequest {
    name?: string;
    options?: string;
    isRequired?: boolean;
    isActive?: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class CustomFieldService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/custom-fields`;

    getAll(targetEntity: string = 'Employee', includeInactive: boolean = false): Observable<CustomFieldDefinition[]> {
        let params = new HttpParams()
            .set('targetEntity', targetEntity)
            .set('includeInactive', includeInactive.toString());
        return this.http.get<CustomFieldDefinition[]>(this.apiUrl, { params });
    }

    getById(id: number): Observable<CustomFieldDefinition> {
        return this.http.get<CustomFieldDefinition>(`${this.apiUrl}/${id}`);
    }

    create(request: CreateCustomFieldRequest): Observable<CustomFieldDefinition> {
        return this.http.post<CustomFieldDefinition>(this.apiUrl, request);
    }

    update(id: number, request: UpdateCustomFieldRequest): Observable<CustomFieldDefinition> {
        return this.http.put<CustomFieldDefinition>(`${this.apiUrl}/${id}`, request);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
