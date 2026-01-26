import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-tax-calculator',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="tax-calc p-4 border rounded">
       <div class="flex gap-4">
         <label><input type="radio" value="Exclusive" [(ngModel)]="vatMode" (change)="recalc()"> VAT Excl.</label>
         <label><input type="radio" value="Inclusive" [(ngModel)]="vatMode" (change)="recalc()"> VAT Incl.</label>
       </div>
       <div>Subtotal: {{ subtotal() | number:'1.2-2' }}</div>
       <div>VAT ({{ vatRate }}%): {{ vatAmount() | number:'1.2-2' }}</div>
       <div>WHT ({{ whtRate }}%): {{ whtAmount() | number:'1.2-2' }}</div>
       <div class="font-bold">Grand Total: {{ grandTotal() | number:'1.2-2' }}</div>
    </div>
  `
})
export class TaxCalculatorComponent {
    @Input() subtotal = signal(0);
    @Input() vatRate = 7;
    @Input() whtRate = 0;

    vatMode = 'Exclusive';

    vatAmount = signal(0);
    whtAmount = signal(0);
    grandTotal = signal(0);

    @Output() calculated = new EventEmitter<any>();

    recalc() {
        // logic here
    }
}
