import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DocumentStage } from '../enums/document-stage.enum';

export interface DocumentRequirement {
    id: number;
    name: string;
    description?: string;
    stage: DocumentStage;
    isMandatory: boolean;
    hasTemplate: boolean;
    templateFileName?: string;
}

export interface CreateRequirementRequest {
    name: string;
    description?: string;
    stage: DocumentStage;
    isMandatory: boolean;
    file?: File;
}

export interface UpdateRequirementRequest {
    name: string;
    description?: string;
    stage: DocumentStage;
    isMandatory: boolean;
    file?: File;
    removeTemplate: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class DocumentRequirementService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/document-requirements`;

    getAll(stage?: DocumentStage, includeInactive: boolean = false): Observable<DocumentRequirement[]> {
        let params: any = { includeInactive };
        if (stage) {
            params.stage = stage;
        }
        return this.http.get<DocumentRequirement[]>(this.apiUrl, { params });
    }

    getById(id: number): Observable<DocumentRequirement> {
        return this.http.get<DocumentRequirement>(`${this.apiUrl}/${id}`);
    }

    create(request: CreateRequirementRequest): Observable<DocumentRequirement> {
        const formData = new FormData();
        formData.append('name', request.name);
        if (request.description) formData.append('description', request.description);
        formData.append('stage', request.stage.toString());
        formData.append('isMandatory', request.isMandatory.toString());
        if (request.file) formData.append('file', request.file);

        return this.http.post<DocumentRequirement>(this.apiUrl, formData);
    }

    update(id: number, request: UpdateRequirementRequest): Observable<DocumentRequirement> {
        const formData = new FormData();
        formData.append('name', request.name);
        if (request.description) formData.append('description', request.description);
        formData.append('stage', request.stage.toString());
        formData.append('isMandatory', request.isMandatory.toString());
        formData.append('removeTemplate', request.removeTemplate.toString());
        if (request.file) formData.append('file', request.file);

        return this.http.put<DocumentRequirement>(`${this.apiUrl}/${id}`, formData);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    downloadTemplate(id: number): Observable<Blob> {
        return this.http.get(`${this.apiUrl}/${id}/template`, { responseType: 'blob' });
    }
}
