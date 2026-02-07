import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
    PMProject,
    CreatePMProjectDto,
    UpdatePMProjectDto,
    PaginatedResponse,
    PMProjectQueryParams
} from '../models/pm-project.model';
import {
    PMProjectMember,
    AddPMProjectMemberDto
} from '../models/pm-project-member.model';
import {
    PMProjectTask,
    PMProjectTaskTree,
    CreatePMProjectTaskDto,
    UpdatePMProjectTaskDto,
    UpdateTaskProgressDto,
    ReorderTasksDto,
    TaskHierarchyUpdateDto
} from '../models/pm-project-task.model';
import { PMTaskStatus } from '../models/pm-enums';

/**
 * Query parameters for task filtering.
 */
export interface TaskQueryParams {
    status?: PMTaskStatus;
    responsibleUserId?: number;
    level?: number;
}

/**
 * Service for Project Management API operations.
 */
@Injectable({
    providedIn: 'root'
})
export class PMProjectService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = `${environment.apiUrl}/pm`;

    // ========== Project Operations ==========

    /**
     * Get paginated list of projects with optional filtering.
     */
    getProjects(params: PMProjectQueryParams = {}): Observable<PaginatedResponse<PMProject>> {
        let httpParams = new HttpParams();

        if (params.page) httpParams = httpParams.set('page', params.page.toString());
        if (params.pageSize) httpParams = httpParams.set('pageSize', params.pageSize.toString());
        if (params.status) httpParams = httpParams.set('status', params.status);
        if (params.ownerId) httpParams = httpParams.set('ownerId', params.ownerId.toString());
        if (params.search) httpParams = httpParams.set('search', params.search);
        if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
        if (params.sortOrder) httpParams = httpParams.set('sortOrder', params.sortOrder);

        return this.http.get<PaginatedResponse<PMProject>>(`${this.baseUrl}/projects`, { params: httpParams });
    }

    /**
     * Get a single project by ID.
     */
    getProject(id: number): Observable<PMProject> {
        return this.http.get<PMProject>(`${this.baseUrl}/projects/${id}`);
    }

    /**
     * Create a new project.
     */
    createProject(dto: CreatePMProjectDto): Observable<PMProject> {
        return this.http.post<PMProject>(`${this.baseUrl}/projects`, dto);
    }

    /**
     * Update an existing project.
     */
    updateProject(id: number, dto: UpdatePMProjectDto): Observable<PMProject> {
        return this.http.put<PMProject>(`${this.baseUrl}/projects/${id}`, dto);
    }

    /**
     * Delete a project.
     */
    deleteProject(id: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/projects/${id}`);
    }

    // ========== Member Operations ==========

    /**
     * Get all members of a project.
     */
    getProjectMembers(projectId: number): Observable<PMProjectMember[]> {
        return this.http.get<PMProjectMember[]>(`${this.baseUrl}/projects/${projectId}/members`);
    }

    /**
     * Add a member to a project.
     */
    addProjectMember(projectId: number, dto: AddPMProjectMemberDto): Observable<PMProjectMember> {
        return this.http.post<PMProjectMember>(`${this.baseUrl}/projects/${projectId}/members`, dto);
    }

    /**
     * Remove a member from a project.
     */
    removeProjectMember(projectId: number, userId: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/projects/${projectId}/members/${userId}`);
    }

    // ========== Task Operations ==========

    /**
     * Get all tasks for a project (flat list) with optional filtering.
     */
    getProjectTasks(projectId: number, params: TaskQueryParams = {}): Observable<PMProjectTask[]> {
        let httpParams = new HttpParams();

        if (params.status) httpParams = httpParams.set('status', params.status);
        if (params.responsibleUserId) httpParams = httpParams.set('responsibleUserId', params.responsibleUserId.toString());
        if (params.level !== undefined) httpParams = httpParams.set('level', params.level.toString());

        return this.http.get<PMProjectTask[]>(`${this.baseUrl}/projects/${projectId}/tasks`, { params: httpParams });
    }

    /**
     * Get hierarchical task tree for a project.
     */
    getProjectTaskTree(projectId: number): Observable<PMProjectTaskTree[]> {
        return this.http.get<PMProjectTaskTree[]>(`${this.baseUrl}/projects/${projectId}/tasks/tree`);
    }

    /**
     * Get a single task by ID.
     */
    getTask(id: number): Observable<PMProjectTask> {
        return this.http.get<PMProjectTask>(`${this.baseUrl}/tasks/${id}`);
    }

    /**
     * Create a new task in a project.
     */
    createTask(projectId: number, dto: CreatePMProjectTaskDto): Observable<PMProjectTask> {
        return this.http.post<PMProjectTask>(`${this.baseUrl}/projects/${projectId}/tasks`, dto);
    }

    /**
     * Update an existing task.
     */
    updateTask(id: number, dto: UpdatePMProjectTaskDto): Observable<PMProjectTask> {
        return this.http.put<PMProjectTask>(`${this.baseUrl}/tasks/${id}`, dto);
    }

    /**
     * Delete a task.
     */
    deleteTask(id: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/tasks/${id}`);
    }

    /**
     * Quick update task progress only.
     */
    updateTaskProgress(id: number, progress: number): Observable<PMProjectTask> {
        const dto: UpdateTaskProgressDto = { progress };
        return this.http.patch<PMProjectTask>(`${this.baseUrl}/tasks/${id}/progress`, dto);
    }

    /**
     * Reorder tasks and update hierarchy.
     */
    reorderTasks(projectId: number, updates: TaskHierarchyUpdateDto[]): Observable<void> {
        const dto: ReorderTasksDto = { updates };
        return this.http.post<void>(`${this.baseUrl}/projects/${projectId}/tasks/reorder`, dto);
    }
}
