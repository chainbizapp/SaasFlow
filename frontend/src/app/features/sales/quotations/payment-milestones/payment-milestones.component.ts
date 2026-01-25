import { Component, Input, Output, EventEmitter, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PaymentMilestone, PaymentMilestoneRequest } from '../../../../core/models/sales/quotation.model';

@Component({
    selector: 'app-payment-milestones',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './payment-milestones.component.html'
})
export class PaymentMilestonesComponent {
    @Input() set milestones(value: PaymentMilestone[]) {
        this._milestones.set(value || []);
    }
    @Input() grandTotal = 0;
    @Input() currency = 'THB';
    @Input() readOnly = false;

    @Output() addMilestone = new EventEmitter<PaymentMilestoneRequest>();
    @Output() updateMilestone = new EventEmitter<{ id: number; request: PaymentMilestoneRequest }>();
    @Output() removeMilestone = new EventEmitter<number>();

    private _milestones = signal<PaymentMilestone[]>([]);
    items = computed(() => this._milestones());

    // New milestone form
    newMilestone = signal<Partial<PaymentMilestoneRequest>>({
        description: '',
        paymentPercentage: 0
    });

    isAddingMilestone = signal(false);
    editingMilestoneId = signal<number | null>(null);
    editingMilestone = signal<Partial<PaymentMilestoneRequest>>({});

    // Computed totals
    totalPercentage = computed(() =>
        this.items().reduce((sum, m) => sum + m.paymentPercentage, 0)
    );

    remainingPercentage = computed(() =>
        100 - this.totalPercentage()
    );

    toggleAddForm(): void {
        this.isAddingMilestone.set(!this.isAddingMilestone());
        if (!this.isAddingMilestone()) {
            this.resetNewMilestone();
        } else {
            // Pre-fill with remaining percentage
            this.newMilestone.update(m => ({ ...m, paymentPercentage: this.remainingPercentage() }));
        }
    }

    resetNewMilestone(): void {
        this.newMilestone.set({
            description: '',
            paymentPercentage: 0,
            targetDate: undefined,
            alertEnabled: false,
            notifyBeforeDays: 3
        });
    }

    calculateAmount(percentage: number): number {
        return this.grandTotal * (percentage / 100);
    }

    submitNewMilestone(): void {
        const m = this.newMilestone();
        this.addMilestone.emit({
            milestoneCode: 'M' + (this.items().length + 1),
            description: m.description!,
            paymentPercentage: m.paymentPercentage!,
            targetDate: m.targetDate ? new Date(m.targetDate).toISOString() : undefined,
            alertEnabled: m.alertEnabled || false,
            notifyBeforeDays: m.alertEnabled ? (m.notifyBeforeDays || 3) : undefined
        });

        this.isAddingMilestone.set(false);
        this.resetNewMilestone();
    }

    startEdit(milestone: PaymentMilestone): void {
        this.editingMilestoneId.set(milestone.id);

        // Format date for input[type="date"] (YYYY-MM-DD)
        const dateStr = milestone.targetDate
            ? new Date(milestone.targetDate).toISOString().split('T')[0]
            : undefined;

        this.editingMilestone.set({
            description: milestone.description,
            paymentPercentage: milestone.paymentPercentage,
            milestoneCode: milestone.milestoneCode,
            targetDate: dateStr,
            alertEnabled: milestone.alertEnabled,
            notifyBeforeDays: milestone.notifyBeforeDays
        });
    }

    cancelEdit(): void {
        this.editingMilestoneId.set(null);
        this.editingMilestone.set({});
    }

    saveEdit(): void {
        const id = this.editingMilestoneId();
        const m = this.editingMilestone();
        if (!id || !m.description) return;

        this.updateMilestone.emit({
            id,
            request: m as PaymentMilestoneRequest
        });
        this.cancelEdit();
    }

    deleteMilestone(id: number): void {
        if (!confirm('Are you sure you want to remove this payment milestone?')) return;
        this.removeMilestone.emit(id);
    }

    formatCurrency(amount: number): string {
        return new Intl.NumberFormat('th-TH', {
            style: 'currency',
            currency: this.currency
        }).format(amount);
    }

    updateNewMilestoneField(field: keyof PaymentMilestoneRequest, value: any): void {
        this.newMilestone.update(m => ({ ...m, [field]: value }));
    }

    updateEditingField(field: keyof PaymentMilestoneRequest, value: any): void {
        this.editingMilestone.update(m => ({ ...m, [field]: value }));
    }

    // Quick add common milestones
    addQuickMilestone(type: 'deposit' | 'progress' | 'completion'): void {
        const remaining = this.remainingPercentage();
        let config = { description: '', paymentPercentage: 0, milestoneCode: '' };

        switch (type) {
            case 'deposit':
                config = { description: 'Deposit upon contract signing', paymentPercentage: Math.min(30, remaining), milestoneCode: 'M1' };
                break;
            case 'progress':
                config = { description: 'Progress payment at 50% completion', paymentPercentage: Math.min(40, remaining), milestoneCode: 'M2' };
                break;
            case 'completion':
                config = { description: 'Final payment upon completion', paymentPercentage: remaining, milestoneCode: 'M3' };
                break;
        }

        if (config.paymentPercentage > 0) {
            // Adjust M code if needed logic could be added here, for now relying on backend or simple logic
            config.milestoneCode = 'M' + (this.items().length + 1);
            this.addMilestone.emit(config as PaymentMilestoneRequest);
        }
    }
}
