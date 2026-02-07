import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { PaymentVoucherService } from '../../shared/services/payment-voucher.service';
import { BillService, Bill } from '../../shared/services/bill.service';
import { VendorService, Vendor } from '../../shared/services/vendor.service';

@Component({
    selector: 'app-payment-voucher-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule],
    template: `
    <div class="container mx-auto px-4 py-6">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-900">New Payment Voucher</h1>
      </div>

      <div class="bg-white shadow rounded-lg p-6">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
             <!-- Vendor Selection -->
            <div>
              <label class="block text-sm font-medium text-gray-700">Vendor *</label>
              <select formControlName="vendorId" (change)="onVendorChange()" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
                <option [ngValue]="null">Select Vendor</option>
                <option *ngFor="let v of vendors()" [value]="v.id">{{ v.companyName }}</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700">Payment Date *</label>
              <input type="date" formControlName="paymentDate" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
            </div>
          </div>

          <!-- Pending Bills Selection -->
          <div *ngIf="pendingBills().length > 0" class="mb-6">
             <h3 class="text-lg font-medium text-gray-900 mb-2">Select Bills to Pay</h3>
             <div class="bg-gray-50 rounded-md border border-gray-200 overflow-hidden">
                <table class="min-w-full divide-y divide-gray-200">
                  <thead class="bg-gray-100">
                    <tr>
                       <th class="px-4 py-2 w-10"></th>
                       <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Bill #</th>
                       <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                       <th class="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Balance Due</th>
                       <th class="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase w-48">Payment Amount</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-200">
                     <tr *ngFor="let bill of pendingBills()">
                        <td class="px-4 py-2 text-center">
                           <input type="checkbox" [checked]="isBillSelected(bill.id)" (change)="toggleBill(bill)" class="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded">
                        </td>
                        <td class="px-4 py-2 text-sm">{{ bill.billNumber }}</td>
                        <td class="px-4 py-2 text-sm text-gray-500">{{ bill.dueDate | date:'dd/MM/yyyy' }}</td>
                        <td class="px-4 py-2 text-sm text-right">{{ bill.balanceDue | number:'1.2-2' }}</td>
                        <td class="px-4 py-2">
                           <input *ngIf="isBillSelected(bill.id)" type="number" [value]="getAllocationAmount(bill.id)" (change)="updateAllocation(bill.id, $event)" class="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-right">
                        </td>
                     </tr>
                  </tbody>
                </table>
             </div>
          </div>
          
          <div *ngIf="form.get('vendorId')?.value && pendingBills().length === 0" class="mb-6 text-gray-500 italic">
            No pending bills found for this vendor.
          </div>

          <!-- Financials -->
          <div class="flex justify-end border-t pt-4">
               <div class="w-64">
                 <div class="flex justify-between py-2 border-b">
                   <span class="text-lg font-bold text-gray-900">Total Payment:</span>
                   <span class="text-lg font-bold text-indigo-600">{{ totalPayment | number:'1.2-2' }}</span>
                 </div>
               </div>
          </div>

          <div class="flex justify-end space-x-3 mt-6">
            <button type="button" routerLink="/app/finance/payment-vouchers" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" [disabled]="form.invalid || totalPayment <= 0 || isSaving" class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50">
              {{ isSaving ? 'Saving...' : 'Save' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class PaymentVoucherFormComponent {
    private fb = inject(FormBuilder);
    private voucherService = inject(PaymentVoucherService);
    private billService = inject(BillService);
    private vendorService = inject(VendorService);
    private router = inject(Router);

    form: FormGroup;
    vendors = signal<Vendor[]>([]);
    pendingBills = signal<Bill[]>([]);
    selectedAllocations: { [billId: number]: number } = {};

    isSaving = false;

    constructor() {
        this.form = this.fb.group({
            vendorId: [null, Validators.required],
            paymentDate: [new Date().toISOString().split('T')[0], Validators.required],
            paymentMethod: [2], // Bank Transfer default
            notes: ['']
        });

        this.loadVendors();
    }

    get totalPayment(): number {
        return Object.values(this.selectedAllocations).reduce((a, b) => a + b, 0);
    }

    loadVendors() {
        this.vendorService.getList().subscribe(data => this.vendors.set(data));
    }

    onVendorChange() {
        const vendorId = this.form.get('vendorId')?.value;
        this.selectedAllocations = {};
        if (vendorId) {
            // Fetch pending bills (Status < Paid)
            // Assuming getList takes status param, but here we want all unpaid.
            // Need backend support for "Unpaid" filter or fetch all and filter client side.
            // For MVP, fetch all and filter.
            this.billService.getList(undefined, vendorId).subscribe(bills => {
                const unpaid = bills.filter(b => b.balanceDue > 0 && b.status !== 9); // 9=Cancelled
                this.pendingBills.set(unpaid);
            });
        } else {
            this.pendingBills.set([]);
        }
    }

    isBillSelected(billId: number): boolean {
        return this.selectedAllocations[billId] !== undefined;
    }

    getAllocationAmount(billId: number): number {
        return this.selectedAllocations[billId] || 0;
    }

    toggleBill(bill: Bill) {
        if (this.isBillSelected(bill.id)) {
            delete this.selectedAllocations[bill.id];
        } else {
            this.selectedAllocations[bill.id] = bill.balanceDue;
        }
    }

    updateAllocation(billId: number, event: any) {
        const value = parseFloat(event.target.value);
        if (!isNaN(value) && value > 0) {
            this.selectedAllocations[billId] = value;
        }
    }

    onSubmit() {
        if (this.form.invalid || this.totalPayment <= 0) return;

        this.isSaving = true;
        const formData = this.form.getRawValue();

        const allocations = Object.keys(this.selectedAllocations).map(billId => ({
            billId: +billId,
            amountAllocated: this.selectedAllocations[+billId]
        }));

        const payload = {
            ...formData,
            grossAmount: this.totalPayment,
            whtAmount: 0,
            netAmount: this.totalPayment,
            allocations: allocations
        };

        this.voucherService.create(payload).subscribe({
            next: () => {
                this.router.navigate(['/app/finance/payment-vouchers']);
            },
            error: () => {
                this.isSaving = false;
            }
        });
    }
}
