import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CustomerService } from '../../../../core/services/sales/customer.service';
import { Customer, CustomerListResponse, CustomerStage, CUSTOMER_STAGE_LABELS } from '../../../../core/models/sales/customer.model';

@Component({
    selector: 'app-customer-list',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './customer-list.component.html'
})
export class CustomerListComponent implements OnInit {
    private readonly customerService = inject(CustomerService);
    Math = Math;  // Expose Math for template
    stageLabels = CUSTOMER_STAGE_LABELS;

    // State
    customers = signal<Customer[]>([]);
    totalCount = signal(0);
    currentPage = signal(1);
    pageSize = signal(20);
    searchQuery = signal('');
    selectedTags = signal('');
    showActiveOnly = signal(false);
    sortBy = signal('createdAt');
    sortDescending = signal(true);
    isLoading = signal(false);
    error = signal<string | null>(null);

    // Computed
    totalPages = computed(() => Math.ceil(this.totalCount() / this.pageSize()));
    hasNextPage = computed(() => this.currentPage() < this.totalPages());
    hasPreviousPage = computed(() => this.currentPage() > 1);

    ngOnInit(): void {
        this.loadCustomers();
    }

    loadCustomers(): void {
        this.isLoading.set(true);
        this.error.set(null);

        this.customerService.getList(
            this.currentPage(),
            this.pageSize(),
            this.searchQuery() || undefined,
            this.selectedTags() || undefined,
            this.showActiveOnly() ? CustomerStage.Active : undefined,
            this.sortBy(),
            this.sortDescending()
        ).subscribe({
            next: (response: CustomerListResponse) => {
                this.customers.set(response.items);
                this.totalCount.set(response.totalCount);
                this.isLoading.set(false);
            },
            error: (err) => {
                this.error.set('Failed to load customers');
                this.isLoading.set(false);
                console.error('Error loading customers:', err);
            }
        });
    }

    onSearch(): void {
        this.currentPage.set(1);
        this.loadCustomers();
    }

    onToggleActive(): void {
        this.showActiveOnly.update(v => !v);
        this.currentPage.set(1);
        this.loadCustomers();
    }

    onSort(column: string): void {
        if (this.sortBy() === column) {
            this.sortDescending.set(!this.sortDescending());
        } else {
            this.sortBy.set(column);
            this.sortDescending.set(false);
        }
        this.loadCustomers();
    }

    onPageChange(page: number): void {
        this.currentPage.set(page);
        this.loadCustomers();
    }

    deleteCustomer(id: number): void {
        if (!confirm('Are you sure you want to delete this customer?')) return;

        this.customerService.delete(id).subscribe({
            next: () => {
                this.loadCustomers();
            },
            error: (err) => {
                this.error.set('Failed to delete customer');
                console.error('Error deleting customer:', err);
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
}
