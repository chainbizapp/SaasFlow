import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProjectService } from '../../../../core/services/sales/project.service';
import { CustomerService } from '../../../../core/services/sales/customer.service';
import { Project, CreateProjectRequest, UpdateProjectRequest } from '../../../../core/models/sales/project.model';
import { Customer } from '../../../../core/models/sales/customer.model';
import { ProjectStatus } from '../../../../core/models/sales/enums';

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule],
  templateUrl: './project-form.component.html'
})
export class ProjectFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly projectService = inject(ProjectService);
  private readonly customerService = inject(CustomerService);

  form!: FormGroup;
  isEditMode = signal(false);
  projectId = signal<number | null>(null);
  isLoading = signal(false);
  isSaving = signal(false);
  customers = signal<Customer[]>([]);
  project = signal<Project | null>(null);

  statuses = Object.values(ProjectStatus).filter(value => typeof value === 'number') as ProjectStatus[];
  // Labels are needed? I can use PROJECT_STATUS_LABELS if imported.

  ngOnInit(): void {
    this.initForm();
    this.loadCustomers();

    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.projectId.set(parseInt(id, 10));
      this.isEditMode.set(true);
      this.loadProject(parseInt(id, 10));
    }
  }

  private initForm(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      customerId: [null, Validators.required],
      startDate: [''],
      endDate: [''],
      value: [0, [Validators.min(0)]],
      status: [ProjectStatus.New],
      description: [''],
      tags: [''], // Comma separated
      showInTaskBoard: [false]
    });
  }

  private loadCustomers(): void {
    this.customerService.getList(1, 100).subscribe({
      next: (res) => this.customers.set(res.items)
    });
  }

  private loadProject(id: number): void {
    this.isLoading.set(true);
    this.projectService.getById(id).subscribe({
      next: (p) => {
        this.project.set(p);
        this.patchForm(p);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  private patchForm(p: Project): void {
    this.form.patchValue({
      name: p.name,
      customerId: p.customerId,
      startDate: p.startDate?.split('T')[0],
      endDate: p.endDate?.split('T')[0],
      value: p.value,
      status: p.status,
      description: p.description,
      tags: this.parseTags(p.tags),
      showInTaskBoard: p.showInTaskBoard
    });
  }

  private parseTags(tagsJson: string | undefined): string {
    if (!tagsJson) return '';
    try {
      const tags = JSON.parse(tagsJson);
      return Array.isArray(tags) ? tags.join(', ') : tagsJson;
    } catch {
      return tagsJson;
    }
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.isSaving.set(true);
    const val = this.form.value;

    // Format tags as JSON array
    const tagsArray = val.tags ? val.tags.split(',').map((t: string) => t.trim()).filter((t: string) => t) : [];
    const tagsJson = JSON.stringify(tagsArray);

    if (this.isEditMode()) {
      const request: UpdateProjectRequest = {
        name: val.name,
        startDate: val.startDate || undefined,
        endDate: val.endDate || undefined,
        value: val.value,
        status: val.status,
        description: val.description,
        tags: tagsJson,
        showInTaskBoard: val.showInTaskBoard
      };

      this.projectService.update(this.projectId()!, request).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.router.navigate(['/app/sales/projects']);
        },
        error: () => this.isSaving.set(false)
      });
    } else {
      const request: CreateProjectRequest = {
        name: val.name,
        customerId: val.customerId,
        startDate: val.startDate || undefined,
        endDate: val.endDate || undefined,
        value: val.value,
        description: val.description,
        tags: tagsJson,
        showInTaskBoard: val.showInTaskBoard
      };

      this.projectService.create(request).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.router.navigate(['/app/sales/projects']);
        },
        error: () => this.isSaving.set(false)
      });
    }
  }

  getStatusLabel(status: number): string {
    // Basic mapping or import from model
    const labels: Record<number, string> = {
      0: 'New', 1: 'In Progress', 2: 'Review', 3: 'Completed', 4: 'On Hold'
    };
    return labels[status] || 'Unknown';
  }
}
