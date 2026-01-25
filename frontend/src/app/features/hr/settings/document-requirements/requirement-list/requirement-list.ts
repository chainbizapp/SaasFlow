import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DocumentRequirementService, DocumentRequirement } from '../../../../../core/services/document-requirement.service';
import { DocumentStage } from '../../../../../core/enums/document-stage.enum';
import { RequirementFormComponent } from '../requirement-form/requirement-form';

@Component({
  selector: 'app-requirement-list',
  standalone: true,
  imports: [CommonModule, RequirementFormComponent],
  templateUrl: './requirement-list.html',
  styleUrl: './requirement-list.css'
})
export class RequirementListComponent {
  private requirementService = inject(DocumentRequirementService);

  requirements = signal<DocumentRequirement[]>([]);
  showForm = signal(false);
  editingRequirement = signal<DocumentRequirement | undefined>(undefined);

  DocumentStage = DocumentStage; // For template

  constructor() {
    this.loadRequirements();
  }

  loadRequirements() {
    // Load all stages
    this.requirementService.getAll().subscribe({
      next: (data) => this.requirements.set(data),
      error: (err) => console.error('Failed to load requirements', err)
    });
  }

  openCreateForm() {
    this.editingRequirement.set(undefined);
    this.showForm.set(true);
  }

  openEditForm(req: DocumentRequirement) {
    this.editingRequirement.set(req);
    this.showForm.set(true);
  }

  async onDelete(id: number) {
    if (!confirm('Are you sure you want to delete this requirement?')) return;

    this.requirementService.delete(id).subscribe({
      next: () => {
        this.loadRequirements();
      },
      error: (err) => {
        console.error('Failed to delete', err);
        alert('Failed to delete requirement. It might be in use.');
      }
    });
  }

  closeForm() {
    this.showForm.set(false);
    this.editingRequirement.set(undefined);
  }

  onFormSaved() {
    this.closeForm();
    this.loadRequirements();
  }

  downloadTemplate(id: number, fileName: string) {
    this.requirementService.downloadTemplate(id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      },
      error: (err) => console.error('Download failed', err)
    });
  }
}
