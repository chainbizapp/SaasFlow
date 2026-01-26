import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormArray, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { JournalEntryService, JournalEntry } from '../../shared/services/journal-entry.service';
import { AccountService, Account } from '../../shared/services/account.service';

@Component({
    selector: 'app-entry-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    template: `
    <div class="p-6 max-w-5xl mx-auto">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold text-gray-900">New Journal Entry</h1>
        <button (click)="cancel()" class="text-gray-600 hover:text-gray-900">Cancel</button>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-6">
         <!-- Header -->
         <div class="bg-white shadow rounded-lg p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
               <label class="block text-sm font-medium text-gray-700">Date</label>
               <input type="date" formControlName="date" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
            </div>
            <div>
               <label class="block text-sm font-medium text-gray-700">Reference</label>
               <input type="text" formControlName="reference" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
            </div>
            <div class="md:col-span-3">
               <label class="block text-sm font-medium text-gray-700">Description</label>
               <textarea formControlName="description" rows="2" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"></textarea>
            </div>
         </div>

         <!-- Lines -->
         <div class="bg-white shadow rounded-lg overflow-hidden">
            <table class="min-w-full divide-y divide-gray-200">
               <thead class="bg-gray-50">
                  <tr>
                     <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase w-1/3">Account</th>
                     <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                     <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase w-32">Debit</th>
                     <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase w-32">Credit</th>
                     <th class="px-4 py-3 w-10"></th>
                  </tr>
               </thead>
               <tbody class="divide-y divide-gray-200" formArrayName="lines">
                  <tr *ngFor="let line of lines.controls; let i=index" [formGroupName]="i">
                     <td class="px-4 py-2">
                        <select formControlName="accountId" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                           <option [ngValue]="null">Select Account</option>
                           <option *ngFor="let acc of flatAccounts()" [ngValue]="acc.id">
                              {{ acc.code }} - {{ acc.name }}
                           </option>
                        </select>
                     </td>
                     <td class="px-4 py-2">
                        <input type="text" formControlName="description" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                     </td>
                     <td class="px-4 py-2">
                        <input type="number" formControlName="debit" (change)="onDebitChange(i)" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm text-right" min="0">
                     </td>
                     <td class="px-4 py-2">
                        <input type="number" formControlName="credit" (change)="onCreditChange(i)" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm text-right" min="0">
                     </td>
                     <td class="px-4 py-2 text-center">
                        <button type="button" (click)="removeLine(i)" *ngIf="lines.length > 2" class="text-red-600 hover:text-red-900">
                           &times;
                        </button>
                     </td>
                  </tr>
               </tbody>
               <tfoot class="bg-gray-50 font-medium">
                  <tr>
                     <td colspan="2" class="px-4 py-2">
                        <button type="button" (click)="addLine()" class="text-blue-600 hover:text-blue-900 text-sm font-medium">+ Add Line</button>
                     </td>
                     <td class="px-4 py-2 text-right">{{ totalDebit() | number:'1.2-2' }}</td>
                     <td class="px-4 py-2 text-right">{{ totalCredit() | number:'1.2-2' }}</td>
                     <td></td>
                  </tr>
                  <tr *ngIf="outOfBalance()">
                     <td colspan="5" class="px-4 py-2 text-red-600 text-sm text-center bg-red-50">
                        Entry is out of balance by {{ difference() | number:'1.2-2' }}
                     </td>
                  </tr>
               </tfoot>
            </table>
         </div>

         <div class="flex justify-end pt-4">
             <button type="submit" [disabled]="form.invalid || outOfBalance() || isSubmitting()" 
                     class="bg-blue-600 text-white px-6 py-2 rounded shadow hover:bg-blue-700 disabled:opacity-50">
                Save & Draft
             </button>
         </div>
      </form>
    </div>
  `
})
export class EntryFormComponent {
    private fb = inject(FormBuilder);
    private journalService = inject(JournalEntryService);
    private accountService = inject(AccountService);
    private router = inject(Router);

    form = this.fb.group({
        date: [new Date().toISOString().split('T')[0], Validators.required],
        reference: [''],
        description: ['', Validators.required],
        lines: this.fb.array([])
    });

    get lines() { return this.form.get('lines') as FormArray; }

    flatAccounts = signal<Account[]>([]);
    isSubmitting = signal(false);

    // Computeds for totals
    // Note: we need to manually update signals or subscribe to valueChanges
    // Since signals from form changes is tricky without custom hook, let's use valueChanges
    totalDebit = signal(0);
    totalCredit = signal(0);

    difference = computed(() => Math.abs(this.totalDebit() - this.totalCredit()));
    outOfBalance = computed(() => this.difference() > 0.01);

    constructor() {
        // Load accounts
        this.accountService.getChartOfAccounts().subscribe(accounts => {
            const flattened: Account[] = [];
            this.flatten(accounts, flattened);
            this.flatAccounts.set(flattened);
        });

        // Add 2 initial lines
        this.addLine();
        this.addLine();

        this.form.valueChanges.subscribe(() => this.calculateTotals());
    }

    flatten(nodes: Account[], result: Account[]) {
        for (const node of nodes) {
            if (!node.children || node.children.length === 0) {
                // Only leaf nodes should be selectable ideally? 
                // Or usually strict GL allow only posting to detail accounts (isSystemAccount might guard, or we add IsPosting property). 
                // Assuming for now any account can be selected or leaf only. Let's add all.
                result.push(node);
            } else {
                // If we want parents too, push node here. But usually parents are summaries.
                // Let's assume we push leaf only for simplicity or valid posting accounts.
                // But let's check strictness later.
                this.flatten(node.children, result);
            }
        }
    }

    createLine(): FormGroup {
        return this.fb.group({
            accountId: [null, Validators.required],
            description: [''],
            debit: [0, [Validators.min(0)]],
            credit: [0, [Validators.min(0)]]
        });
    }

    addLine() {
        const line = this.createLine();
        // Determine default desc from header if user typed it?
        const headerDesc = this.form.get('description')?.value;
        if (headerDesc) line.patchValue({ description: headerDesc });

        this.lines.push(line);
    }

    removeLine(index: number) {
        this.lines.removeAt(index);
    }

    onDebitChange(index: number) {
        const line = this.lines.at(index);
        const debit = line.get('debit')?.value;
        if (debit > 0) {
            line.patchValue({ credit: 0 }, { emitEvent: false });
        }
        this.calculateTotals();
    }

    onCreditChange(index: number) {
        const line = this.lines.at(index);
        const credit = line.get('credit')?.value;
        if (credit > 0) {
            line.patchValue({ debit: 0 }, { emitEvent: false });
        }
        this.calculateTotals();
    }

    calculateTotals() {
        let d = 0;
        let c = 0;
        for (const ctrl of this.lines.controls) {
            const val = ctrl.value;
            d += val.debit || 0;
            c += val.credit || 0;
        }
        this.totalDebit.set(d);
        this.totalCredit.set(c);
    }

    onSubmit() {
        if (this.form.invalid || this.outOfBalance()) return;
        this.isSubmitting.set(true);

        const value = this.form.getRawValue();
        this.journalService.create(value as unknown as Partial<JournalEntry>).subscribe({
            next: () => this.router.navigate(['/finance/journal-entries']),
            error: (err) => {
                console.error(err);
                this.isSubmitting.set(false);
                alert(err.error?.message || 'Failed to save entry');
            }
        });
    }

    cancel() {
        this.router.navigate(['/finance/journal-entries']);
    }
}
