import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { PMProjectService } from '../../services/pm-project.service';
import { PMProject, CreatePMProjectDto } from '../../models/pm-project.model';
import { PMProjectStatus } from '../../models/pm-enums';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
    selector: 'app-create-project-dialog',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, TranslateModule],
    templateUrl: './create-project-dialog.component.html',
    styleUrl: './create-project-dialog.component.scss'
})
export class CreateProjectDialogComponent {
    @Output() created = new EventEmitter<PMProject>();
    @Output() closed = new EventEmitter<void>();

    private readonly fb = inject(FormBuilder);
    private readonly projectService = inject(PMProjectService);
    private readonly authService = inject(AuthService);

    form: FormGroup;
    loading = signal(false);
    error = signal<string | null>(null);

    // Enum for template
    PMProjectStatus = PMProjectStatus;

    constructor() {
        const user = this.authService.getUser();
        const today = new Date();
        const nextMonth = new Date(today);
        nextMonth.setMonth(nextMonth.getMonth() + 1);

        this.form = this.fb.group({
            name: ['', [Validators.required, Validators.maxLength(200)]],
            description: ['', [Validators.maxLength(2000)]],
            ownerId: [user?.id || 0, [Validators.required]],
            startDate: [this.formatDate(today), [Validators.required]],
            endDate: [this.formatDate(nextMonth), [Validators.required]],
            status: [PMProjectStatus.Draft]
        }, { validators: this.dateRangeValidator });
    }

    private formatDate(date: Date): string {
        return date.toISOString().split('T')[0];
    }

    private dateRangeValidator(group: FormGroup) {
        const start = group.get('startDate')?.value;
        const end = group.get('endDate')?.value;
        if (start && end && new Date(end) < new Date(start)) {
            return { dateRange: true };
        }
        return null;
    }

    onSubmit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        this.loading.set(true);
        this.error.set(null);

        const dto: CreatePMProjectDto = {
            name: this.form.value.name,
            description: this.form.value.description || undefined,
            ownerId: this.form.value.ownerId,
            startDate: new Date(this.form.value.startDate).toISOString(),
            endDate: new Date(this.form.value.endDate).toISOString(),
            status: this.form.value.status
        };

        this.projectService.createProject(dto).subscribe({
            next: (project) => {
                this.loading.set(false);
                this.created.emit(project);
            },
            error: (err) => {
                console.error('Failed to create project', err);
                this.error.set(err.error?.message || 'Failed to create project');
                this.loading.set(false);
            }
        });
    }

    onClose(): void {
        this.closed.emit();
    }

    onOverlayClick(event: MouseEvent): void {
        if ((event.target as HTMLElement).classList.contains('dialog-overlay')) {
            this.onClose();
        }
    }
}
