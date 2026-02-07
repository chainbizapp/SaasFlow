import { PMProjectStatus } from './pm-enums';

/**
 * Project DTO - Matches backend PMProjectDto
 */
export interface PMProject {
    id: number;
    name: string;
    description?: string;
    ownerId: number;
    ownerName: string;
    startDate: string; // ISO date string
    endDate: string;   // ISO date string
    duration: number;
    status: PMProjectStatus;
    overallProgress: number;
    taskCount: number;
    createdAt: string;
    updatedAt: string;
}

/**
 * Create Project DTO
 */
export interface CreatePMProjectDto {
    name: string;
    description?: string;
    ownerId: number;
    startDate: string;
    endDate: string;
    status?: PMProjectStatus;
}

/**
 * Update Project DTO
 */
export interface UpdatePMProjectDto {
    name?: string;
    description?: string;
    ownerId?: number;
    startDate?: string;
    endDate?: string;
    status?: PMProjectStatus;
}

/**
 * Paginated response from API
 */
export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        currentPage: number;
        pageSize: number;
        totalItems: number;
        totalPages: number;
    };
}

/**
 * Query params for project list
 */
export interface PMProjectQueryParams {
    page?: number;
    pageSize?: number;
    status?: PMProjectStatus;
    ownerId?: number;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}
