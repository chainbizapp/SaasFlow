import { PMTaskStatus } from './pm-enums';

/**
 * Task DTO for reading project tasks (flat structure).
 */
export interface PMProjectTask {
    id: number;
    projectId: number;
    parentTaskId: number | null;
    path: string;
    level: number;
    name: string;
    description?: string;
    startDate: string;      // ISO date string
    endDate: string;        // ISO date string
    duration: number;
    responsibleUserId: number;
    responsibleUserName: string;
    status: PMTaskStatus;
    progress: number;
    order: number;
    hasChildren: boolean;
    childCount: number;
    createdAt: string;
    updatedAt: string;
}

/**
 * Hierarchical task tree DTO with nested children.
 */
export interface PMProjectTaskTree extends PMProjectTask {
    children: PMProjectTaskTree[];
}

/**
 * DTO for creating a new project task.
 */
export interface CreatePMProjectTaskDto {
    parentTaskId?: number | null;
    name: string;
    description?: string;
    startDate: string;
    endDate: string;
    responsibleUserId: number;
    status?: PMTaskStatus;
    progress?: number;
    order?: number;
}

/**
 * DTO for updating an existing project task.
 */
export interface UpdatePMProjectTaskDto {
    parentTaskId?: number | null;
    name?: string;
    description?: string;
    startDate?: string;
    endDate?: string;
    responsibleUserId?: number;
    status?: PMTaskStatus;
    progress?: number;
    order?: number;
}

/**
 * DTO for quick progress update.
 */
export interface UpdateTaskProgressDto {
    progress: number;
}

/**
 * Flat node for Angular Material CDK Tree (used internally by TaskTreeComponent).
 */
export interface TaskFlatNode {
    id: number;
    name: string;
    level: number;
    expandable: boolean;
    task: PMProjectTaskTree;
}
/**
 * DTO for reordering tasks.
 */
export interface ReorderTasksDto {
    updates: TaskHierarchyUpdateDto[];
}

export interface TaskHierarchyUpdateDto {
    taskId: number;
    parentId: number | null;
    order: number;
}
