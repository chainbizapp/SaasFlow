import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { VendorService } from '../../shared/services/vendor.service';
import { FormErrorComponent } from '../../shared/components/form-error/form-error.component';

@Component({
  selector: 'app-vendor-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, FormErrorComponent],
  template: `
    <div class="container mx-auto px-4 py-6">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-900">{{ isEditMode ? 'Edit Vendor' : 'New Vendor' }}</h1>
      </div>

      <!-- Error Banner -->
      <div *ngIf="errorMessage()" class="mb-6 rounded-md bg-red-50 p-4 border border-red-200">
         <div class="flex">
           <div class="flex-shrink-0">
             <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
               <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
             </svg>
           </div>
           <div class="ml-3">
             <h3 class="text-sm font-medium text-red-800">Error saving vendor</h3>
             <div class="mt-2 text-sm text-red-700">
               <p>{{ errorMessage() }}</p>
             </div>
           </div>
         </div>
      </div>

      <div class="bg-white shadow rounded-lg p-6">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <!-- Company Info -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label class="block text-sm font-medium text-gray-700">Company Name <span class="text-red-500">*</span></label>
              <input type="text" formControlName="companyName" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                [class.border-red-300]="form.get('companyName')?.invalid && form.get('companyName')?.touched">
              <app-form-error [control]="form.get('companyName')" label="Company Name"></app-form-error>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Vendor Code</label>
              <input type="text" formControlName="vendorCode" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Tax ID</label>
              <input type="text" formControlName="taxId" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Branch Number</label>
              <input type="text" formControlName="branchNumber" placeholder="00000" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
            </div>
            <div class="md:col-span-2">
              <label class="block text-sm font-medium text-gray-700">Address</label>
              <textarea formControlName="address" rows="3" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"></textarea>
            </div>
          </div>

          <!-- Contact Info -->
          <h3 class="text-lg font-medium text-gray-900 mb-4 border-b pb-2">Contact Information</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div>
              <label class="block text-sm font-medium text-gray-700">Contact Name</label>
              <input type="text" formControlName="contactName" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Phone</label>
              <input type="text" formControlName="contactPhone" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Email</label>
              <input type="email" formControlName="contactEmail" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
              <app-form-error [control]="form.get('contactEmail')" label="Email"></app-form-error>
            </div>
          </div>

          <!-- Financial Info -->
          <h3 class="text-lg font-medium text-gray-900 mb-4 border-b pb-2">Financial Information</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div>
              <label class="block text-sm font-medium text-gray-700">Payment Terms (Days) <span class="text-red-500">*</span></label>
              <input type="number" formControlName="paymentTermsDays" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
              <app-form-error [control]="form.get('paymentTermsDays')" label="Payment Terms"></app-form-error>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Default WHT Type</label>
              <select formControlName="defaultWhtType" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
                <option [value]="0">None</option>
                <option [value]="3">Service (3%)</option>
                <option [value]="5">Rent (5%)</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Status</label>
              <div class="mt-2">
                <label class="inline-flex items-center">
                  <input type="checkbox" formControlName="isActive" class="rounded border-gray-300 text-indigo-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
                  <span class="ml-2">Active</span>
                </label>
              </div>
            </div>
          </div>
          
          <!-- Bank Info (Optional) -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
             <div>
              <label class="block text-sm font-medium text-gray-700">Bank Name</label>
              <input type="text" formControlName="bankName" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Account Number</label>
              <input type="text" formControlName="bankAccountNumber" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
            </div>
             <div>
              <label class="block text-sm font-medium text-gray-700">Account Name</label>
              <input type="text" formControlName="bankAccountName" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
            </div>
          </div>

          <div class="flex justify-end space-x-3">
            <button type="button" routerLink="/app/finance/vendors" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" [disabled]="isSaving()" class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 flex items-center gap-2">
              <svg *ngIf="isSaving()" class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ isSaving() ? 'Saving...' : 'Save' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class VendorFormComponent {
  private fb = inject(FormBuilder);
  private vendorService = inject(VendorService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  form: FormGroup;
  isEditMode = false;
  vendorId?: number;
  isSaving = signal(false);
  errorMessage = signal<string | null>(null);

  constructor() {
    this.form = this.fb.group({
      companyName: ['', Validators.required],
      vendorCode: [''],
      taxId: [''],
      branchNumber: ['00000'],
      address: [''],
      contactName: [''],
      contactPhone: [''],
      contactEmail: ['', [Validators.email]],
      paymentTermsDays: [30, Validators.required],
      defaultWhtType: [0],
      isActive: [true],
      bankName: [''],
      bankAccountNumber: [''],
      bankAccountName: ['']
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.vendorId = +id;
      this.loadVendor(this.vendorId);
    }
  }

  loadVendor(id: number) {
    this.vendorService.getById(id).subscribe(vendor => {
      this.form.patchValue(vendor);
    });
  }

  onSubmit() {
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      this.errorMessage.set('Please fix the errors in the form.');
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set(null);

    const vendorData = this.form.value;

    const request = this.isEditMode && this.vendorId
      ? this.vendorService.update(this.vendorId, { ...vendorData, id: this.vendorId })
      : this.vendorService.create(vendorData);

    request.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.router.navigate(['/app/finance/vendors']);
      },
      error: (err) => {
        this.isSaving.set(false);
        this.errorMessage.set(err.error?.message || err.message || 'Unknown error occurred');
      }
    });
  }
}
