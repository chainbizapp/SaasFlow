import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { PMProjectService } from '../../services/pm-project.service';
import { PMProject, PMProjectQueryParams } from '../../models/pm-project.model';
import { PMProjectStatus, getProjectStatusLabel, getProjectStatusClass } from '../../models/pm-enums';
import { CreateProjectDialogComponent } from '../create-project-dialog/create-project-dialog.component';

@Component({
    selector: 'app-pm-project-list',
    standalone: true,
    imports: [CommonModule, FormsModule, TranslateModule, CreateProjectDialogComponent],
    templateUrl: './project-list.component.html',
    styleUrl: './project-list.component.scss'
})
export class ProjectListComponent implements OnInit {
    private readonly projectService = inject(PMProjectService);
    private readonly router = inject(Router);

    // State
    projects = signal<PMProject[]>([]);
    loading = signal(false);
    error = signal<string | null>(null);
    showCreateDialog = signal(false);

    // Pagination
    currentPage = signal(1);
    pageSize = signal(20);
    totalItems = signal(0);
    totalPages = computed(() => Math.ceil(this.totalItems() / this.pageSize()));

    // Filters
    searchTerm = signal('');
    statusFilter = signal<PMProjectStatus | null>(null);
    sortBy = signal('createdAt');
    sortOrder = signal<'asc' | 'desc'>('desc');

    // Enum for template
    PMProjectStatus = PMProjectStatus;
    getProjectStatusLabel = getProjectStatusLabel;
    getProjectStatusClass = getProjectStatusClass;
    Math = Math;

    ngOnInit(): void {
        this.loadProjects();
    }

    loadProjects(): void {
        this.loading.set(true);
        this.error.set(null);

        const params: PMProjectQueryParams = {
            page: this.currentPage(),
            pageSize: this.pageSize(),
            sortBy: this.sortBy(),
            sortOrder: this.sortOrder()
        };

        if (this.searchTerm()) {
            params.search = this.searchTerm();
        }
        if (this.statusFilter()) {
            params.status = this.statusFilter()!;
        }

        this.projectService.getProjects(params).subscribe({
            next: (response) => {
                this.projects.set(response.data);
                this.totalItems.set(response.pagination.totalItems);
                this.loading.set(false);
            },
            error: (err) => {
                console.error('Failed to load projects', err);
                this.error.set('Failed to load projects');
                this.loading.set(false);
            }
        });
    }

    onSearch(): void {
        this.currentPage.set(1);
        this.loadProjects();
    }

    onStatusFilterChange(status: string): void {
        this.statusFilter.set(status ? status as PMProjectStatus : null);
        this.currentPage.set(1);
        this.loadProjects();
    }

    onSort(column: string): void {
        if (this.sortBy() === column) {
            this.sortOrder.set(this.sortOrder() === 'asc' ? 'desc' : 'asc');
        } else {
            this.sortBy.set(column);
            this.sortOrder.set('asc');
        }
        this.loadProjects();
    }

    onPageChange(page: number): void {
        this.currentPage.set(page);
        this.loadProjects();
    }

    openProject(project: PMProject): void {
        this.router.navigate(['/app/pm/projects', project.id]);
    }

    openCreateDialog(): void {
        this.showCreateDialog.set(true);
    }

    onProjectCreated(project: PMProject): void {
        this.showCreateDialog.set(false);
        this.loadProjects();
        // Optionally navigate to the new project
        // this.router.navigate(['/pm/projects', project.id]);
    }

    onDialogClosed(): void {
        this.showCreateDialog.set(false);
    }

    deleteProject(project: PMProject, event: Event): void {
        event.stopPropagation();
        if (confirm(`Are you sure you want to delete project "${project.name}"?`)) {
            this.projectService.deleteProject(project.id).subscribe({
                next: () => {
                    this.loadProjects();
                },
                error: (err) => {
                    console.error('Failed to delete project', err);
                    this.error.set('Failed to delete project');
                }
            });
        }
    }

    getProgressColor(progress: number): string {
        if (progress >= 75) return 'bg-green-500';
        if (progress >= 50) return 'bg-blue-500';
        if (progress >= 25) return 'bg-yellow-500';
        return 'bg-gray-400';
    }
}
