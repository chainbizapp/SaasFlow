import { Component, Input, Output, EventEmitter, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomerService } from '../../../../core/services/sales/customer.service';
import { FollowUpReminder } from '../../../../core/models/sales/customer.model';

@Component({
    selector: 'app-follow-up-reminder',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './follow-up-reminder.component.html'
})
export class FollowUpReminderComponent {
    private readonly customerService = inject(CustomerService);
    private readonly fb = inject(FormBuilder);

    @Input({ required: true }) customerId!: number;
    @Input() followUps: FollowUpReminder[] = [];
    @Output() followUpAdded = new EventEmitter<void>();
    @Output() followUpCompleted = new EventEmitter<number>();
    @Output() followUpDeleted = new EventEmitter<number>();

    showForm = signal(false);
    isSaving = signal(false);
    error = signal<string | null>(null);

    form: FormGroup = this.fb.group({
        scheduledDate: ['', Validators.required],
        note: ['', Validators.maxLength(500)]
    });

    // Get minimum date for date picker (today)
    get minDate(): string {
        return new Date().toISOString().split('T')[0];
    }

    // Computed for filtering
    get pendingFollowUps(): FollowUpReminder[] {
        return this.followUps.filter(f => !f.isCompleted);
    }

    get completedFollowUps(): FollowUpReminder[] {
        return this.followUps.filter(f => f.isCompleted);
    }

    toggleForm(): void {
        this.showForm.set(!this.showForm());
        if (this.showForm()) {
            this.form.reset();
        }
    }

    onSubmit(): void {
        if (this.form.invalid) {
            this.form.get('scheduledDate')?.markAsTouched();
            return;
        }

        this.isSaving.set(true);
        this.error.set(null);

        const request = {
            scheduledDate: new Date(this.form.value.scheduledDate).toISOString(),
            note: this.form.value.note || null
        };

        this.customerService.addFollowUp(this.customerId, request).subscribe({
            next: () => {
                this.isSaving.set(false);
                this.showForm.set(false);
                this.form.reset();
                this.followUpAdded.emit();
            },
            error: (err) => {
                this.error.set('Failed to add follow-up');
                this.isSaving.set(false);
                console.error('Error adding follow-up:', err);
            }
        });
    }

    complete(reminderId: number): void {
        this.followUpCompleted.emit(reminderId);
    }

    delete(reminderId: number): void {
        if (confirm('Are you sure you want to delete this follow-up?')) {
            this.followUpDeleted.emit(reminderId);
        }
    }

    formatDate(dateString: string): string {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    isOverdue(dateString: string): boolean {
        return new Date(dateString) < new Date();
    }

    isToday(dateString: string): boolean {
        const today = new Date().toDateString();
        return new Date(dateString).toDateString() === today;
    }
}
