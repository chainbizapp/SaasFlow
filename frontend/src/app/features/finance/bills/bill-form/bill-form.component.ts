import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { BillService, Bill } from '../../shared/services/bill.service';
import { VendorService, Vendor } from '../../shared/services/vendor.service';
import { FormErrorComponent } from '../../shared/components/form-error/form-error.component';

@Component({
  selector: 'app-bill-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, FormErrorComponent],
  template: `
    <div class="container mx-auto px-4 py-6">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-900">{{ isEditMode ? 'Edit Bill' : 'New Bill' }}</h1>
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
             <h3 class="text-sm font-medium text-red-800">Error saving bill</h3>
             <div class="mt-2 text-sm text-red-700">
               <p>{{ errorMessage() }}</p>
             </div>
           </div>
         </div>
      </div>

      <div class="bg-white shadow rounded-lg p-6">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <!-- Vendor Selection -->
            <div>
              <label class="block text-sm font-medium text-gray-700">Vendor <span class="text-red-500">*</span></label>
              <select formControlName="vendorId" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                [class.border-red-300]="form.get('vendorId')?.invalid && form.get('vendorId')?.touched">
                <option [ngValue]="null">Select Vendor</option>
                <option *ngFor="let v of vendors()" [value]="v.id">{{ v.companyName }}</option>
              </select>
              <app-form-error [control]="form.get('vendorId')" label="Vendor"></app-form-error>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700">Bill Date <span class="text-red-500">*</span></label>
              <input type="date" formControlName="billDate" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
              <app-form-error [control]="form.get('billDate')" label="Bill Date"></app-form-error>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700">Due Date <span class="text-red-500">*</span></label>
              <input type="date" formControlName="dueDate" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
              <app-form-error [control]="form.get('dueDate')" label="Due Date"></app-form-error>
            </div>
            
             <div>
              <label class="block text-sm font-medium text-gray-700">Vendor Invoice No.</label>
              <input type="text" formControlName="vendorInvoiceNumber" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
            </div>
          </div>
          
           <!-- Line Items -->
          <div class="mb-6">
            <h3 class="text-lg font-medium text-gray-900 mb-2">Items <span class="text-red-500">*</span></h3>
            <div *ngIf="lineItemsInvalid()" class="text-sm text-red-600 mb-2">At least one item required</div>
            
            <div class="overflow-x-auto">
               <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                    <th class="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase w-20">Qty</th>
                    <th class="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase w-32">Price</th>
                     <th class="px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase w-20">VAT</th>
                    <th class="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase w-32">Total</th>
                    <th class="px-3 py-2 w-10"></th>
                  </tr>
                </thead>
                <tbody formArrayName="lineItems">
                   <tr *ngFor="let item of lineItems.controls; let i=index" [formGroupName]="i">
                    <td class="px-3 py-2">
                      <input type="text" formControlName="description" class="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        [class.border-red-300]="item.get('description')?.invalid && item.get('description')?.touched">
                    </td>
                    <td class="px-3 py-2">
                      <input type="number" formControlName="quantity" (change)="calculateTotals()" class="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-right">
                    </td>
                    <td class="px-3 py-2">
                       <input type="number" formControlName="unitPrice" (change)="calculateTotals()" class="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-right">
                    </td>
                    <td class="px-3 py-2 text-center">
                       <input type="checkbox" formControlName="isVatable" (change)="calculateTotals()" class="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded">
                    </td>
                     <td class="px-3 py-2 text-right text-sm text-gray-900">
                      {{ (item.get('quantity')?.value * item.get('unitPrice')?.value) | number:'1.2-2' }}
                    </td>
                    <td class="px-3 py-2 text-center">
                       <button type="button" (click)="removeLineItem(i)" class="text-red-600 hover:text-red-900">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
                        </svg>
                      </button>
                    </td>
                   </tr>
                </tbody>
               </table>
            </div>
             <button type="button" (click)="addLineItem()" class="mt-2 text-sm text-indigo-600 hover:text-indigo-900 font-medium">
              + Add Line Item
            </button>
          </div>

           <!-- Totals -->
          <div class="border-t pt-4">
             <div class="flex justify-end">
               <div class="w-64">
                 <div class="flex justify-between py-2">
                  <span class="text-gray-600">Subtotal:</span>
                  <span class="font-medium">{{ form.get('subtotal')?.value | number:'1.2-2' }}</span>
                </div>
                <div class="flex justify-between py-2">
                  <span class="text-gray-600">VAT (7%):</span>
                  <span class="font-medium">{{ form.get('vatAmount')?.value | number:'1.2-2' }}</span>
                </div>
                 <div class="flex justify-between py-2 border-t border-gray-200 mt-2">
                  <span class="text-lg font-bold text-gray-900">Total:</span>
                  <span class="text-lg font-bold text-indigo-600">{{ form.get('grandTotal')?.value | number:'1.2-2' }}</span>
                </div>
               </div>
             </div>
          </div>

          <div class="flex justify-end space-x-3 mt-6">
            <button type="button" routerLink="/app/finance/bills" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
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
export class BillFormComponent {
  private fb = inject(FormBuilder);
  private billService = inject(BillService);
  private vendorService = inject(VendorService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  form: FormGroup;
  isEditMode = false;
  billId?: number;
  isSaving = signal(false);
  vendors = signal<Vendor[]>([]);
  errorMessage = signal<string | null>(null);
  lineItemsInvalid = signal(false);

  constructor() {
    this.form = this.fb.group({
      vendorId: [null, Validators.required],
      billDate: [new Date().toISOString().split('T')[0], Validators.required],
      dueDate: [new Date().toISOString().split('T')[0], Validators.required],
      vendorInvoiceNumber: [''],
      notes: [''],
      lineItems: this.fb.array([]),
      subtotal: [{ value: 0, disabled: true }],
      vatAmount: [{ value: 0, disabled: true }],
      grandTotal: [{ value: 0, disabled: true }],
      vatMode: [1] // Exclusive default
    });

    this.loadVendors();

    // Add initial line item
    this.addLineItem();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.billId = +id;
      this.loadBill(this.billId);
    }
  }

  get lineItems() {
    return this.form.get('lineItems') as FormArray;
  }

  loadVendors() {
    this.vendorService.getList().subscribe(data => this.vendors.set(data));
  }

  loadBill(id: number) {
    this.billService.getById(id).subscribe(bill => {
      // Clear default lines
      this.lineItems.clear();

      bill.lineItems.forEach(item => {
        this.lineItems.push(this.fb.group({
          description: [item.description, Validators.required],
          quantity: [item.quantity, [Validators.required, Validators.min(0.01)]],
          unitPrice: [item.unitPrice, [Validators.required, Validators.min(0)]],
          isVatable: [item.isVatable]
        }));
      });

      this.form.patchValue({
        vendorId: bill.vendorId,
        billDate: bill.billDate.split('T')[0],
        dueDate: bill.dueDate.split('T')[0],
        vendorInvoiceNumber: bill.vendorInvoiceNumber,
        notes: bill.notes,
        vatMode: bill.vatMode
      });

      this.calculateTotals();
    });
  }

  addLineItem() {
    const item = this.fb.group({
      description: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(0.01)]],
      unitPrice: [0, [Validators.required, Validators.min(0)]],
      isVatable: [true]
    });
    this.lineItems.push(item);
  }

  removeLineItem(index: number) {
    this.lineItems.removeAt(index);
    this.calculateTotals();
  }

  calculateTotals() {
    let subtotal = 0;
    let vatableAmount = 0;

    this.lineItems.controls.forEach(control => {
      const qty = control.get('quantity')?.value || 0;
      const price = control.get('unitPrice')?.value || 0;
      const isVatable = control.get('isVatable')?.value;
      const amount = qty * price;

      subtotal += amount;
      if (isVatable) {
        vatableAmount += amount;
      }
    });

    // Assume Exclusive VAT for now for simplicity in form
    const vatRate = 0.07;
    const vatAmount = vatableAmount * vatRate;
    const grandTotal = subtotal + vatAmount;

    this.form.patchValue({
      subtotal: subtotal,
      vatAmount: vatAmount,
      grandTotal: grandTotal
    }, { emitEvent: false });
  }

  onSubmit() {
    this.form.markAllAsTouched();

    if (this.lineItems.length === 0) {
      this.lineItemsInvalid.set(true);
      this.errorMessage.set('Please add at least one line item.');
      return;
    } else {
      this.lineItemsInvalid.set(false);
    }

    if (this.form.invalid) {
      this.errorMessage.set('Please fix the errors in the form.');
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set(null);

    const formData = this.form.getRawValue();

    // Prepare payload
    const payload = {
      ...formData,
      // Map line items to proper structure if needed
      lineItems: formData.lineItems.map((item: any) => ({
        ...item,
        amount: item.quantity * item.unitPrice,
        whtAmount: 0 // Default for now
      })),
      whtAmount: 0 // Default for now
    };

    const request = this.isEditMode && this.billId
      ? this.billService.update(this.billId, { ...payload, id: this.billId })
      : this.billService.create(payload);

    request.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.router.navigate(['/app/finance/bills']);
      },
      error: (err) => {
        this.isSaving.set(false);
        this.errorMessage.set(err.error?.message || err.message || 'Unknown error occurred');
      }
    });
  }
}
