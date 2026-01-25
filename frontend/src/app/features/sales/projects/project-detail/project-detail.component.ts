import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ProjectService } from '../../../../core/services/sales/project.service';
import { Project, PROJECT_STATUS_LABELS, PROJECT_STATUS_COLORS } from '../../../../core/models/sales/project.model';
import { ProjectStatus } from '../../../../core/models/sales/enums';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './project-detail.component.html'
})
export class ProjectDetailComponent implements OnInit {
  private readonly projectService = inject(ProjectService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  project = signal<Project | null>(null);
  isLoading = signal(false);

  statusLabels = PROJECT_STATUS_LABELS;
  statusColors = PROJECT_STATUS_COLORS;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadProject(parseInt(id, 10));
    }
  }

  loadProject(id: number): void {
    this.isLoading.set(true);
    this.projectService.getById(id).subscribe({
      next: (p) => {
        this.project.set(p);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load project:', err);
        this.isLoading.set(false);
      }
    });
  }

  deleteProject(): void {
    const p = this.project();
    if (!p) return;

    if (confirm('Are you sure you want to delete this project?')) {
      this.projectService.delete(p.id).subscribe({
        next: () => this.router.navigate(['/app/sales/projects']),
        error: (err) => console.error('Failed to delete project:', err)
      });
    }
  }

  getStatusClass(status: ProjectStatus): string {
    const color = this.statusColors[status] || 'gray';
    const map: Record<string, string> = {
      blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      green: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      orange: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
      red: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      indigo: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
      gray: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
    };
    return map[color] || map['gray'];
  }

  getTags(): string[] {
    const p = this.project();
    if (!p?.tags) return [];
    try {
      const parsed = JSON.parse(p.tags);
      // Handle case where parsed is not array
      return Array.isArray(parsed) ? parsed : [p.tags];
    } catch {
      return p.tags.split(',').map(t => t.trim());
    }
  }

  formatCurrency(val: number): string {
    return new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(val);
  }
}
