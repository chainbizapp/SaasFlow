import { Component, Input, Output, EventEmitter, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface LineItem {
  id?: number;
  description: string;
  quantity: number;
  unit?: string;
  unitPrice: number;
  discount: number;
  amount: number;
}

@Component({
  selector: 'app-line-item-editor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white border rounded-lg overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12">#</th>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
            <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-24">Qty</th>
            <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-32">Price</th>
            <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-32">Discount</th>
            <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-32">Total</th>
            <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-16"></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200 bg-white">
          <tr *ngFor="let item of items(); let i = index">
             <td class="px-4 py-2 text-center text-gray-500 text-sm">{{ i + 1 }}</td>
             <td class="px-4 py-2">
               <textarea [(ngModel)]="item.description" rows="2" class="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm resize-y" placeholder="Item description"></textarea>
             </td>
             <td class="px-4 py-2">
               <input type="number" [(ngModel)]="item.quantity" (change)="calculate(i)" class="w-full text-right border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm" min="0">
             </td>
             <td class="px-4 py-2">
               <input type="number" [(ngModel)]="item.unitPrice" (change)="calculate(i)" class="w-full text-right border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm" min="0">
             </td>
             <td class="px-4 py-2">
               <input type="number" [(ngModel)]="item.discount" (change)="calculate(i)" class="w-full text-right border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm" min="0">
             </td>
             <td class="px-4 py-2 text-right text-sm font-medium text-gray-900">
               {{ item.amount | number:'1.2-2' }}
             </td>
             <td class="px-4 py-2 text-center">
               <button (click)="remove(i)" class="text-red-600 hover:text-red-900 transition-colors">
                 <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                   <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
                 </svg>
               </button>
             </td>
          </tr>
          <tr *ngIf="items().length === 0">
            <td colspan="7" class="px-6 py-8 text-center text-gray-500 text-sm">
              No items yet. Click "Add Item" to start.
            </td>
          </tr>
        </tbody>
      </table>
      <div class="px-4 py-3 bg-gray-50 border-t border-gray-200">
        <button (click)="add()" class="text-sm font-medium text-blue-600 hover:text-blue-500 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clip-rule="evenodd" />
          </svg>
          Add Item
        </button>
      </div>
    </div>
  `
})
export class LineItemEditorComponent {
  items = signal<LineItem[]>([]);
  @Input() set initialItems(value: LineItem[]) {
    this.items.set(value.length ? value : []);
  }
  @Output() itemsChange = new EventEmitter<LineItem[]>();

  add() {
    this.items.update(list => [...list, { description: '', quantity: 1, unitPrice: 0, discount: 0, amount: 0 }]);
    this.emitChange();
  }

  remove(index: number) {
    this.items.update(list => list.filter((_, i) => i !== index));
    this.emitChange();
  }

  calculate(index: number) {
    const list = [...this.items()];
    const item = list[index];
    item.amount = (item.quantity * item.unitPrice) - item.discount;
    this.items.set(list);
    this.emitChange();
  }

  private emitChange() {
    this.itemsChange.emit(this.items());
  }
}
