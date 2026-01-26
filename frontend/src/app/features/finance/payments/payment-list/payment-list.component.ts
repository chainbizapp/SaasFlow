import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-payment-list',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="p-6">
      <h1 class="text-2xl font-bold mb-4">Payments & Receipts</h1>
      <p>List of payments.</p>
    </div>
  `
})
export class PaymentListComponent { }
