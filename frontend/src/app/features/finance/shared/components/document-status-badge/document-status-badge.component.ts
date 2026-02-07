import { Component, Input, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-document-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="px-2 py-1 rounded text-xs font-semibold" [ngClass]="badgeClass()">
      {{ status() }}
    </span>
  `
})
export class DocumentStatusBadgeComponent {
  status = signal<string>('Draft');

  @Input('status') set _status(val: string | number) {
    if (typeof val === 'number') {
      this.status.set(this.mapStatus(val));
    } else {
      this.status.set(val);
    }
  }

  badgeClass = computed(() => {
    switch (this.status()) {
      case 'Approved':
      case 'Paid':
        return 'bg-green-100 text-green-800';
      case 'PendingApproval':
      case 'PartiallyPaid':
        return 'bg-yellow-100 text-yellow-800';
      case 'Overdue':
      case 'Rejected':
        return 'bg-red-100 text-red-800';
      case 'Cancelled':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  });

  private mapStatus(id: number): string {
    switch (id) {
      case 1: return 'Draft';
      case 2: return 'PendingApproval';
      case 3: return 'Approved';
      case 4: return 'Rejected';
      case 5: return 'Issued';
      case 6: return 'PartiallyPaid';
      case 7: return 'Paid';
      case 8: return 'Overdue';
      case 9: return 'Cancelled';
      default: return 'Unknown';
    }
  }
}
