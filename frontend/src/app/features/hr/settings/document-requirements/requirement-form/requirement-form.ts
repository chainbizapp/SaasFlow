import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DocumentRequirementService, DocumentRequirement } from '../../../../../core/services/document-requirement.service';
import { DocumentStage } from '../../../../../core/enums/document-stage.enum';

@Component({
  selector: 'app-requirement-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './requirement-form.html',
  styleUrl: './requirement-form.css'
})
export class RequirementFormComponent {
  @Input() set requirement(req: DocumentRequirement | undefined) {
    if (req) {
      this.isEdit = true;
      this.requirementId = req.id;
      this.form.patchValue({
        name: req.name,
        description: req.description,
        stage: req.stage,
        isMandatory: req.isMandatory
      });
      this.existingTemplateName = req.templateFileName;
    } else {
      this.resetForm();
    }
  }

  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private requirementService = inject(DocumentRequirementService);

  form = this.fb.group({
    name: ['', [Validators.required]],
    description: [''],
    stage: [DocumentStage.Onboarding, [Validators.required]],
    isMandatory: [false],
    removeTemplate: [false]
  });

  isEdit = false;
  requirementId: number | null = null;
  selectedFile: File | null = null;
  existingTemplateName: string | undefined = undefined;
  DocumentStage = DocumentStage;

  resetForm() {
    this.isEdit = false;
    this.requirementId = null;
    this.selectedFile = null;
    this.existingTemplateName = undefined;
    this.form.reset({
      name: '',
      description: '',
      stage: DocumentStage.Onboarding,
      isMandatory: false,
      removeTemplate: false
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  removeExistingTemplate() {
    this.form.patchValue({ removeTemplate: true });
    this.existingTemplateName = undefined;
  }

  onSubmit() {
    if (this.form.invalid) return;

    const formValue = this.form.value;

    // Manual casting or specific object construction to handle enum
    const request: any = {
      name: formValue.name!,
      description: formValue.description || undefined,
      stage: formValue.stage! as unknown as DocumentStage,
      isMandatory: formValue.isMandatory!,
      file: this.selectedFile || undefined,
      removeTemplate: formValue.removeTemplate!
    };

    const operation = this.isEdit && this.requirementId
      ? this.requirementService.update(this.requirementId, request)
      : this.requirementService.create(request);

    operation.subscribe({
      next: () => this.saved.emit(),
      error: (err) => console.error('Save failed', err)
    });
  }
}
