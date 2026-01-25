import { Component, OnInit, EventEmitter, Output, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CatalogService } from '../../../../core/services/sales/catalog.service';
import { CatalogItem } from '../../../../core/models/sales/catalog-item.model';

@Component({
    selector: 'app-catalog-picker',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <!-- Modal Backdrop -->
    <div class="fixed inset-0 bg-gray-900/50 z-50 flex items-center justify-center p-4" (click)="close()">
      <!-- Modal Content -->
      <div 
        class="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col"
        (click)="$event.stopPropagation()">
        
        <!-- Header -->
        <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Select from Catalog</h3>
          <button 
            (click)="close()"
            class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
        
        <!-- Search and Filters -->
        <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 space-y-3">
          <div class="relative">
            <input 
              type="text"
              [(ngModel)]="searchTerm"
              (input)="onSearch()"
              placeholder="Search catalog..."
              class="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </div>
          
          <div class="flex flex-wrap gap-2">
            <button 
              (click)="selectedCategory = ''; filterByCategory()"
              class="px-3 py-1 text-sm rounded-full transition-colors"
              [ngClass]="!selectedCategory 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'">
              All
            </button>
            <button 
              *ngFor="let cat of categories()"
              (click)="selectedCategory = cat; filterByCategory()"
              class="px-3 py-1 text-sm rounded-full transition-colors"
              [ngClass]="selectedCategory === cat 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'">
              {{ cat }}
            </button>
          </div>
        </div>
        
        <!-- Loading State -->
        <div *ngIf="isLoading()" class="flex-1 flex items-center justify-center py-8">
          <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
        </div>
        
        <!-- Empty State -->
        <div *ngIf="!isLoading() && catalogItems().length === 0" class="flex-1 flex items-center justify-center py-8">
          <div class="text-center">
            <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
            </svg>
            <p class="mt-2 text-sm text-gray-500 dark:text-gray-400">No items found</p>
          </div>
        </div>
        
        <!-- Item List -->
        <div *ngIf="!isLoading() && catalogItems().length > 0" class="flex-1 overflow-auto">
          <div class="divide-y divide-gray-200 dark:divide-gray-700">
            <button 
              *ngFor="let item of catalogItems()"
              (click)="selectItem(item)"
              class="w-full px-6 py-4 flex items-start gap-4 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
              
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                  <span class="font-medium text-gray-900 dark:text-white">{{ item.name }}</span>
                  <span *ngIf="item.sku" class="text-xs text-gray-500 dark:text-gray-400">({{ item.sku }})</span>
                </div>
                <p class="text-sm text-gray-500 dark:text-gray-400 line-clamp-1">{{ item.description }}</p>
                <span *ngIf="item.category" class="inline-block mt-1 px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                  {{ item.category }}
                </span>
              </div>
              
              <div class="text-right">
                <div class="font-medium text-gray-900 dark:text-white">{{ formatPrice(item.unitPrice) }}</div>
                <div class="text-sm text-gray-500 dark:text-gray-400">per {{ item.unit }}</div>
              </div>
            </button>
          </div>
        </div>
        
        <!-- Footer -->
        <div class="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end">
          <button 
            (click)="close()"
            class="px-4 py-2 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
            Cancel
          </button>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .line-clamp-1 {
      display: -webkit-box;
      -webkit-line-clamp: 1;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `]
})
export class CatalogPickerComponent implements OnInit {
    @Output() itemSelected = new EventEmitter<CatalogItem>();
    @Output() closeModal = new EventEmitter<void>();

    private catalogService = inject(CatalogService);

    catalogItems = signal<CatalogItem[]>([]);
    categories = signal<string[]>([]);
    isLoading = signal<boolean>(false);

    searchTerm = '';
    selectedCategory = '';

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

        this.catalogService.getCatalogItems({
            search: this.searchTerm || undefined,
            category: this.selectedCategory || undefined,
            isActive: true,
            pageSize: 50
        }).subscribe({
            next: (response) => {
                this.catalogItems.set(response.items);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Failed to load catalog items', err);
                this.isLoading.set(false);
            }
        });
    }

    onSearch(): void {
        this.loadCatalogItems();
    }

    filterByCategory(): void {
        this.loadCatalogItems();
    }

    selectItem(item: CatalogItem): void {
        this.itemSelected.emit(item);
    }

    close(): void {
        this.closeModal.emit();
    }

    formatPrice(price: number): string {
        return this.catalogService.formatPrice(price);
    }
}
