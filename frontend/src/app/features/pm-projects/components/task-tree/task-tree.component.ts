import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, inject, signal, computed, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ScrollingModule, CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { DragDropModule, CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { PMProjectTaskTree, TaskFlatNode, CreatePMProjectTaskDto, UpdatePMProjectTaskDto, TaskHierarchyUpdateDto } from '../../models/pm-project-task.model';
import { PMTaskStatus, getTaskStatusLabel, getTaskStatusClass } from '../../models/pm-enums';
import { PMProjectService, TaskQueryParams } from '../../services/pm-project.service';
import { TaskDetailPanelComponent } from '../task-detail-panel/task-detail-panel.component';

/** Sorting configuration */
interface SortConfig {
    column: 'name' | 'responsible' | 'startDate' | 'endDate' | 'duration' | 'status' | 'progress';
    direction: 'asc' | 'desc';
}

/** Filter state */
interface FilterState {
    status: PMTaskStatus | null;
    responsibleUserId: number | null;
    startDateFrom: string;
    startDateTo: string;
    endDateFrom: string;
    endDateTo: string;
}

@Component({
    selector: 'app-task-tree',
    standalone: true,
    imports: [CommonModule, FormsModule, TranslateModule, ScrollingModule, DragDropModule, TaskDetailPanelComponent],
    templateUrl: './task-tree.component.html',
    styleUrl: './task-tree.component.scss'
})
export class TaskTreeComponent implements OnInit, OnChanges, AfterViewInit {
    private readonly projectService = inject(PMProjectService);

    @ViewChild(CdkVirtualScrollViewport) viewport!: CdkVirtualScrollViewport;

    @Input() projectId!: number;

    private _tasks = signal<PMProjectTaskTree[]>([]);
    @Input() set tasks(value: PMProjectTaskTree[]) {
        // Capture expansion state BEFORE updating tasks
        const currentExpanded = Array.from(this.expandedNodes());

        this._tasks.set(value || []);

        // Restore expansion state after the new tasks are mapped
        // We use a microtask to ensure the signal effects have processed
        if (currentExpanded.length > 0) {
            setTimeout(() => {
                this.expandedNodes.set(new Set(currentExpanded));
            }, 0);
        }
    }
    get tasks(): PMProjectTaskTree[] {
        return this._tasks();
    }
    @Input() users: { id: number; name: string }[] = []; // For responsible user dropdown
    @Input() projectOwnerId: number = 0; // Project owner ID for authorization
    @Input() currentUserId: number = 0; // Current logged-in user ID
    @Input() memberUserIds: number[] = []; // All project member user IDs (includes owner)
    @Output() taskSelected = new EventEmitter<PMProjectTaskTree>();
    @Output() taskUpdated = new EventEmitter<void>();

    // Authorization: allow if user is a project member (owner is always a member)
    isProjectMember = computed(() => {
        if (this.currentUserId === 0) return true; // No auth configured, allow all
        return this.memberUserIds.includes(this.currentUserId);
    });

    // State
    loading = signal(false);
    error = signal<string | null>(null);
    showAddTaskDialog = signal(false);
    addingToParentId = signal<number | null>(null);
    expandedNodes = signal<Set<number>>(new Set());
    showFilterPanel = signal(false);

    // Detail panel state
    selectedTask = signal<PMProjectTaskTree | null>(null);
    showDetailPanel = signal(false);

    // Inline editing states
    editingStatusTaskId = signal<number | null>(null);
    editingResponsibleTaskId = signal<number | null>(null);

    // Sorting
    sortConfig = signal<SortConfig>({ column: 'name', direction: 'asc' });

    // Filtering
    filterState = signal<FilterState>({
        status: null,
        responsibleUserId: null,
        startDateFrom: '',
        startDateTo: '',
        endDateFrom: '',
        endDateTo: ''
    });

    // Virtual scrolling - item height in pixels
    readonly itemHeight = 48;
    readonly useVirtualScroll = computed(() => this.flattenedTasks().length > 50);

    // New task form
    newTaskName = signal('');
    newTaskDescription = signal('');
    newTaskStartDate = signal('');
    newTaskEndDate = signal('');
    newTaskResponsibleUserId = signal(0);
    newTaskStatus = signal<PMTaskStatus>(PMTaskStatus.Backlog);

    // Helper for template
    PMTaskStatus = PMTaskStatus;
    getTaskStatusLabel = getTaskStatusLabel;
    getTaskStatusClass = getTaskStatusClass;

    // Helper for status dropdown in filter
    statusOptions = [
        { value: null, label: 'All' },
        { value: PMTaskStatus.Backlog, label: 'Backlog' },
        { value: PMTaskStatus.InProgress, label: 'In Progress' },
        { value: PMTaskStatus.Blocked, label: 'Blocked' },
        { value: PMTaskStatus.Review, label: 'Review' },
        { value: PMTaskStatus.Done, label: 'Done' }
    ];

    // Status options for inline editing (without "All")
    inlineStatusOptions = [
        { value: PMTaskStatus.Backlog, label: 'Backlog' },
        { value: PMTaskStatus.InProgress, label: 'In Progress' },
        { value: PMTaskStatus.Blocked, label: 'Blocked' },
        { value: PMTaskStatus.Review, label: 'Review' },
        { value: PMTaskStatus.Done, label: 'Done' }
    ];

    // Computed: filtered and sorted flat tasks
    flattenedTasks = computed(() => {
        let result = this.flattenTree(this._tasks());
        result = this.applyFilters(result);
        return result;
    });

    // Active filter count for badge
    activeFilterCount = computed(() => {
        const filters = this.filterState();
        let count = 0;
        if (filters.status !== null) count++;
        if (filters.responsibleUserId !== null) count++;
        if (filters.startDateFrom || filters.startDateTo) count++;
        if (filters.endDateFrom || filters.endDateTo) count++;
        return count;
    });

    ngOnInit(): void {
        // Data is provided by parent [tasks] input
    }

    ngAfterViewInit(): void {
        // Virtual scroll viewport initialization if needed
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['tasks'] && !changes['tasks'].firstChange) {
            // Tasks changed from parent
        }
    }

    loadTasks(): void {
        if (!this.projectId) return;

        // Capture current expansion state
        const currentExpanded = Array.from(this.expandedNodes());

        // Only show full loading spinner if we have no tasks at all
        const isInitialLoad = !this.tasks || this.tasks.length === 0;
        if (isInitialLoad) {
            this.loading.set(true);
        }

        this.error.set(null);

        this.projectService.getProjectTaskTree(this.projectId).subscribe({
            next: (tasks) => {
                // 1. Update the tasks
                this._tasks.set(tasks);

                // 2. Restore expansion state in next tick
                setTimeout(() => {
                    this.expandedNodes.set(new Set(currentExpanded));
                    this.loading.set(false);
                }, 0);
            },
            error: (err) => {
                console.error('Failed to load tasks', err);
                this.error.set('Failed to load tasks');
                this.loading.set(false);
            }
        });
    }

    private flattenTree(tasks: PMProjectTaskTree[], result: PMProjectTaskTree[] = []): PMProjectTaskTree[] {
        for (const task of tasks) {
            result.push(task);
            if (task.children && task.children.length > 0 && this.isExpanded(task.id)) {
                this.flattenTree(task.children, result);
            }
        }
        return result;
    }

    // ========== Filtering ==========

    private applyFilters(tasks: PMProjectTaskTree[]): PMProjectTaskTree[] {
        const filters = this.filterState();

        return tasks.filter(task => {
            // Status filter
            if (filters.status !== null && task.status !== filters.status) {
                return false;
            }

            // Responsible user filter
            if (filters.responsibleUserId !== null && task.responsibleUserId !== filters.responsibleUserId) {
                return false;
            }

            // Start date range filter
            if (filters.startDateFrom) {
                const taskStart = new Date(task.startDate);
                const filterFrom = new Date(filters.startDateFrom);
                if (taskStart < filterFrom) return false;
            }
            if (filters.startDateTo) {
                const taskStart = new Date(task.startDate);
                const filterTo = new Date(filters.startDateTo);
                if (taskStart > filterTo) return false;
            }

            // End date range filter
            if (filters.endDateFrom) {
                const taskEnd = new Date(task.endDate);
                const filterFrom = new Date(filters.endDateFrom);
                if (taskEnd < filterFrom) return false;
            }
            if (filters.endDateTo) {
                const taskEnd = new Date(task.endDate);
                const filterTo = new Date(filters.endDateTo);
                if (taskEnd > filterTo) return false;
            }

            return true;
        });
    }

    toggleFilterPanel(): void {
        this.showFilterPanel.update(v => !v);
    }

    updateFilter<K extends keyof FilterState>(key: K, value: FilterState[K]): void {
        this.filterState.update(state => ({ ...state, [key]: value }));
    }

    clearFilters(): void {
        this.filterState.set({
            status: null,
            responsibleUserId: null,
            startDateFrom: '',
            startDateTo: '',
            endDateFrom: '',
            endDateTo: ''
        });
    }

    // ========== Sorting ==========

    // Sorting logic removed to preserve hierarchy
    private applySorting(tasks: PMProjectTaskTree[]): PMProjectTaskTree[] {
        return tasks;
    }

    toggleSort(column: SortConfig['column']): void {
        // Disabled to preserve hierarchy
    }

    getSortIcon(column: SortConfig['column']): string {
        return '';
    }

    isSortedBy(column: SortConfig['column']): boolean {
        return false;
    }

    // ========== Expand/Collapse ==========

    isExpanded(nodeId: number): boolean {
        return this.expandedNodes().has(nodeId);
    }

    toggleExpand(task: PMProjectTaskTree): void {
        const expanded = new Set(this.expandedNodes());
        if (expanded.has(task.id)) {
            expanded.delete(task.id);
        } else {
            expanded.add(task.id);
        }
        this.expandedNodes.set(expanded);
    }

    expandAll(): void {
        const allIds = this.getAllTaskIds(this.tasks);
        this.expandedNodes.set(new Set(allIds));
    }

    collapseAll(): void {
        this.expandedNodes.set(new Set());
    }

    private getAllTaskIds(tasks: PMProjectTaskTree[]): number[] {
        const ids: number[] = [];
        for (const task of tasks) {
            ids.push(task.id);
            if (task.children && task.children.length > 0) {
                ids.push(...this.getAllTaskIds(task.children));
            }
        }
        return ids;
    }

    // ========== Task Actions ==========

    selectTask(task: PMProjectTaskTree): void {
        this.selectedTask.set(task);
        this.showDetailPanel.set(true);
        this.taskSelected.emit(task);
    }

    closeDetailPanel(): void {
        this.showDetailPanel.set(false);
        this.selectedTask.set(null);
    }

    onDetailPanelTaskUpdated(): void {
        this.taskUpdated.emit();
    }

    openAddTaskDialog(parentId: number | null = null): void {
        this.addingToParentId.set(parentId);
        this.newTaskName.set('');
        this.newTaskDescription.set('');
        this.newTaskStartDate.set(new Date().toISOString().split('T')[0]);
        this.newTaskEndDate.set(new Date().toISOString().split('T')[0]);
        this.newTaskResponsibleUserId.set(this.currentUserId || 0);
        this.newTaskStatus.set(PMTaskStatus.Backlog);
        this.showAddTaskDialog.set(true);
    }

    closeAddTaskDialog(): void {
        this.showAddTaskDialog.set(false);
        this.addingToParentId.set(null);
    }

    createTask(): void {
        if (!this.newTaskName() || !this.newTaskStartDate() || !this.newTaskEndDate()) {
            return;
        }

        const dto: CreatePMProjectTaskDto = {
            parentTaskId: this.addingToParentId(),
            name: this.newTaskName(),
            description: this.newTaskDescription() || undefined,
            startDate: this.newTaskStartDate(),
            endDate: this.newTaskEndDate(),
            responsibleUserId: this.newTaskResponsibleUserId() || 1, // Fallback to 1 if not set
            status: this.newTaskStatus(),
            progress: 0
        };

        this.projectService.createTask(this.projectId, dto).subscribe({
            next: () => {
                this.closeAddTaskDialog();
                this.loadTasks();
                this.taskUpdated.emit();
            },
            error: (err) => {
                console.error('Failed to create task', err);
                this.error.set('Failed to create task');
            }
        });
    }

    deleteTask(task: PMProjectTaskTree, event: Event): void {
        event.stopPropagation();

        if (task.hasChildren) {
            alert('Cannot delete a task with children. Delete child tasks first.');
            return;
        }

        if (confirm(`Are you sure you want to delete "${task.name}"?`)) {
            this.projectService.deleteTask(task.id).subscribe({
                next: () => {
                    this.loadTasks();
                    this.taskUpdated.emit();
                },
                error: (err) => {
                    console.error('Failed to delete task', err);
                    this.error.set('Failed to delete task');
                }
            });
        }
    }

    updateProgress(task: PMProjectTaskTree, progress: number): void {
        if (task.hasChildren) {
            alert('Cannot manually set progress on parent tasks. Progress is auto-calculated from children.');
            return;
        }

        this.projectService.updateTaskProgress(task.id, progress).subscribe({
            next: () => {
                this.taskUpdated.emit();
            },
            error: (err) => {
                console.error('Failed to update progress', err);
                this.error.set('Failed to update progress');
            }
        });
    }

    // ========== Inline Status Editing ==========

    startInlineStatusEdit(task: PMProjectTaskTree, event: Event): void {
        event.stopPropagation();
        this.editingStatusTaskId.set(task.id);
    }

    cancelInlineStatusEdit(): void {
        this.editingStatusTaskId.set(null);
    }

    updateTaskStatus(task: PMProjectTaskTree, newStatus: PMTaskStatus, event: Event): void {
        event.stopPropagation();

        if (task.status === newStatus) {
            this.cancelInlineStatusEdit();
            return;
        }

        const dto: UpdatePMProjectTaskDto = { status: newStatus };

        this.projectService.updateTask(task.id, dto).subscribe({
            next: () => {
                this.cancelInlineStatusEdit();
                this.taskUpdated.emit();
            },
            error: (err) => {
                console.error('Failed to update task status', err);
                this.error.set('Failed to update task status');
                this.cancelInlineStatusEdit();
            }
        });
    }

    isEditingStatus(taskId: number): boolean {
        return this.editingStatusTaskId() === taskId;
    }

    // ========== Inline Responsible User Editing ==========

    startInlineResponsibleEdit(task: PMProjectTaskTree, event: Event): void {
        event.stopPropagation();
        this.editingResponsibleTaskId.set(task.id);
    }

    cancelInlineResponsibleEdit(): void {
        this.editingResponsibleTaskId.set(null);
    }

    updateTaskResponsible(task: PMProjectTaskTree, newUserId: number, event: Event): void {
        event.stopPropagation();

        const userId = Number(newUserId);
        if (task.responsibleUserId === userId) {
            this.cancelInlineResponsibleEdit();
            return;
        }

        const dto: UpdatePMProjectTaskDto = { responsibleUserId: userId };

        this.projectService.updateTask(task.id, dto).subscribe({
            next: () => {
                this.cancelInlineResponsibleEdit();
                this.taskUpdated.emit();
            },
            error: (err) => {
                console.error('Failed to update responsible user', err);
                this.error.set('Failed to update responsible user');
                this.cancelInlineResponsibleEdit();
            }
        });
    }

    isEditingResponsible(taskId: number): boolean {
        return this.editingResponsibleTaskId() === taskId;
    }

    // ========== Drag and Drop ==========

    onDrop(event: CdkDragDrop<PMProjectTaskTree[]>): void {
        const tasks = this.flattenedTasks();
        const draggedTask = tasks[event.previousIndex];
        const targetTask = tasks[event.currentIndex];

        if (!draggedTask || !targetTask || event.previousIndex === event.currentIndex) return;

        // 1. Get all siblings at the target location (excluding the dragged one)
        const targetSiblings = [...this.getTaskSiblings(draggedTask.id, targetTask.parentTaskId)];

        // 2. Find where the target item is in its sibling list
        const targetIndexInSiblings = targetSiblings.findIndex(t => t.id === targetTask.id);

        // 3. Determine if we drop before or after the target sibling
        // If moving down, we drop AFTER the target. If moving up, we drop BEFORE.
        const insertAt = event.previousIndex < event.currentIndex
            ? targetIndexInSiblings + 1
            : targetIndexInSiblings;

        targetSiblings.splice(insertAt, 0, draggedTask);

        // 4. Prepare updates for ALL siblings to ensure gapless sequence
        const updates: TaskHierarchyUpdateDto[] = targetSiblings.map((t, index) => ({
            taskId: t.id,
            parentId: targetTask.parentTaskId,
            order: index
        }));

        this.projectService.reorderTasks(this.projectId, updates).subscribe({
            next: () => {
                this.taskUpdated.emit();
            },
            error: (err) => {
                console.error('Failed to reorder tasks', err);
                this.error.set('Failed to reorder tasks');
                this.loading.set(false);
            }
        });
    }

    private getTaskSiblings(excludeId: number | null, parentId: number | null): PMProjectTaskTree[] {
        let siblings: PMProjectTaskTree[] = [];

        if (parentId === null) {
            siblings = this.tasks.filter(t => t.parentTaskId === null);
        } else {
            const findInTree = (nodes: PMProjectTaskTree[]): PMProjectTaskTree[] | null => {
                for (const node of nodes) {
                    if (node.id === parentId) return node.children || [];
                    if (node.children?.length) {
                        const found = findInTree(node.children);
                        if (found) return found;
                    }
                }
                return null;
            };
            siblings = findInTree(this.tasks) || [];
        }

        return siblings.filter(s => s.id !== excludeId).sort((a, b) => a.order - b.order);
    }


    // ========== Helpers ==========

    getIndent(level: number): string {
        return `${level * 24}px`;
    }

    getProgressColor(progress: number): string {
        if (progress >= 75) return 'bg-green-500';
        if (progress >= 50) return 'bg-blue-500';
        if (progress >= 25) return 'bg-yellow-500';
        return 'bg-gray-400';
    }

    canAddChild(task: PMProjectTaskTree): boolean {
        // Max 3 levels (0, 1, 2)
        return task.level < 2;
    }

    // Virtual scroll trackBy
    trackByTaskId(index: number, task: PMProjectTaskTree): number {
        return task.id;
    }
}
