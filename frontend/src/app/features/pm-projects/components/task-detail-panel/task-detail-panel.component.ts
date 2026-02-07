import { Component, Input, Output, EventEmitter, inject, signal, computed, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { PMProjectTaskTree, UpdatePMProjectTaskDto } from '../../models/pm-project-task.model';
import { PMTaskStatus, getTaskStatusLabel, getTaskStatusClass } from '../../models/pm-enums';
import { PMProjectService } from '../../services/pm-project.service';

@Component({
    selector: 'app-task-detail-panel',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, TranslateModule],
    templateUrl: './task-detail-panel.component.html',
    styleUrl: './task-detail-panel.component.scss'
})
export class TaskDetailPanelComponent implements OnChanges {
    private readonly fb = inject(FormBuilder);
    private readonly projectService = inject(PMProjectService);

    @Input() task: PMProjectTaskTree | null = null;
    @Input() users: { id: number; name: string }[] = [];
    @Input() isOpen = false;
    @Output() close = new EventEmitter<void>();
    @Output() taskUpdated = new EventEmitter<void>();

    // State
    loading = signal(false);
    error = signal<string | null>(null);
    isDirty = signal(false);

    // Helper for template
    PMTaskStatus = PMTaskStatus;
    getTaskStatusLabel = getTaskStatusLabel;
    getTaskStatusClass = getTaskStatusClass;

    statusOptions = [
        { value: PMTaskStatus.Backlog, label: 'Backlog' },
        { value: PMTaskStatus.InProgress, label: 'In Progress' },
        { value: PMTaskStatus.Blocked, label: 'Blocked' },
        { value: PMTaskStatus.Review, label: 'Review' },
        { value: PMTaskStatus.Done, label: 'Done' }
    ];

    // Reactive form
    taskForm: FormGroup = this.fb.group({
        name: ['', [Validators.required, Validators.minLength(1), Validators.maxLength(200)]],
        description: ['', [Validators.maxLength(2000)]],
        startDate: ['', [Validators.required]],
        endDate: ['', [Validators.required]],
        responsibleUserId: [0],
        status: [PMTaskStatus.Backlog],
        progress: [0, [Validators.min(0), Validators.max(100)]]
    });

    // Computed: is the task a parent task (has children)?
    isParentTask = computed(() => this.task?.hasChildren ?? false);

    // Computed: is the form valid and dirty?
    canSave = computed(() =>
        this.taskForm.valid &&
        this.isDirty() &&
        !this.loading()
    );

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['task'] && this.task) {
            this.resetForm();
        }
        if (changes['isOpen'] && !this.isOpen) {
            this.resetForm();
        }
    }

    private resetForm(): void {
        if (this.task) {
            this.taskForm.patchValue({
                name: this.task.name,
                description: this.task.description || '',
                startDate: this.formatDateForInput(this.task.startDate),
                endDate: this.formatDateForInput(this.task.endDate),
                responsibleUserId: this.task.responsibleUserId,
                status: this.task.status,
                progress: this.task.progress
            });
            this.isDirty.set(false);
            this.error.set(null);
        }
    }

    private formatDateForInput(isoDate: string): string {
        if (!isoDate) return '';
        // Handle both ISO date strings and existing yyyy-MM-dd format
        const date = new Date(isoDate);
        return date.toISOString().split('T')[0];
    }

    closePanel(): void {
        if (this.isDirty()) {
            if (confirm('You have unsaved changes. Are you sure you want to close?')) {
                this.close.emit();
            }
        } else {
            this.close.emit();
        }
    }

    onFormChange(): void {
        this.isDirty.set(true);
    }

    saveChanges(): void {
        if (!this.task || !this.taskForm.valid) return;

        this.loading.set(true);
        this.error.set(null);

        const formValue = this.taskForm.value;

        const dto: UpdatePMProjectTaskDto = {
            name: formValue.name,
            description: formValue.description || undefined,
            startDate: formValue.startDate,
            endDate: formValue.endDate,
            responsibleUserId: formValue.responsibleUserId,
            status: formValue.status
        };

        // Only include progress if it's a leaf task
        if (!this.isParentTask()) {
            dto.progress = formValue.progress;
        }

        this.projectService.updateTask(this.task.id, dto).subscribe({
            next: () => {
                this.loading.set(false);
                this.isDirty.set(false);
                this.taskUpdated.emit();
            },
            error: (err) => {
                console.error('Failed to update task', err);
                this.loading.set(false);
                this.error.set(err.error?.message || 'Failed to update task. Please try again.');
            }
        });
    }

    discardChanges(): void {
        this.resetForm();
    }

    // Progress slider helper
    updateProgress(event: Event): void {
        const target = event.target as HTMLInputElement;
        const value = parseInt(target.value, 10);
        this.taskForm.patchValue({ progress: value });
        this.onFormChange();
    }

    // Date validation
    isEndDateValid(): boolean {
        const startDate = this.taskForm.get('startDate')?.value;
        const endDate = this.taskForm.get('endDate')?.value;
        if (!startDate || !endDate) return true;
        return new Date(endDate) >= new Date(startDate);
    }

    getProgressColor(progress: number): string {
        if (progress >= 75) return 'bg-green-500';
        if (progress >= 50) return 'bg-blue-500';
        if (progress >= 25) return 'bg-yellow-500';
        return 'bg-gray-400';
    }
}
