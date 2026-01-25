import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CatalogService } from '../../../../core/services/sales/catalog.service';
import { CatalogItem, CatalogFilters } from '../../../../core/models/sales/catalog-item.model';

@Component({
  selector: 'app-catalog-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './catalog-list.component.html',
  styleUrls: ['./catalog-list.component.css']
})
export class CatalogListComponent implements OnInit {
  catalogItems = signal<CatalogItem[]>([]);
  categories = signal<string[]>([]);
  totalCount = signal<number>(0);
  isLoading = signal<boolean>(false);
  error = signal<string | null>(null);

  // Filters
  searchTerm = signal<string>('');
  selectedCategory = signal<string>('');
  showInactive = signal<boolean>(false);
  currentPage = signal<number>(1);
  pageSize = signal<number>(20);

  // Computed
  totalPages = computed(() => Math.ceil(this.totalCount() / this.pageSize()));

  constructor(private catalogService: CatalogService) { }

  ngOnInit(): void {
    this.loadCategories();
    this.loadCatalogItems();
  }

  loadCategories(): void {
    this.catalogService.getCategories().subscribe({
      next: (categories) => this.categories.set(categories),
      error: (err) => console.error('Failed to load categories', err)
    });
  }

  loadCatalogItems(): void {
    this.isLoading.set(true);
    this.error.set(null);

    const filters: CatalogFilters = {
      page: this.currentPage(),
      pageSize: this.pageSize(),
      isActive: this.showInactive() ? undefined : true
    };

    if (this.searchTerm()) {
      filters.search = this.searchTerm();
    }

    if (this.selectedCategory()) {
      filters.category = this.selectedCategory();
    }

    this.catalogService.getCatalogItems(filters).subscribe({
      next: (response) => {
        this.catalogItems.set(response.items);
        this.totalCount.set(response.totalCount);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load catalog items', err);
        this.error.set('Failed to load catalog items');
        this.isLoading.set(false);
      }
    });
  }

  onSearch(): void {
    this.currentPage.set(1);
    this.loadCatalogItems();
  }

  onFilterChange(): void {
    this.currentPage.set(1);
    this.loadCatalogItems();
  }

  deactivateItem(item: CatalogItem): void {
    if (!confirm(`Are you sure you want to deactivate "${item.name}"?`)) {
      return;
    }

    this.catalogService.deactivateCatalogItem(item.id).subscribe({
      next: () => {
        this.loadCatalogItems();
      },
      error: (err) => console.error('Failed to deactivate item', err)
    });
  }

  formatPrice(price: number): string {
    return this.catalogService.formatPrice(price);
  }

  previousPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.update(p => p - 1);
      this.loadCatalogItems();
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update(p => p + 1);
      this.loadCatalogItems();
    }
  }
}
