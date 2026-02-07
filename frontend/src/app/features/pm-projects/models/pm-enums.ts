/**
 * Project Management Module - Project Status Enum
 */
export enum PMProjectStatus {
    Draft = 'Draft',
    InProgress = 'InProgress',
    OnHold = 'OnHold',
    Completed = 'Completed'
}

/**
 * Project Management Module - Task Status Enum
 * Aligned with Task Tracking module board columns
 */
export enum PMTaskStatus {
    Backlog = 'Backlog',
    InProgress = 'InProgress',
    Blocked = 'Blocked',
    Review = 'Review',
    Done = 'Done'
}

/**
 * Get display label for project status
 */
export function getProjectStatusLabel(status: PMProjectStatus): string {
    switch (status) {
        case PMProjectStatus.Draft: return 'Draft';
        case PMProjectStatus.InProgress: return 'In Progress';
        case PMProjectStatus.OnHold: return 'On Hold';
        case PMProjectStatus.Completed: return 'Completed';
        default: return status;
    }
}

/**
 * Get CSS class for project status badge
 */
export function getProjectStatusClass(status: PMProjectStatus): string {
    switch (status) {
        case PMProjectStatus.Draft: return 'bg-gray-100 text-gray-800';
        case PMProjectStatus.InProgress: return 'bg-blue-100 text-blue-800';
        case PMProjectStatus.OnHold: return 'bg-yellow-100 text-yellow-800';
        case PMProjectStatus.Completed: return 'bg-green-100 text-green-800';
        default: return 'bg-gray-100 text-gray-800';
    }
}

/**
 * Get display label for task status
 */
export function getTaskStatusLabel(status: PMTaskStatus): string {
    switch (status) {
        case PMTaskStatus.Backlog: return 'Backlog';
        case PMTaskStatus.InProgress: return 'In Progress';
        case PMTaskStatus.Blocked: return 'Blocked';
        case PMTaskStatus.Review: return 'Review';
        case PMTaskStatus.Done: return 'Done';
        default: return status;
    }
}

/**
 * Get CSS class for task status badge
 */
export function getTaskStatusClass(status: PMTaskStatus): string {
    switch (status) {
        case PMTaskStatus.Backlog: return 'bg-slate-100 text-slate-700';
        case PMTaskStatus.InProgress: return 'bg-blue-100 text-blue-700';
        case PMTaskStatus.Blocked: return 'bg-red-100 text-red-700';
        case PMTaskStatus.Review: return 'bg-amber-100 text-amber-700';
        case PMTaskStatus.Done: return 'bg-emerald-100 text-emerald-700';
        default: return 'bg-gray-100 text-gray-800';
    }
}
