import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { AccountService, Account } from '../../shared/services/account.service';
import { FormErrorComponent } from '../../shared/components/form-error/form-error.component';

@Component({
    selector: 'app-account-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule, FormErrorComponent],
    template: `
    <div class="p-6 max-w-2xl mx-auto">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold text-gray-900">{{ isEditMode() ? 'Edit Account' : 'New Account' }}</h1>
        <button routerLink="/finance/accounts" class="text-gray-600 hover:text-gray-900">Cancel</button>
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
             <h3 class="text-sm font-medium text-red-800">Error saving account</h3>
             <div class="mt-2 text-sm text-red-700">
               <p>{{ errorMessage() }}</p>
             </div>
           </div>
         </div>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="bg-white shadow rounded-lg p-6 space-y-6">
        <div>
           <label class="block text-sm font-medium text-gray-700">Account Code <span class="text-red-500">*</span></label>
           <input type="text" formControlName="code" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              [class.border-red-300]="form.get('code')?.invalid && form.get('code')?.touched">
           <app-form-error [control]="form.get('code')" label="Account Code"></app-form-error>
        </div>

        <div>
           <label class="block text-sm font-medium text-gray-700">Account Name <span class="text-red-500">*</span></label>
           <input type="text" formControlName="name" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
               [class.border-red-300]="form.get('name')?.invalid && form.get('name')?.touched">
           <app-form-error [control]="form.get('name')" label="Account Name"></app-form-error>
        </div>

        <div class="grid grid-cols-2 gap-6">
           <div>
              <label class="block text-sm font-medium text-gray-700">Account Type <span class="text-red-500">*</span></label>
              <select formControlName="accountType" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                 <option [ngValue]="1">Asset</option>
                 <option [ngValue]="2">Liability</option>
                 <option [ngValue]="3">Equity</option>
                 <option [ngValue]="4">Revenue</option>
                 <option [ngValue]="5">Expense</option>
              </select>
           </div>
           
           <div>
              <label class="block text-sm font-medium text-gray-700">Parent Account (Optional)</label>
              <select formControlName="parentId" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                 <option [ngValue]="null">--- None (Root) ---</option>
                 <option *ngFor="let acc of flatAccounts()" [ngValue]="acc.id">
                    {{ acc.code }} - {{ acc.name }}
                 </option>
              </select>
           </div>
        </div>

        <div class="flex justify-end pt-4">
           <button type="submit" [disabled]="isSubmitting()" 
                   class="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
              <svg *ngIf="isSubmitting()" class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ isSubmitting() ? 'Saving...' : 'Save Account' }}
           </button>
        </div>
      </form>
    </div>
  `
})
export class AccountFormComponent {
    private fb = inject(FormBuilder);
    private accountService = inject(AccountService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);

    form = this.fb.group({
        code: ['', Validators.required],
        name: ['', Validators.required],
        accountType: [1, Validators.required],
        parentId: [null as number | null]
    });

    isEditMode = signal(false);
    isSubmitting = signal(false);
    errorMessage = signal<string | null>(null);
    accountId: number | null = null;

    // Flattened accounts for dropdown
    flatAccounts = signal<Account[]>([]);

    constructor() {
        // Load accounts for parent dropdown
        this.accountService.getChartOfAccounts().subscribe(accounts => {
            const flattened: Account[] = [];
            this.flatten(accounts, flattened);
            this.flatAccounts.set(flattened);
        });

        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.isEditMode.set(true);
            this.accountId = parseInt(id);
            this.accountService.getById(this.accountId).subscribe(acc => {
                this.form.patchValue({
                    code: acc.code,
                    name: acc.name,
                    accountType: acc.accountType,
                    parentId: acc.parentId || null
                });
                // Disable type and code if system? Maybe just warn.
                if (acc.isSystemAccount) {
                    this.form.controls.code.disable();
                    this.form.controls.accountType.disable();
                    this.form.controls.parentId.disable();
                }
            });
        }
    }

    flatten(nodes: Account[], result: Account[]) {
        for (const node of nodes) {
            result.push(node);
            if (node.children) {
                this.flatten(node.children, result);
            }
        }
    }

    onSubmit() {
        this.form.markAllAsTouched();

        if (this.form.invalid) {
            this.errorMessage.set('Please fix the errors in the form.');
            return;
        }

        this.isSubmitting.set(true);
        this.errorMessage.set(null);

        const value = this.form.getRawValue(); // getRawValue to include disabled fields

        const req$ = this.isEditMode() && this.accountId
            ? this.accountService.update(this.accountId, value as unknown as Partial<Account>)
            : this.accountService.create(value as unknown as Partial<Account>);

        req$.subscribe({
            next: () => {
                this.isSubmitting.set(false);
                this.router.navigate(['/finance/accounts']);
            },
            error: (err) => {
                console.error(err);
                this.isSubmitting.set(false);
                this.errorMessage.set(err.error?.message || err.message || 'Failed to save account');
            }
        });
    }
}
