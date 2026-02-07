import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FinanceService, FinanceInvoice, FinanceInvoiceLineItem } from '../../../../core/services/finance.service';
import { CustomerService } from '../../../../core/services/sales/customer.service';
import { CompanyService } from '../../../../core/services/company.service';
import { Customer } from '../../../../core/models/sales/customer.model';
import { LineItemEditorComponent, LineItem } from '../../shared/components/line-item-editor/line-item-editor.component';
import { FormErrorComponent } from '../../shared/components/form-error/form-error.component';

@Component({
  selector: 'app-invoice-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, LineItemEditorComponent, FormErrorComponent],
  template: `
    <div class="min-h-screen bg-gray-50/50 pb-12">
      <!-- Header -->
      <header class="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between items-center h-16">
            <h1 class="text-xl font-bold text-gray-900">{{ isEdit ? 'Edit Invoice' : 'New Invoice' }}</h1>
            <div class="flex items-center gap-3">
              <button routerLink="../" class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                Cancel
              </button>
              <button (click)="save()" [disabled]="isSaving()"
                class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center gap-2">
                <svg *ngIf="isSaving()" class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {{ isSaving() ? 'Saving...' : 'Save Invoice' }}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Error Banner -->
        <div *ngIf="errorMessage()" class="mb-6 rounded-md bg-red-50 p-4 border border-red-200">
           <div class="flex">
             <div class="flex-shrink-0">
               <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                 <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
               </svg>
             </div>
             <div class="ml-3">
               <h3 class="text-sm font-medium text-red-800">Error saving invoice</h3>
               <div class="mt-2 text-sm text-red-700">
                 <p>{{ errorMessage() }}</p>
               </div>
             </div>
           </div>
        </div>

        <form [formGroup]="invoiceForm" class="space-y-8">
          
          <!-- Document Info Card -->
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div class="px-6 py-4 border-b border-gray-200 bg-gray-50/50">
              <h2 class="text-sm font-semibold text-gray-900 uppercase tracking-wide">Document Details</h2>
            </div>
            <div class="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <!-- Customer Selection -->
              <div class="col-span-1">
                <label class="block text-sm font-medium text-gray-700 mb-1">Customer <span class="text-red-500">*</span></label>
                <select formControlName="customerId" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        [class.border-red-300]="invoiceForm.get('customerId')?.invalid && invoiceForm.get('customerId')?.touched">
                  <option [ngValue]="null">Select Customer</option>
                  <option *ngFor="let c of customers()" [value]="c.id">{{ c.companyName }}</option>
                </select>
                <app-form-error [control]="invoiceForm.get('customerId')" label="Customer"></app-form-error>
              </div>

              <!-- Reference -->
              <div class="col-span-1">
                <label class="block text-sm font-medium text-gray-700 mb-1">Reference No. (PO #)</label>
                <input type="text" formControlName="referenceNo" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" placeholder="e.g. PO-2026-001">
              </div>

              <!-- Dates & VAT -->
              <div class="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Issue Date <span class="text-red-500">*</span></label>
                  <input type="date" formControlName="issueDate" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                  <app-form-error [control]="invoiceForm.get('issueDate')" label="Issue Date"></app-form-error>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Due Date <span class="text-red-500">*</span></label>
                  <input type="date" formControlName="dueDate" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                  <app-form-error [control]="invoiceForm.get('dueDate')" label="Due Date"></app-form-error>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">VAT Mode</label>
                  <select formControlName="vatMode" (change)="calculateTotals()" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                    <option [ngValue]="0">Exclusive (Price + VAT)</option>
                    <option [ngValue]="1">Inclusive (Price includes VAT)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <!-- Contact Info Card -->
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
             <div class="px-6 py-4 border-b border-gray-200 bg-gray-50/50">
               <h2 class="text-sm font-semibold text-gray-900 uppercase tracking-wide">Sales Contact</h2>
             </div>
             <div class="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
               <div>
                 <label class="block text-sm font-medium text-gray-700 mb-1">Contact Name</label>
                 <input type="text" formControlName="contactName" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
               </div>
               <div>
                 <label class="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                 <input type="text" formControlName="contactPhone" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
               </div>
               <div>
                 <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                 <input type="email" formControlName="contactEmail" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                 <app-form-error [control]="invoiceForm.get('contactEmail')" label="Email"></app-form-error>
               </div>
             </div>
          </div>

          <!-- Line Items -->
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden" [class.border-red-300]="lineItemsInvalid()">
            <div class="px-6 py-4 border-b border-gray-200 bg-gray-50/50 flex justify-between items-center">
               <h2 class="text-sm font-semibold text-gray-900 uppercase tracking-wide">Line Items <span class="text-red-500">*</span></h2>
               <span *ngIf="lineItemsInvalid()" class="text-sm text-red-600">At least one item required</span>
            </div>
            <div class="p-6">
               <app-line-item-editor [initialItems]="lineItems()" (itemsChange)="onLineItemsChange($event)"></app-line-item-editor>
            </div>
          </div>

          <!-- Footer Area -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <!-- Notes -->
            <div class="lg:col-span-8 space-y-6">
              <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <label class="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                <textarea formControlName="notes" rows="4" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm resize-none"></textarea>
              </div>
              <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <label class="block text-sm font-medium text-gray-700 mb-2">Terms & Conditions</label>
                <textarea formControlName="termsAndConditions" rows="4" class="block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm resize-none"></textarea>
              </div>
            </div>

            <!-- Totals -->
            <div class="lg:col-span-4">
               <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden sticky top-24">
                 <div class="px-6 py-4 border-b border-gray-200 bg-gray-50/50">
                   <h2 class="text-sm font-semibold text-gray-900 uppercase tracking-wide">Payment Summary</h2>
                 </div>
                 <div class="p-6 space-y-4">
                    <div class="flex justify-between text-sm">
                      <span class="text-gray-500">Subtotal</span>
                      <span class="font-medium text-gray-900">{{ totals().subtotal | number:'1.2-2' }}</span>
                    </div>
                    <div class="flex justify-between text-sm" *ngIf="totals().discount > 0">
                      <span class="text-gray-500">Discount</span>
                      <span class="font-medium text-red-600">-{{ totals().discount | number:'1.2-2' }}</span>
                    </div>
                    
                    <div class="pt-4 border-t border-gray-100 space-y-4">
                       <div class="flex justify-between text-sm">
                          <span class="text-gray-500">VAT ({{ invoiceForm.get('vatRate')?.value }}%)</span>
                          <span class="font-medium text-gray-900">{{ totals().vatAmount | number:'1.2-2' }}</span>
                       </div>
                       
                       <div class="flex justify-between items-baseline pt-2">
                          <span class="text-base font-bold text-gray-900">Grand Total</span>
                          <span class="text-2xl font-bold text-indigo-600">{{ totals().grandTotal | number:'1.2-2' }}</span>
                       </div>
                    </div>

                    <div class="pt-4 border-t border-gray-100">
                       <div class="flex justify-between text-xs text-gray-400">
                          <span>Withholding Tax ({{ invoiceForm.get('whtRate')?.value }}%)</span>
                          <span>{{ totals().whtAmount | number:'1.2-2' }}</span>
                       </div>
                    </div>
                 </div>
               </div>
            </div>
          </div>
        </form>
      </main>
    </div>
  `
})
export class InvoiceFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private financeService = inject(FinanceService);
  private customerService = inject(CustomerService);
  private companyService = inject(CompanyService);

  isEdit = false;
  isSaving = signal(false);
  errorMessage = signal<string | null>(null);
  invoiceId: number | null = null;
  lineItemsInvalid = signal(false);

  customers = signal<Customer[]>([]);
  lineItems = signal<LineItem[]>([]);
  totals = signal({
    subtotal: 0,
    discount: 0,
    vatAmount: 0,
    grandTotal: 0,
    whtAmount: 0
  });

  invoiceForm: FormGroup = this.fb.group({
    customerId: [null, Validators.required],
    issueDate: [new Date().toISOString().substring(0, 10), Validators.required],
    dueDate: [new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().substring(0, 10), Validators.required],
    referenceNo: [''],
    vatMode: [0], // Exclusive by default
    vatRate: [7], // 7% by default
    whtRate: [0],
    contactName: [''],
    contactPhone: [''],
    contactEmail: ['', Validators.email],
    notes: [''],
    termsAndConditions: ['']
  });

  ngOnInit() {
    this.loadCustomers();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.invoiceId = parseInt(id);
      this.loadInvoice(this.invoiceId);
    } else {
      // Load company defaults for new invoice
      this.companyService.getCompanyDetails().subscribe(c => {
        if (c) {
          const defaultNotes = c.defaultInvoiceNotes || `Payment to ${c.name}\nBank: [Bank Name]\nAccount: [Account No]`;
          this.invoiceForm.patchValue({ notes: defaultNotes });
        }
      });
    }
  }

  loadCustomers() {
    this.customerService.getList(1, 100).subscribe(res => {
      this.customers.set(res.items);
    });
  }

  loadInvoice(id: number) {
    this.financeService.getInvoice(id).subscribe(inv => {
      this.invoiceForm.patchValue({
        customerId: inv.customerId,
        issueDate: inv.issueDate.substring(0, 10),
        dueDate: inv.dueDate.substring(0, 10),
        referenceNo: inv.referenceNo,
        vatMode: inv.vatMode,
        vatRate: inv.vatRate,
        whtRate: inv.whtRate,
        contactName: inv.contactName,
        contactPhone: inv.contactPhone,
        contactEmail: inv.contactEmail,
        notes: inv.notes,
        termsAndConditions: inv.termsAndConditions
      });

      const items = inv.lineItems.map(item => ({
        id: item.id,
        description: item.description,
        quantity: item.quantity,
        unit: item.unit,
        unitPrice: item.unitPrice,
        discount: item.discountValue,
        amount: item.lineTotal
      }));
      this.lineItems.set(items);
      this.calculateTotals();
    });
  }

  onLineItemsChange(items: LineItem[]) {
    this.lineItems.set(items);
    this.calculateTotals();
  }

  calculateTotals() {
    const items = this.lineItems();
    const vatMode = parseInt(this.invoiceForm.get('vatMode')?.value);
    const vatRate = this.invoiceForm.get('vatRate')?.value / 100;
    const whtRate = this.invoiceForm.get('whtRate')?.value / 100;

    let subtotal = 0;
    let totalDiscount = 0;

    items.forEach(item => {
      subtotal += item.quantity * item.unitPrice;
      totalDiscount += item.discount;
    });

    const netAmount = subtotal - totalDiscount;
    let vatAmount = 0;
    let grandTotal = 0;

    if (vatMode === 1) { // Inclusive
      vatAmount = netAmount - (netAmount / (1 + vatRate));
      grandTotal = netAmount;
    } else { // Exclusive
      vatAmount = netAmount * vatRate;
      grandTotal = netAmount + vatAmount;
    }

    const whtAmount = (netAmount) * whtRate; // WHT usually on net before VAT

    this.totals.set({
      subtotal,
      discount: totalDiscount,
      vatAmount,
      grandTotal,
      whtAmount
    });
  }

  save() {
    this.invoiceForm.markAllAsTouched();

    if (this.lineItems().length === 0) {
      this.lineItemsInvalid.set(true);
      this.errorMessage.set('Please add at least one line item.');
      return;
    } else {
      this.lineItemsInvalid.set(false);
    }

    if (this.invoiceForm.invalid) {
      this.errorMessage.set('Please fix the errors in the form.');
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set(null);

    const formValue = this.invoiceForm.value;
    const t = this.totals();

    const invoice: Partial<FinanceInvoice> = {
      ...formValue,
      subtotal: t.subtotal,
      discountValue: t.discount,
      totalBeforeVat: t.subtotal - t.discount,
      vatAmount: t.vatAmount,
      grandTotal: t.grandTotal,
      whtAmount: t.whtAmount,
      lineItems: this.lineItems().map(item => ({
        id: item.id || 0,
        description: item.description,
        quantity: item.quantity,
        unit: item.unit,
        unitPrice: item.unitPrice,
        discountValue: item.discount,
        lineTotal: item.amount
      }))
    };

    // For update, we need to include the id
    if (this.isEdit && this.invoiceId) {
      invoice.id = this.invoiceId;
    }

    const action = this.isEdit && this.invoiceId
      ? this.financeService.updateInvoice(this.invoiceId, invoice)
      : this.financeService.createInvoice(invoice);

    action.subscribe({
      next: (res) => {
        this.isSaving.set(false);
        const targetId = res?.id || this.invoiceId;
        if (targetId) {
          this.router.navigate(['/finance/invoices', targetId]);
        } else {
          this.router.navigate(['/finance/invoices']);
        }
      },
      error: (err) => {
        console.error('Save failed', err);
        this.isSaving.set(false);
        this.errorMessage.set(err.error?.message || err.message || 'An unknown error occurred while saving.');
      }
    });
  }
}
