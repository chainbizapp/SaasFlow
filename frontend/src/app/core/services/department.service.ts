import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { EmployeeSummary } from './employee.service';

export interface Department {
    id: number;
    name: string;
    code?: string;
    parentId?: number;
    level: number;
    employeeCount: number;
    isActive: boolean;
}

export interface DepartmentDetail extends Department {
    description?: string;
    parentName?: string;
    path: string;
    childCount: number;
    createdAt: string;
}

export interface CreateDepartmentRequest {
    name: string;
    code?: string;
    parentId?: number;
    description?: string;
}

export interface UpdateDepartmentRequest {
    name?: string;
    code?: string;
    description?: string;
    parentId?: number | null;
    isActive?: boolean;
}

export interface OrgTreeNode {
    id: number;
    name: string;
    code?: string;
    level: number;
    employeeCount: number;
    employees?: EmployeeSummary[];
    children?: OrgTreeNode[];
}

@Injectable({
    providedIn: 'root'
})
export class DepartmentService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = `${environment.apiUrl}/hr/departments`;

    getAll(includeInactive = false): Observable<Department[]> {
        const params = new HttpParams().set('includeInactive', includeInactive.toString());
        return this.http.get<Department[]>(this.baseUrl, { params });
    }

    getById(id: number): Observable<DepartmentDetail> {
        return this.http.get<DepartmentDetail>(`${this.baseUrl}/${id}`);
    }

    getOrgTree(includeEmployees = true, maxDepth = 10): Observable<OrgTreeNode[]> {
        const params = new HttpParams()
            .set('includeEmployees', includeEmployees.toString())
            .set('maxDepth', maxDepth.toString());
        return this.http.get<OrgTreeNode[]>(`${this.baseUrl}/tree`, { params });
    }

    create(request: CreateDepartmentRequest): Observable<Department> {
        return this.http.post<Department>(this.baseUrl, request);
    }

    update(id: number, request: UpdateDepartmentRequest): Observable<Department> {
        return this.http.put<Department>(`${this.baseUrl}/${id}`, request);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }

    move(id: number, newParentId: number | null): Observable<void> {
        return this.http.post<void>(`${this.baseUrl}/${id}/move`, { newParentId });
    }

    getEmployees(id: number, includeSubDepartments = false): Observable<EmployeeSummary[]> {
        const params = new HttpParams().set('includeSubDepartments', includeSubDepartments.toString());
        return this.http.get<EmployeeSummary[]>(`${this.baseUrl}/${id}/employees`, { params });
    }
}
