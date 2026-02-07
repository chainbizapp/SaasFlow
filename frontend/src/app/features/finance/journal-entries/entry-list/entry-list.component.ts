import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { JournalEntryService, JournalEntry } from '../../shared/services/journal-entry.service';
import { DocumentStatusBadgeComponent } from '../../shared/components/document-status-badge/document-status-badge.component';

@Component({
    selector: 'app-entry-list',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule, DocumentStatusBadgeComponent],
    template: `
    <div class="p-6">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h1 class="text-2xl font-bold text-gray-900">Journal Entries</h1>
        <button routerLink="new" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 w-full sm:w-auto">
           New Entry
        </button>
      </div>

      <!-- Filters -->
      <div class="bg-white p-4 rounded-lg shadow mb-6 flex flex-wrap gap-4 items-end">
         <div>
            <label class="block text-xs font-medium text-gray-500 mb-1">From Date</label>
            <input type="date" [(ngModel)]="filters.from" class="block w-full rounded-md border-gray-300 shadow-sm sm:text-sm">
         </div>
         <div>
            <label class="block text-xs font-medium text-gray-500 mb-1">To Date</label>
            <input type="date" [(ngModel)]="filters.to" class="block w-full rounded-md border-gray-300 shadow-sm sm:text-sm">
         </div>
         <button (click)="loadEntries()" class="px-3 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 text-sm">Filter</button>
      </div>

      <div class="bg-white shadow rounded-lg overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200">
           <thead class="bg-gray-50">
              <tr>
                 <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Number</th>
                 <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                 <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                 <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Debit</th>
                 <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Credit</th>
                 <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Status</th>
                 <th class="relative px-6 py-3"><span class="sr-only">View</span></th>
              </tr>
           </thead>
           <tbody class="bg-white divide-y divide-gray-200">
              <tr *ngFor="let entry of entries()" class="hover:bg-gray-50">
                 <td class="px-6 py-4 text-sm font-medium text-blue-600">
                    <a [routerLink]="[entry.id]">{{ entry.journalNumber }}</a>
                 </td>
                 <td class="px-6 py-4 text-sm text-gray-900">{{ entry.date | date:'dd MMM yyyy' }}</td>
                 <td class="px-6 py-4 text-sm text-gray-500 truncate max-w-xs">{{ entry.description }}</td>
                 <td class="px-6 py-4 text-sm text-gray-900 text-right">{{ entry.totalDebit | number:'1.2-2' }}</td>
                 <td class="px-6 py-4 text-sm text-gray-900 text-right">{{ entry.totalCredit | number:'1.2-2' }}</td>
                 <td class="px-6 py-4 text-center">
                    <app-document-status-badge [status]="entry.status"></app-document-status-badge>
                 </td>
                 <td class="px-6 py-4 text-right text-sm font-medium">
                    <a [routerLink]="[entry.id]" class="text-blue-600 hover:text-blue-900">View</a>
                 </td>
              </tr>
              <tr *ngIf="entries().length === 0">
                 <td colspan="7" class="px-6 py-10 text-center text-gray-500">No journal entries found.</td>
              </tr>
           </tbody>
        </table>
      </div>
    </div>
  `
})
export class EntryListComponent {
    private journalService = inject(JournalEntryService);
    entries = signal<JournalEntry[]>([]);

    filters = {
        from: '',
        to: ''
    };

    constructor() {
        // Default range: this month? Or empty for all. Let's do empty for now or last 30 days.
        const today = new Date();
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        this.filters.from = firstDay.toISOString().split('T')[0];

        this.loadEntries();
    }

    loadEntries() {
        this.journalService.getEntries(this.filters.from, this.filters.to)
            .subscribe(data => this.entries.set(data));
    }
}
