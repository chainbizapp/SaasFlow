import { Component, Input } from '@angular/core';
import { RequestStatus } from '../../../core/models';

@Component({
    selector: 'app-status-badge',
    standalone: true,
    template: `
    <span [class]="'px-2.5 py-0.5 text-xs font-semibold rounded-full border ' + badgeClasses">
      {{ status }}
    </span>
  `
})
export class StatusBadgeComponent {
    @Input({ required: true }) status!: RequestStatus;

    get badgeClasses(): string {
        switch (this.status) {
            case 'Approved': return 'bg-green-50 text-green-700 border-green-200';
            case 'Pending': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
            case 'Rejected': return 'bg-red-50 text-red-700 border-red-200';
            default: return 'bg-gray-50 text-gray-700 border-gray-200';
        }
    }
}
