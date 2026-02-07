import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Project, CreateProjectRequest, UpdateProjectRequest, ProjectListResponse, PipelineResponse, TaskBoardProject } from '../../models/sales/project.model';
import { ProjectStatus } from '../../models/sales/enums';

@Injectable({
    providedIn: 'root'
})
export class ProjectService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/sales/projects`;

    getList(
        page = 1,
        pageSize = 20,
        status?: ProjectStatus,
        customerId?: number,
        search?: string,
        sortBy?: string,
        sortDescending = false,
        showInTaskBoard?: boolean
    ): Observable<ProjectListResponse> {
        let params = new HttpParams()
            .set('page', page)
            .set('pageSize', pageSize)
            .set('sortDescending', sortDescending);

        if (status !== undefined) params = params.set('status', status);
        if (customerId) params = params.set('customerId', customerId);
        if (search) params = params.set('search', search);
        if (sortBy) params = params.set('sortBy', sortBy);
        if (showInTaskBoard !== undefined) params = params.set('showInTaskBoard', showInTaskBoard);

        return this.http.get<ProjectListResponse>(this.apiUrl, { params });
    }

    getById(id: number): Observable<Project> {
        return this.http.get<Project>(`${this.apiUrl}/${id}`);
    }

    create(request: CreateProjectRequest): Observable<Project> {
        return this.http.post<Project>(this.apiUrl, request);
    }

    update(id: number, request: UpdateProjectRequest): Observable<Project> {
        return this.http.put<Project>(`${this.apiUrl}/${id}`, request);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    updateStatus(id: number, status: ProjectStatus): Observable<Project> {
        return this.http.patch<Project>(`${this.apiUrl}/${id}/status`, { status });
    }

    getPipeline(search?: string, customerId?: number): Observable<PipelineResponse> {
        let params = new HttpParams();
        if (search) params = params.set('search', search);
        if (customerId) params = params.set('customerId', customerId);

        return this.http.get<PipelineResponse>(`${this.apiUrl}/pipeline`, { params });
    }

    /**
     * Get projects that are visible in the task board
     */
    getTaskBoardProjects(): Observable<TaskBoardProject[]> {
        return this.http.get<TaskBoardProject[]>(`${this.apiUrl}/taskboard`);
    }
}

