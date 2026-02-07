import { ProjectStatus } from './enums';

export interface Project {
    id: number;
    name: string;
    description?: string;
    status: ProjectStatus;
    customerId: number;
    customerName: string;
    quotationId?: number;
    quotationNo?: string;
    startDate?: string;
    endDate?: string;
    value: number;
    tags?: string; // JSON string in backend, maybe parsed array here? or just string
    showInTaskBoard: boolean;
    createdAt: string;
    createdByName?: string;
    updatedAt?: string;
}

export interface TaskBoardProject {
    id: number;
    name: string;
}

export interface CreateProjectRequest {
    name: string;
    description?: string;
    customerId: number;
    quotationId?: number;
    startDate?: string;
    endDate?: string;
    value: number;
    tags?: string;
    showInTaskBoard?: boolean;
}

export interface UpdateProjectRequest {
    name: string;
    description?: string;
    startDate?: string;
    endDate?: string;
    value: number;
    tags?: string;
    status?: ProjectStatus;
    showInTaskBoard?: boolean;
}

export interface ProjectListResponse {
    items: Project[];
    totalCount: number;
    page: number;
    pageSize: number;
    totalPages: number;
}

export interface PipelineResponse {
    [status: string]: Project[];
}

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
    [ProjectStatus.New]: 'New',
    [ProjectStatus.InProgress]: 'In Progress',
    [ProjectStatus.Review]: 'Review',
    [ProjectStatus.Completed]: 'Completed',
    [ProjectStatus.OnHold]: 'On Hold'
};

export const PROJECT_STATUS_COLORS: Record<ProjectStatus, string> = {
    [ProjectStatus.New]: 'blue',
    [ProjectStatus.InProgress]: 'indigo',
    [ProjectStatus.Review]: 'orange',
    [ProjectStatus.Completed]: 'green',
    [ProjectStatus.OnHold]: 'gray'
};
