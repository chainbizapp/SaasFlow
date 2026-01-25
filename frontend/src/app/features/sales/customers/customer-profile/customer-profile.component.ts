import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CustomerService } from '../../../../core/services/sales/customer.service';
import { CustomerFinanceService, CustomerFinanceInfo } from '../../../finance/shared/services/customer-finance.service';
import { Customer, CustomerHistory, FollowUpReminder } from '../../../../core/models/sales/customer.model';
import { FollowUpReminderComponent } from '../follow-up-reminder/follow-up-reminder.component';

@Component({
    selector: 'app-customer-profile',
    standalone: true,
    imports: [CommonModule, RouterModule, FollowUpReminderComponent],
    templateUrl: './customer-profile.component.html'
})
export class CustomerProfileComponent implements OnInit {
    private readonly customerService = inject(CustomerService);
    private readonly customerFinanceService = inject(CustomerFinanceService);
    private readonly route = inject(ActivatedRoute);

    // State
    customer = signal<Customer | null>(null);
    history = signal<CustomerHistory | null>(null);
    financeInfo = signal<CustomerFinanceInfo | null>(null);
    followUps = signal<FollowUpReminder[]>([]);
    isLoading = signal(false);
    error = signal<string | null>(null);
    activeTab = signal<'overview' | 'history' | 'followups' | 'finance'>('overview');

    // Computed
    pendingFollowUpsCount = computed(() =>
        this.followUps().filter(f => !f.isCompleted).length
    );

    ngOnInit(): void {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadCustomer(parseInt(id, 10));
        }
    }

    loadCustomer(id: number): void {
        this.isLoading.set(true);
        this.error.set(null);

        this.customerService.getById(id).subscribe({
            next: (customer) => {
                this.customer.set(customer);
                this.isLoading.set(false);

                // Load additional data
                this.loadHistory(id);
                this.loadFollowUps(id);
                this.loadFinanceInfo(id);
            },
            error: (err) => {
                this.error.set('Failed to load customer');
                this.isLoading.set(false);
                console.error('Error loading customer:', err);
            }
        });
    }

    loadFinanceInfo(id: number): void {
        this.customerFinanceService.getByCustomer(id).subscribe({
            next: (info) => this.financeInfo.set(info),
            error: (err) => console.error('Error loading finance info:', err)
        });
    }

    loadHistory(id: number): void {
        this.customerService.getHistory(id).subscribe({
            next: (history) => {
                this.history.set(history);
            },
            error: (err) => {
                console.error('Error loading history:', err);
            }
        });
    }

    loadFollowUps(id: number): void {
        this.customerService.getFollowUps(id, true).subscribe({
            next: (followUps) => {
                this.followUps.set(followUps);
            },
            error: (err) => {
                console.error('Error loading follow-ups:', err);
            }
        });
    }

    parseTags(tags: string | undefined): string[] {
        if (!tags) return [];
        try {
            return JSON.parse(tags);
        } catch {
            return [];
        }
    }

    setTab(tab: 'overview' | 'history' | 'followups' | 'finance'): void {
        this.activeTab.set(tab);
    }

    onFollowUpAdded(): void {
        const customer = this.customer();
        if (customer) {
            this.loadFollowUps(customer.id);
        }
    }

    onFollowUpCompleted(reminderId: number): void {
        const customer = this.customer();
        if (!customer) return;

        this.customerService.completeFollowUp(customer.id, reminderId).subscribe({
            next: () => {
                this.loadFollowUps(customer.id);
            },
            error: (err) => {
                console.error('Error completing follow-up:', err);
            }
        });
    }

    onFollowUpDeleted(reminderId: number): void {
        const customer = this.customer();
        if (!customer) return;

        this.customerService.deleteFollowUp(customer.id, reminderId).subscribe({
            next: () => {
                this.loadFollowUps(customer.id);
            },
            error: (err) => {
                console.error('Error deleting follow-up:', err);
            }
        });
    }
}
