import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormGroupDirective } from '@angular/forms';

@Component({
    selector: 'app-form-error',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div *ngIf="shouldShowError()" class="mt-1 text-sm text-red-600">
      <span *ngIf="control?.errors?.['required']">{{ getLabel() }} is required</span>
      <span *ngIf="control?.errors?.['min']">Value must be greater than {{ control?.errors?.['min']?.min }}</span>
      <span *ngIf="control?.errors?.['email']">Invalid email address</span>
      <span *ngIf="control?.errors?.['pattern']">Invalid format</span>
    </div>
  `
})
export class FormErrorComponent {
    @Input() control: AbstractControl | null = null;
    @Input() label: string = 'Field';

    shouldShowError(): boolean {
        return !!(this.control && this.control.invalid && (this.control.dirty || this.control.touched));
    }

    getLabel(): string {
        return this.label;
    }
}
