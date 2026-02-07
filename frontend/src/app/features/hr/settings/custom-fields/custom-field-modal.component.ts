import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CustomFieldDefinition, CustomFieldType, CustomFieldTypeLabels } from '../../../../core/services/custom-field.service';

@Component({
    selector: 'app-custom-field-modal',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <!-- Backdrop -->
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" (click)="cancel.emit()"></div>

        <!-- Panel -->
        <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div class="sm:flex sm:items-start">
            <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
              <h3 class="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                {{ field ? 'Edit Custom Field' : 'New Custom Field' }}
              </h3>
              
              <div class="mt-4 space-y-4">
                
                <!-- Name -->
                <div>
                  <label class="block text-sm font-medium text-gray-700">Display Name</label>
                  <input type="text" [(ngModel)]="form.name" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                </div>

                <!-- Key (Immutable if edit) -->
                <div>
                  <label class="block text-sm font-medium text-gray-700">Field Key (Unique)</label>
                  <input type="text" [(ngModel)]="form.key" [disabled]="!!field" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm disabled:bg-gray-100 disabled:text-gray-500" placeholder="e.g. tshirt_size">
                   <p class="mt-1 text-xs text-gray-500">Lower case, underscores only. Cannot be changed later.</p>
                </div>

                <!-- Type (Immutable if edit) -->
                 <div>
                  <label class="block text-sm font-medium text-gray-700">Field Type</label>
                  <select [(ngModel)]="form.fieldType" [disabled]="!!field" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm disabled:bg-gray-100">
                    <option [ngValue]="type.value" *ngFor="let type of fieldTypes">{{ type.label }}</option>
                  </select>
                </div>

                <!-- Options (if Dropdown) -->
                 <div *ngIf="form.fieldType === 4"> <!-- Dropdown -->
                  <label class="block text-sm font-medium text-gray-700">Options (Comma separated)</label>
                  <input type="text" [(ngModel)]="optionsString" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                </div>

                <!-- IsRequired -->
                <div class="flex items-center">
                  <input type="checkbox" [(ngModel)]="form.isRequired" class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
                  <label class="ml-2 block text-sm text-gray-900">Required Field</label>
                </div>

              </div>
            </div>
          </div>
          <div class="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
            <button type="button" (click)="onSave()" [disabled]="!form.name || !form.key" class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50">
              Save
            </button>
            <button type="button" (click)="cancel.emit()" class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:w-auto sm:text-sm">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class CustomFieldModalComponent implements OnInit {
    @Input() field: CustomFieldDefinition | null = null;
    @Output() save = new EventEmitter<any>();
    @Output() cancel = new EventEmitter<void>();

    form: any = {
        name: '',
        key: '',
        fieldType: CustomFieldType.Text,
        isRequired: false
    };

    optionsString = '';

    fieldTypes = Object.keys(CustomFieldTypeLabels)
        .map(k => Number(k))
        .filter(k => !isNaN(k))
        .map(k => ({ value: k, label: CustomFieldTypeLabels[k as CustomFieldType] }));

    ngOnInit() {
        if (this.field) {
            this.form = { ...this.field };
            if (this.field.options) {
                try {
                    const opts = JSON.parse(this.field.options);
                    if (Array.isArray(opts)) this.optionsString = opts.join(', ');
                } catch {
                    this.optionsString = this.field.options;
                }
            }
        }
    }

    onSave() {
        const payload = { ...this.form };
        if (payload.fieldType === CustomFieldType.Dropdown && this.optionsString) {
            const opts = this.optionsString.split(',').map(s => s.trim()).filter(s => s);
            payload.options = JSON.stringify(opts);
        }
        this.save.emit(payload);
    }
}
