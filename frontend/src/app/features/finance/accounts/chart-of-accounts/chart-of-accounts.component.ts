import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AccountService, Account } from '../../shared/services/account.service';

@Component({
  selector: 'app-chart-of-accounts',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="p-6">
       <div class="flex justify-between items-center mb-6">
          <h1 class="text-2xl font-bold text-gray-900">Chart of Accounts</h1>
          <button routerLink="new" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
             New Account
          </button>
       </div>

       <div class="bg-white shadow rounded-lg overflow-hidden">
          <table class="min-w-full divide-y divide-gray-200">
             <thead class="bg-gray-50">
                <tr>
                   <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
                   <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                   <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                   <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
             </thead>
             <tbody class="bg-white divide-y divide-gray-200">
                <ng-container *ngTemplateOutlet="accountRow; context: { $implicit: accounts(), level: 0 }"></ng-container>
             </tbody>
          </table>
       </div>
    </div>

    <!-- Recursive Template for Tree View -->
    <ng-template #accountRow let-items let-level="level">
        <ng-container *ngFor="let acc of items">
            <tr class="hover:bg-gray-50">
                <td class="px-6 py-4 text-sm font-medium text-gray-900" [style.padding-left.rem]="1.5 + (level * 2)">
                    {{ acc.code }}
                </td>
                <td class="px-6 py-4 text-sm text-gray-900">
                    {{ acc.name }}
                </td>
                <td class="px-6 py-4 text-sm text-gray-500">
                    {{ getTypeName(acc.accountType) }}
                </td>
                <td class="px-6 py-4 text-sm text-right font-medium">
                    <button [routerLink]="[acc.id, 'edit']" class="text-blue-600 hover:text-blue-900 mr-3">Edit</button>
                    <button *ngIf="!acc.isSystemAccount && (!acc.children || acc.children.length === 0)" 
                            (click)="delete(acc)" class="text-red-600 hover:text-red-900">Delete</button>
                </td>
            </tr>
            <ng-container *ngIf="acc.children && acc.children.length > 0">
                 <ng-container *ngTemplateOutlet="accountRow; context: { $implicit: acc.children, level: level + 1 }"></ng-container>
            </ng-container>
        </ng-container>
    </ng-template>
  `
})
export class ChartOfAccountsComponent {
  private accountService = inject(AccountService);
  accounts = signal<Account[]>([]);

  constructor() {
    this.loadAccounts();
  }

  loadAccounts() {
    this.accountService.getChartOfAccounts().subscribe(data => this.accounts.set(data));
  }

  delete(account: Account) {
    if (confirm(`Are you sure you want to delete ${account.code} - ${account.name}?`)) {
      this.accountService.delete(account.id).subscribe(() => this.loadAccounts());
    }
  }

  getTypeName(type: number): string {
    switch (type) {
      case 1: return 'Asset';
      case 2: return 'Liability';
      case 3: return 'Equity';
      case 4: return 'Revenue';
      case 5: return 'Expense';
      default: return 'Unknown';
    }
  }
}
