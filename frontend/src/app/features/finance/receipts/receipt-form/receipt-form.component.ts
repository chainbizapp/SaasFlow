import { Component, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators, FormGroup, FormArray } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { FinanceService, FinanceInvoice } from '../../../../core/services/finance.service';
import { CustomerService } from '../../../../core/services/sales/customer.service';
import { Customer } from '../../../../core/models/sales/customer.model';

@Component({
  selector: 'app-receipt-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="p-6 max-w-5xl mx-auto">
      <div class="flex justify-between items-center mb-6">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">New Receipt</h1>
          <p class="text-sm text-gray-500">Receive payment from customer</p>
        </div>
        <div class="flex gap-3">
           <button routerLink="../" class="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">Cancel</button>
           <button (click)="save()" [disabled]="form.invalid || isSaving() || totalAllocated() === 0" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center">
             <span *ngIf="isSaving()" class="mr-2">...</span>
             Save Receipt
           </button>
        </div>
      </div>

      <form [formGroup]="form" class="space-y-6">
        <!-- Header Info -->
        <div class="bg-white rounded-lg shadow p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
           <div>
             <label class="block text-sm font-medium text-gray-700 mb-1">Customer</label>
             <select formControlName="customerId" (change)="onCustomerChange()" class="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
                <option [ngValue]="null">Select Customer</option>
                <option *ngFor="let c of customers()" [value]="c.id">{{ c.companyName }}</option>
             </select>
           </div>
           
           <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Receipt Date</label>
                <input type="date" formControlName="receiptDate" class="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                <select formControlName="paymentMethod" class="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
                   <option [ngValue]="1">Cash</option>
                   <option [ngValue]="2">Bank Transfer</option>
                   <option [ngValue]="3">Cheque</option>
                   <option [ngValue]="4">Credit Card</option>
                </select>
              </div>
           </div>

           <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Reference No.</label>
              <input type="text" formControlName="referenceNo" class="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" placeholder="Cheque No., Transfer Ref.">
           </div>
           
           <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <input type="text" formControlName="notes" class="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
           </div>
        </div>

        <!-- Unpaid Invoices / Allocation -->
        <div class="bg-white rounded-lg shadow overflow-hidden" *ngIf="unpaidInvoices().length > 0">
           <div class="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
              <h3 class="text-lg font-medium text-gray-900">Outstanding Invoices</h3>
              <div class="text-sm text-gray-500">Select invoices to pay</div>
           </div>
           
           <table class="min-w-full divide-y divide-gray-200">
             <thead class="bg-gray-50">
               <tr>
                 <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase w-10"></th>
                 <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice #</th>
                 <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
                 <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
                 <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Remaining</th>
                 <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase w-32">WHT Deducted</th>
                 <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase w-32">Payment Amount</th>
               </tr>
             </thead>
             <tbody class="divide-y divide-gray-200">
               <tr *ngFor="let inv of unpaidInvoices(); let i = index" [class.bg-blue-50]="isSelected(i)">
                 <td class="px-6 py-4 text-center">
                   <input type="checkbox" [checked]="isSelected(i)" (change)="toggleSelection(i)" class="rounded border-gray-300 text-blue-600 focus:ring-blue-500">
                 </td>
                 <td class="px-6 py-4 text-sm font-medium text-gray-900">{{ inv.invoiceNumber }}</td>
                 <td class="px-6 py-4 text-sm text-gray-500">{{ inv.dueDate | date:'dd MMM' }}</td>
                 <td class="px-6 py-4 text-sm text-right text-gray-500">{{ inv.grandTotal | number:'1.2-2' }}</td>
                 <td class="px-6 py-4 text-sm text-right font-medium text-gray-900">{{ inv.remainingAmount | number:'1.2-2' }}</td>
                 <td class="px-6 py-4">
                    <input type="number" 
                           [(ngModel)]="allocationMap[inv.id].wht" 
                           [ngModelOptions]="{standalone: true}"
                           (change)="recalcTotals()"
                           [disabled]="!isSelected(i)"
                           class="w-full text-right text-sm border-gray-300 rounded shadow-sm focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-400">
                 </td>
                 <td class="px-6 py-4">
                    <input type="number" 
                           [(ngModel)]="allocationMap[inv.id].amount" 
                           [ngModelOptions]="{standalone: true}"
                           (change)="recalcTotals()"
                           [disabled]="!isSelected(i)"
                           class="w-full text-right text-sm border-gray-300 rounded shadow-sm focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-400">
                 </td>
               </tr>
             </tbody>
             <tfoot class="bg-gray-50">
               <tr>
                 <td colspan="5" class="px-6 py-4 text-right font-bold text-gray-900">Total Receipt Amount:</td>
                 <td colspan="2" class="px-6 py-4 text-right font-bold text-blue-600 text-lg">
                    {{ totalAllocated() | number:'1.2-2' }}
                 </td>
               </tr>
             </tfoot>
           </table>
        </div>
        
        <div *ngIf="unpaidInvoices().length === 0 && form.get('customerId')?.value" class="p-8 text-center text-gray-500 bg-white rounded-lg border border-dashed border-gray-300">
           No outstanding invoices found for this customer.
        </div>
      </form>
    </div>
  `
})
export class ReceiptFormComponent {
  private fb = inject(FormBuilder);
  private financeService = inject(FinanceService);
  private customerService = inject(CustomerService);
  private router = inject(Router);

  form: FormGroup;
  isSaving = signal(false);
  customers = signal<Customer[]>([]);
  unpaidInvoices = signal<FinanceInvoice[]>([]);

  // UI State for allocation
  allocationMap: { [key: number]: { selected: boolean, amount: number, wht: number } } = {};
  totalAllocated = signal(0);

  constructor() {
    this.form = this.fb.group({
      customerId: [null, Validators.required],
      receiptDate: [new Date().toISOString().split('T')[0], Validators.required],
      paymentMethod: [2, Validators.required], // Default Transfer
      referenceNo: [''],
      notes: ['']
    });

    this.loadCustomers();
  }

  loadCustomers() {
    this.customerService.getList(1, 100).subscribe(res => this.customers.set(res.items));
  }

  onCustomerChange() {
    const customerId = this.form.get('customerId')?.value;
    this.unpaidInvoices.set([]);
    this.allocationMap = {};
    this.totalAllocated.set(0);

    if (customerId) {
      // Fetch Status 5 (Issued) and 6 (PartiallyPaid)
      // Simplified: Fetch Issued first. Ideally Fetch both.
      // Backend filtering by status takes one param for now.
      // I'll fetch Issued first. Partial logic can be added later or we iterate.

      // Wait, my service takes DocumentStatus?. If I pass null I get all?
      // Yes, let's fetch ALL for customer and filter client side for MVP.
      // PROD optimization: Add status array support.

      this.financeService.getInvoices(undefined, customerId).subscribe(invoices => {
        const outstanding = invoices.filter(i =>
          i.status === 3 || i.status === 5 || i.status === 6 // Approved, Issued or PartiallyPaid
        );

        // Initialize allocation map
        outstanding.forEach(inv => {
          // Suggest paying full remaining amount
          // If WHT is applicable, we might want to auto-suggest WHT deduction if we knew the rate.
          // The invoice has WhtAmount (Total WHT for invoice).
          // Remaining = GrandTotal - Paid - WhtAmount(if collected).
          // Actually logic in ReceiptService: Invoice.RemainingAmount = GrandTotal - WhtAmount - PaidAmount.
          // So inv.remainingAmount is the cash amount to be paid.

          this.allocationMap[inv.id] = {
            selected: false,
            amount: inv.remainingAmount,
            wht: 0
          };
        });

        this.unpaidInvoices.set(outstanding);
      });
    }
  }

  isSelected(index: number): boolean {
    const inv = this.unpaidInvoices()[index];
    return this.allocationMap[inv.id]?.selected ?? false;
  }

  toggleSelection(index: number) {
    const inv = this.unpaidInvoices()[index];
    const current = this.allocationMap[inv.id];
    current.selected = !current.selected;
    this.recalcTotals();
  }

  recalcTotals() {
    let sum = 0;
    for (const key in this.allocationMap) {
      const item = this.allocationMap[key];
      if (item.selected) {
        sum += item.amount;
      }
    }
    this.totalAllocated.set(sum);
  }

  save() {
    if (this.form.invalid) return;
    this.isSaving.set(true);

    const formVal = this.form.value;

    const allocations = Object.keys(this.allocationMap)
      .map(key => ({ id: parseInt(key), ...this.allocationMap[parseInt(key)] }))
      .filter(a => a.selected)
      .map(a => ({
        invoiceId: a.id,
        allocatedAmount: a.amount,
        whtDeductedAmount: a.wht
      }));

    const req = {
      receiptDate: new Date(formVal.receiptDate).toISOString(),
      paymentMethod: parseInt(formVal.paymentMethod),
      referenceNo: formVal.referenceNo,
      notes: formVal.notes,
      allocations: allocations
    };

    this.financeService.createReceipt(req).subscribe({
      next: () => {
        this.router.navigate(['/app/finance/receipts']);
      },
      error: () => this.isSaving.set(false)
    });
  }
}
