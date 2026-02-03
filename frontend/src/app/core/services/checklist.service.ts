import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ChecklistItem {
    id: number;
    description: string;
    isCompleted: boolean;
    completedAt?: string;
    dependencyType?: string;
}

export interface Checklist {
    id: number;
    employeeId: number;
    title: string;
    status: string;
    progress: number;
    createdAt: string;
    completedAt?: string;
    items: ChecklistItem[];
}

@Injectable({
    providedIn: 'root'
})
export class ChecklistService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = `${environment.apiUrl}/hr/checklists`;

    getByEmployee(employeeId: number): Observable<Checklist> {
        return this.http.get<Checklist>(`${this.baseUrl}/employee/${employeeId}`);
    }

    createOnboarding(employeeId: number): Observable<Checklist> {
        return this.http.post<Checklist>(`${this.baseUrl}/onboarding/${employeeId}`, {});
    }

    createOffboarding(employeeId: number): Observable<Checklist> {
        return this.http.post<Checklist>(`${this.baseUrl}/offboarding/${employeeId}`, {});
    }

    toggleItem(itemId: number, isCompleted: boolean): Observable<ChecklistItem> {
        return this.http.put<ChecklistItem>(`${this.baseUrl}/items/${itemId}/toggle`, { isCompleted });
    }
}
