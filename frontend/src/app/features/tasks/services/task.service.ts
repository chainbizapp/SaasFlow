import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface CreateTaskDto {
    boardId: number;
    columnId: number;
    objective: string;
    definitionOfDone: string;
    evidenceType: number; // Enum
    size: number; // Enum
    targetDate?: string;
    startDate?: string;
    projectName?: string;
    ownerId?: number;
    tags?: string[];
}

export interface TaskItem {
    id: number;
    boardId: number;
    columnId: number;
    objective: string;
    definitionOfDone?: string;
    evidenceType: number;
    size: number;
    ownerId: number;
    owner?: {
        fullName: string;
        taskNickName?: string;
    };
    column?: {
        name: string;
        systemType: number;
    };
    targetDate?: string;
    startDate?: string;
    projectName?: string;
    tags?: string[];
    createdAt: string;
    orderIndex?: number;
    evidenceCount?: number;
    evidence?: {
        id: number;
        value: string;
        type: number;
        uploadedAt: string;
    }[];
    notes?: {
        id: number;
        content: string;
        createdById: number;
        createdBy: {
            fullName: string;
        };
        createdAt: string;
    }[];
    activityLogs?: {
        id: number;
        action: string;
        details?: string;
        actorId: number;
        timestamp: string;
    }[];
}

export interface UpdateTaskDto {
    objective: string;
    definitionOfDone: string;
    evidenceType: number;
    size: number;
    targetDate?: string;
    startDate?: string;
    projectName?: string;
    ownerId?: number;
    tags?: string[];
}

export interface ActivityLog {
    id: number;
    taskId: number;
    taskObjective: string;
    action: string;
    details?: string;
    actorId: number;
    actorName: string;
    timestamp: string;
}

@Injectable({
    providedIn: 'root'
})
export class TaskService {
    private apiUrl = `${environment.apiUrl}/tasks`;

    constructor(private http: HttpClient) { }

    createTask(dto: CreateTaskDto): Observable<TaskItem> {
        return this.http.post<TaskItem>(this.apiUrl, dto);
    }

    getTaskById(id: number): Observable<TaskItem> {
        return this.http.get<TaskItem>(`${this.apiUrl}/${id}`);
    }

    getTasksByBoard(boardId: number): Observable<TaskItem[]> {
        return this.http.get<TaskItem[]>(`${this.apiUrl}/board`);
    }

    updateTask(id: number, dto: UpdateTaskDto): Observable<TaskItem> {
        return this.http.put<TaskItem>(`${this.apiUrl}/${id}`, dto);
    }

    moveTask(taskId: number, targetColumnId: number, blockerReason?: string, orderIndex?: number): Observable<TaskItem> {
        return this.http.put<TaskItem>(`${this.apiUrl}/${taskId}/move`, { targetColumnId, blockerReason, orderIndex });
    }

    uploadEvidence(taskId: number, file: File | null, url: string | null, type: string): Observable<void> {
        const formData = new FormData();
        if (file) formData.append('file', file);
        if (url) formData.append('url', url);
        formData.append('type', type);

        return this.http.post<void>(`${this.apiUrl}/${taskId}/evidence`, formData);
    }

    getMetrics(boardId: number): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/board/metrics`);
    }

    getBoards(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/boards`);
    }

    updateColumnWipLimit(columnId: number, wipLimit: number): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}/column/${columnId}/wip-limit`, { wipLimit });
    }

    deleteEvidence(taskId: number, evidenceId: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${taskId}/evidence/${evidenceId}`);
    }

    getTags(): Observable<string[]> {
        return this.http.get<string[]>(`${this.apiUrl}/tags`);
    }

    deleteTag(tagName: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/tags/${tagName}`);
    }

    deleteTask(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    addNote(taskId: number, content: string): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/${taskId}/notes`, { content });
    }

    generateAiSummaryReport(): Observable<Blob> {
        return this.http.get(`${this.apiUrl}/reports/ai-summary`, { responseType: 'blob' });
    }

    getRecentActivity(): Observable<ActivityLog[]> {
        return this.http.get<ActivityLog[]>(`${this.apiUrl}/activity`);
    }
}
