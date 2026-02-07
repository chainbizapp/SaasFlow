import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { JournalEntryService, JournalEntry } from '../../shared/services/journal-entry.service';
import { DocumentStatusBadgeComponent } from '../../shared/components/document-status-badge/document-status-badge.component';

@Component({
    selector: 'app-entry-detail',
    standalone: true,
    imports: [CommonModule, RouterModule, DocumentStatusBadgeComponent],
    template: `
    <div class="p-6 max-w-5xl mx-auto" *ngIf="entry() as j">
       <div class="flex justify-between items-start mb-6">
          <div>
             <div class="flex items-center gap-3 mb-1">
                <h1 class="text-2xl font-bold text-gray-900">{{ j.journalNumber }}</h1>
                <app-document-status-badge [status]="j.status"></app-document-status-badge>
             </div>
             <p class="text-sm text-gray-500">
                Date: {{ j.date | date:'dd MMM yyyy' }}
             </p>
          </div>
          
          <div class="flex gap-2">
             <button routerLink="../" class="px-3 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 text-sm">Back</button>
             
             <!-- Draft Actions -->
             <ng-container *ngIf="j.status === 1"> 
                <button (click)="post()" class="px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm">Post Entry</button>
             </ng-container>

             <!-- Posted Actions -->
             <ng-container *ngIf="j.status === 3 || j.status === 5"> 
                <button (click)="voidEntry()" class="px-3 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 text-sm">Void</button>
             </ng-container>
          </div>
       </div>

       <div class="bg-white shadow rounded-lg overflow-hidden mb-6">
          <div class="p-6 border-b border-gray-100 grid grid-cols-2 gap-6">
             <div>
                <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Description</h3>
                <p class="text-gray-900">{{ j.description }}</p>
             </div>
             <div class="text-right">
                <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Reference</h3>
                <p class="text-gray-900">{{ j.reference || '-' }}</p>
             </div>
          </div>
          
          <table class="min-w-full divide-y divide-gray-200">
             <thead class="bg-gray-50">
                <tr>
                   <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Account</th>
                   <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                   <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Debit</th>
                   <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Credit</th>
                </tr>
             </thead>
             <tbody class="divide-y divide-gray-200">
                <tr *ngFor="let line of j.lines">
                   <td class="px-6 py-4 text-sm">
                      <div class="font-medium text-gray-900">{{ line.accountCode }}</div>
                      <div class="text-gray-500">{{ line.accountName }}</div>
                   </td>
                   <td class="px-6 py-4 text-sm text-gray-500">{{ line.description }}</td>
                   <td class="px-6 py-4 text-sm text-gray-900 text-right">{{ line.debit | number:'1.2-2' }}</td>
                   <td class="px-6 py-4 text-sm text-gray-900 text-right">{{ line.credit | number:'1.2-2' }}</td>
                </tr>
             </tbody>
             <tfoot class="bg-gray-50 font-bold">
                <tr>
                   <td colspan="2" class="px-6 py-4 text-right">Total</td>
                   <td class="px-6 py-4 text-right">{{ j.totalDebit | number:'1.2-2' }}</td>
                   <td class="px-6 py-4 text-right">{{ j.totalCredit | number:'1.2-2' }}</td>
                </tr>
             </tfoot>
          </table>
       </div>
       
       <div class="text-xs text-gray-400">
          Created by {{ j.createdByName }} at {{ j.createdAt | date:'short' }} (UTC)
          <span *ngIf="j.postedByName"> | Posted by {{ j.postedByName }} at {{ j.postedAt | date:'short' }} (UTC)</span>
       </div>
    </div>
  `
})
export class EntryDetailComponent {
    private route = inject(ActivatedRoute);
    private journalService = inject(JournalEntryService);
    entry = signal<JournalEntry | null>(null);

    constructor() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadEntry(parseInt(id));
        }
    }

    loadEntry(id: number) {
        this.journalService.getById(id).subscribe(data => this.entry.set(data));
    }

    post() {
        if (!confirm('Are you sure you want to post this entry? It cannot be edited afterwards.')) return;
        const id = this.entry()?.id;
        if (id) {
            this.journalService.post(id).subscribe({
                next: () => this.loadEntry(id),
                error: (err) => alert(err.error?.message || 'Failed to post entry')
            });
        }
    }

    voidEntry() {
        if (!confirm('Are you sure you want to void this entry? This will reverse the effect.')) return;
        const id = this.entry()?.id;
        if (id) {
            this.journalService.void(id).subscribe({
                next: () => this.loadEntry(id),
                error: (err) => alert(err.error?.message || 'Failed to void entry')
            });
        }
    }
}
