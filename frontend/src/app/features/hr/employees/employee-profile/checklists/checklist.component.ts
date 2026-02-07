import { Component, Input, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChecklistService, Checklist, ChecklistItem } from '../../../../../core/services/checklist.service';

@Component({
    selector: 'app-checklist',
    standalone: true,
    imports: [CommonModule],
    template: `
    @if (checklist()) {
      <div class="bg-white rounded-xl shadow-sm border border-gray-200">
          <div class="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <div>
                 <h2 class="text-lg font-semibold text-gray-900">{{ checklist()!.title }}</h2>
                  <p class="text-xs text-gray-500 mt-1">Status: <span class="font-bold">{{ checklist()!.status }}</span></p>
              </div>
              <div class="flex items-center gap-3">
                   <div class="w-24 bg-gray-200 rounded-full h-2.5">
                      <div class="bg-blue-600 h-2.5 rounded-full" [style.width.%]="checklist()!.progress"></div>
                   </div>
                   <span class="text-sm font-medium text-gray-700">{{ checklist()!.progress }}%</span>
              </div>
          </div>
          
          <div class="divide-y divide-gray-100">
             @for (item of checklist()!.items; track item.id) {
               <div class="px-6 py-4 flex items-start gap-3 hover:bg-gray-50 transition-colors">
                  <input type="checkbox" [id]="'item-' + item.id" [checked]="item.isCompleted" (change)="toggleItem(item, $event)" 
                    class="mt-1 h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer">
                  
                  <div class="flex-1">
                      <label [for]="'item-' + item.id" class="text-sm font-medium text-gray-900 cursor-pointer block" [class.line-through]="item.isCompleted" [class.text-gray-400]="item.isCompleted">
                         {{ item.description }}
                      </label>
                      @if (item.dependencyType) {
                        <span class="inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-500 border border-gray-200">
                           {{ item.dependencyType }}
                        </span>
                      }
                      @if (item.completedAt) {
                         <p class="text-xs text-green-600 mt-1">Completed on {{ item.completedAt | date:'mediumDate' }}</p>
                      }
                  </div>
               </div>
             }
          </div>
      </div>
    } @else if (isOnboardingOrOffboarding()) {
         <div class="text-center py-8 bg-gray-50 rounded-xl border border-dashed border-gray-200">
             <i class="bi bi-list-task text-3xl text-gray-300 mb-2 block"></i>
             <p class="text-sm text-gray-500 mb-4">No active checklist found.</p>
             <button (click)="generateChecklist()" class="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
                Generate {{ employeeStatus === 'Onboarding' ? 'Onboarding' : 'Offboarding' }} Checklist
             </button>
         </div>
    }
  `
})
export class ChecklistComponent implements OnInit {
    @Input({ required: true }) employeeId!: number;
    @Input() employeeStatus: string = '';

    private checklistService = inject(ChecklistService);
    checklist = signal<Checklist | null>(null);

    ngOnInit() {
        this.loadChecklist();
    }

    loadChecklist() {
        this.checklistService.getByEmployee(this.employeeId).subscribe({
            next: (data) => this.checklist.set(data),
            error: () => this.checklist.set(null)
        });
    }

    toggleItem(item: ChecklistItem, event: any) {
        const isChecked = event.target.checked;
        this.checklistService.toggleItem(item.id, isChecked).subscribe((updatedItem: ChecklistItem) => {
            // Optimistic update of item
            const current = this.checklist();
            if (current) {
                const items = current.items.map(i => i.id === item.id ? { ...i, isCompleted: isChecked, completedAt: updatedItem.completedAt } : i);
                // Recalculate progress locally for instant feedback
                const completedCount = items.filter(i => i.isCompleted).length;
                const progress = Math.round((completedCount / items.length) * 100);

                this.checklist.set({ ...current, items, progress });

                // Optionally reload to sync status if needed, but local update feels faster
                if (progress === 100) this.loadChecklist();
            }
        });
    }

    isOnboardingOrOffboarding(): boolean {
        return this.employeeStatus === 'Onboarding' || this.employeeStatus === 'Offboarding' || this.employeeStatus === 'Inactive';
        // Inactive might imply offboarding process exists
    }

    generateChecklist() {
        if (this.employeeStatus === 'Onboarding') {
            this.checklistService.createOnboarding(this.employeeId).subscribe((data: Checklist) => this.checklist.set(data));
        } else {
            this.checklistService.createOffboarding(this.employeeId).subscribe((data: Checklist) => this.checklist.set(data));
        }
    }
}
