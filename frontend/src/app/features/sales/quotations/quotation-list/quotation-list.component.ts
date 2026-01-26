import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { QuotationService } from '../../../../core/services/sales/quotation.service';
import { QuotationSummary, QuotationListResponse, QUOTATION_STATUS_LABELS, QUOTATION_STATUS_COLORS } from '../../../../core/models/sales/quotation.model';
import { QuotationStatus } from '../../../../core/models/sales/enums';

@Component({
  selector: 'app-quotation-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './quotation-list.component.html'
})
export class QuotationListComponent implements OnInit {
  private readonly quotationService = inject(QuotationService);

  // State
  quotations = signal<QuotationSummary[]>([]);
  totalCount = signal(0);
  currentPage = signal(1);
  pageSize = signal(20);
  searchQuery = signal('');
  selectedStatus = signal<QuotationStatus | undefined>(undefined);
  sortBy = signal('createdAt');
  sortDescending = signal(true);
  isLoading = signal(false);
  error = signal<string | null>(null);

  // Computed
  totalPages = computed(() => Math.ceil(this.totalCount() / this.pageSize()));
  hasNextPage = computed(() => this.currentPage() < this.totalPages());
  hasPreviousPage = computed(() => this.currentPage() > 1);

  // Constants
  statusOptions = Object.entries(QuotationStatus)
    .filter(([key]) => isNaN(Number(key)))
    .map(([key, value]) => ({ label: key, value: value as QuotationStatus }));
  statusLabels = QUOTATION_STATUS_LABELS;
  statusColors = QUOTATION_STATUS_COLORS;
  QuotationStatus = QuotationStatus;
  Math = Math;

  ngOnInit(): void {
    this.loadQuotations();
  }

  loadQuotations(): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.quotationService.getList(
      this.currentPage(),
      this.pageSize(),
      this.selectedStatus(),
      undefined,
      this.searchQuery() || undefined,
      undefined,
      undefined,
      this.sortBy(),
      this.sortDescending()
    ).subscribe({
      next: (response: QuotationListResponse) => {
        this.quotations.set(response.items);
        this.totalCount.set(response.totalCount);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load quotations');
        this.isLoading.set(false);
        console.error('Error loading quotations:', err);
      }
    });
  }

  onSearch(): void {
    this.currentPage.set(1);
    this.loadQuotations();
  }

  onStatusFilter(status: QuotationStatus | undefined): void {
    this.selectedStatus.set(status);
    this.currentPage.set(1);
    this.loadQuotations();
  }

  onSort(column: string): void {
    if (this.sortBy() === column) {
      this.sortDescending.set(!this.sortDescending());
    } else {
      this.sortBy.set(column);
      this.sortDescending.set(false);
    }
    this.loadQuotations();
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadQuotations();
  }

  deleteQuotation(id: number): void {
    if (!confirm('Are you sure you want to delete this quotation?')) return;

    this.quotationService.delete(id).subscribe({
      next: () => this.loadQuotations(),
      error: (err) => {
        this.error.set('Failed to delete quotation. Only drafts can be deleted.');
        console.error('Error deleting quotation:', err);
      }
    });
  }

  downloadPdf(q: QuotationSummary): void {
    this.quotationService.downloadPdf(q.id, q.quotationNo);
  }

  getStatusClass(status: QuotationStatus): string {
    const colorMap: Record<string, string> = {
      gray: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
      blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      green: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      red: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      yellow: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
    };
    return colorMap[this.statusColors[status]] || colorMap['gray'];
  }

  formatCurrency(amount: number, currency: string): string {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: currency
    }).format(amount);
  }
}
