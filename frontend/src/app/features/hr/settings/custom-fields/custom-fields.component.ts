import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomFieldService, CustomFieldDefinition, CustomFieldTypeLabels, CustomFieldType } from '../../../../core/services/custom-field.service';
import { CustomFieldModalComponent } from './custom-field-modal.component';

@Component({
    selector: 'app-custom-fields',
    standalone: true,
    imports: [CommonModule, CustomFieldModalComponent],
    template: `
    <div class="px-4 sm:px-6 lg:px-8 py-8">
      <div class="sm:flex sm:items-center">
        <div class="sm:flex-auto">
          <h1 class="text-xl font-semibold text-gray-900">Custom Fields</h1>
          <p class="mt-2 text-sm text-gray-700">Define custom fields for Employee profiles.</p>
        </div>
        <div class="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
          <button type="button" (click)="openCreateModal()" class="inline-flex items-center justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 sm:w-auto">
            Add Field
          </button>
        </div>
      </div>
      
      <div class="mt-8 flex flex-col">
        <div class="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div class="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
            <div class="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
              <table class="min-w-full divide-y divide-gray-300">
                <thead class="bg-gray-50">
                  <tr>
                    <th scope="col" class="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Name</th>
                    <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Key</th>
                    <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Type</th>
                    <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Required</th>
                    <th scope="col" class="relative py-3.5 pl-3 pr-4 sm:pr-6">
                      <span class="sr-only">Edit</span>
                    </th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-200 bg-white">
                  @for (field of fields(); track field.id) {
                    <tr>
                      <td class="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">{{ field.name }}</td>
                      <td class="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{{ field.key }}</td>
                      <td class="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{{ getTypeLabel(field.fieldType) }}</td>
                      <td class="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        <span *ngIf="field.isRequired" class="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">Yes</span>
                        <span *ngIf="!field.isRequired" class="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800">No</span>
                      </td>
                      <td class="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                        <button (click)="openEditModal(field)" class="text-blue-600 hover:text-blue-900 mr-4">Edit</button>
                        <button (click)="deleteField(field)" class="text-red-600 hover:text-red-900">Delete</button>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                        <td colspan="5" class="text-center py-4 text-gray-500 text-sm">No custom fields defined.</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <app-custom-field-modal
        *ngIf="showModal"
        [field]="editingField"
        (save)="onSave($event)"
        (cancel)="onCancel()"
      ></app-custom-field-modal>
    </div>
  `
})
export class CustomFieldsComponent implements OnInit {
    private service = inject(CustomFieldService);

    fields = signal<CustomFieldDefinition[]>([]);
    showModal = false;
    editingField: CustomFieldDefinition | null = null;
    labels = CustomFieldTypeLabels;

    ngOnInit() {
        this.loadFields();
    }

    loadFields() {
        this.service.getAll().subscribe(data => this.fields.set(data));
    }

    getTypeLabel(type: number): string {
        return this.labels[type as CustomFieldType] || 'Unknown';
    }

    openCreateModal() {
        this.editingField = null;
        this.showModal = true;
    }

    openEditModal(field: CustomFieldDefinition) {
        this.editingField = field;
        this.showModal = true;
    }

    onCancel() {
        this.showModal = false;
    }

    onSave(payload: any) {
        if (this.editingField) {
            this.service.update(this.editingField.id, payload).subscribe(() => {
                this.showModal = false;
                this.loadFields();
            });
        } else {
            this.service.create(payload).subscribe(() => {
                this.showModal = false;
                this.loadFields();
            });
        }
    }

    deleteField(field: CustomFieldDefinition) {
        if (confirm(`Are you sure you want to delete '${field.name}'? This action cannot be undone.`)) {
            this.service.delete(field.id).subscribe(() => this.loadFields());
        }
    }
}
