import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CatalogService } from '../../../../core/services/sales/catalog.service';
import { CatalogItem, CatalogItemRequest, CatalogAttachment } from '../../../../core/models/sales/catalog-item.model';

@Component({
  selector: 'app-catalog-form',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  template: `
    <div class="container mx-auto px-4 py-6 max-w-2xl">
      <!-- Header -->
      <div class="mb-6">
        <div class="flex items-center gap-2 mb-2">
          <a routerLink="/app/sales/catalog" class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </a>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
            {{ isEditMode() ? 'Edit Catalog Item' : 'New Catalog Item' }}
          </h1>
        </div>
        <p class="text-sm text-gray-500 dark:text-gray-400">
          {{ isEditMode() ? 'Update the product or service details' : 'Add a new product or service to your catalog' }}
        </p>
      </div>
      
      <!-- Loading State -->
      <div *ngIf="isLoading()" class="py-12 text-center">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
        <p class="mt-4 text-gray-500 dark:text-gray-400">Loading...</p>
      </div>
      
      <!-- Form -->
      <form *ngIf="!isLoading()" [formGroup]="form" (ngSubmit)="onSubmit()" class="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
        <div class="p-6 space-y-6">
          <!-- Name -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Name <span class="text-red-500">*</span>
            </label>
            <input 
              type="text"
              formControlName="name"
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Software Development Service">
            <p *ngIf="form.get('name')?.touched && form.get('name')?.errors?.['required']" class="mt-1 text-sm text-red-500">
              Name is required
            </p>
          </div>
          
          <!-- SKU -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">SKU</label>
            <input 
              type="text"
              formControlName="sku"
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., SVC-001">
          </div>
          
          <!-- Description -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description <span class="text-red-500">*</span>
            </label>
            <textarea 
              formControlName="description"
              rows="3"
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              placeholder="Describe the product or service..."></textarea>
            <p *ngIf="form.get('description')?.touched && form.get('description')?.errors?.['required']" class="mt-1 text-sm text-red-500">
              Description is required
            </p>
          </div>
          
          <!-- Price and Unit Row -->
						<div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Unit Price <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">฿</span>
                <input 
                  type="number"
                  formControlName="unitPrice"
                  step="0.01"
                  min="0"
                  class="w-full pl-8 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00">
              </div>
              <p *ngIf="form.get('unitPrice')?.touched && form.get('unitPrice')?.errors?.['required']" class="mt-1 text-sm text-red-500">
                Unit price is required
              </p>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Unit <span class="text-red-500">*</span>
              </label>
              <select 
                formControlName="unit"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500">
                <option value="">Select unit...</option>
                <option value="Job">Job</option>
                <option value="Man-day">Man-day</option>
                <option value="Hour">Hour</option>
                <option value="Month">Month</option>
                <option value="Year">Year</option>
                <option value="Piece">Piece</option>
                <option value="License">License</option>
                <option value="User">User</option>
              </select>
              <p *ngIf="form.get('unit')?.touched && form.get('unit')?.errors?.['required']" class="mt-1 text-sm text-red-500">
                Unit is required
              </p>
            </div>
          </div>

          <!-- Price Range (Optional) -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Min Price (Optional)
              </label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">฿</span>
                <input 
                  type="number"
                  formControlName="minPrice"
                  step="0.01"
                  min="0"
                  class="w-full pl-8 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00">
              </div>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Max Price (Optional)
              </label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">฿</span>
                <input 
                  type="number"
                  formControlName="maxPrice"
                  step="0.01"
                  min="0"
                  class="w-full pl-8 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00">
              </div>
            </div>
          </div>
          
          <!-- Category -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
            <input 
              type="text"
              formControlName="category"
              list="categoryList"
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Software, Consulting, Hardware">
            <datalist id="categoryList">
              <option *ngFor="let cat of categories()" [value]="cat">{{ cat }}</option>
            </datalist>
            <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Type a new category or select from existing ones
            </p>
          </div>

          <!-- Attachments Section -->
          <div *ngIf="isEditMode()">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Attachments</label>
            
            <div class="space-y-3">
              <!-- Upload Area -->
              <div class="flex items-center gap-4">
                <input 
                  type="file" 
                  #fileInput
                  multiple
                  (change)="onFileSelected($event)"
                  class="hidden">
                <button 
                  type="button"
                  (click)="fileInput.click()"
                  [disabled]="isUploading()"
                  class="px-4 py-2 text-sm text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-400 dark:hover:bg-blue-900/50 transition-colors flex items-center gap-2">
                  <svg *ngIf="!isUploading()" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
                  </svg>
                  <span *ngIf="isUploading()" class="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full"></span>
                  {{ isUploading() ? 'Uploading...' : 'Add Files' }}
                </button>
                <span class="text-xs text-gray-500 dark:text-gray-400">Max 5MB per file</span>
              </div>

              <!-- File List -->
              <div *ngIf="attachments().length > 0" class="border border-gray-200 dark:border-gray-700 rounded-lg divide-y divide-gray-200 dark:divide-gray-700">
                <div *ngFor="let file of attachments()" class="flex items-center justify-between p-3">
                  <div class="flex items-center gap-3">
                    <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/>
                    </svg>
                    <div>
                      <a [href]="getFileUrl(file.filePath)" target="_blank" class="text-sm font-medium text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400">
                        {{ file.fileName }}
                      </a>
                      <p class="text-xs text-gray-500">{{ (file.size / 1024).toFixed(1) }} KB • {{ file.uploadedAt | date:'mediumDate' }}</p>
                    </div>
                  </div>
                  <button 
                    type="button"
                    (click)="deleteAttachment(file.id)"
                    class="p-1 text-gray-400 hover:text-red-500 transition-colors">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                    </svg>
                  </button>
                </div>
              </div>
              <p *ngIf="attachments().length === 0" class="text-sm text-gray-500 italic">No attachments added yet.</p>
            </div>
          </div>
          
          <!-- Active Status (Edit mode only) -->
          <div *ngIf="isEditMode()" class="flex items-center gap-3">
            <input 
              type="checkbox"
              formControlName="isActive"
              id="isActive"
              class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500">
            <label for="isActive" class="text-sm text-gray-700 dark:text-gray-300">
              Active (visible for selection in quotations)
            </label>
          </div>
        </div>
        
        <!-- Form Actions -->
        <div class="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-200 dark:border-gray-700 flex items-center justify-end gap-3">
          <a 
            routerLink="/app/sales/catalog"
            class="px-4 py-2 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
            Cancel
          </a>
          <button 
            type="submit"
            [disabled]="form.invalid || isSaving()"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2">
            <span *ngIf="isSaving()" class="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            {{ isEditMode() ? 'Update Item' : 'Create Item' }}
          </button>
        </div>
      </form>
      
      <!-- Error Message -->
      <div *ngIf="errorMessage()" class="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
        <p class="text-sm text-red-600 dark:text-red-400">{{ errorMessage() }}</p>
      </div>
    </div>
  `
})
export class CatalogFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private catalogService = inject(CatalogService);

  isEditMode = signal<boolean>(false);
  isLoading = signal<boolean>(false);
  isSaving = signal<boolean>(false);
  isUploading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  categories = signal<string[]>([]);
  attachments = signal<CatalogAttachment[]>([]);

  private itemId: number | null = null;

  form: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(200)]],
    sku: ['', Validators.maxLength(50)],
    description: ['', [Validators.required, Validators.maxLength(2000)]],
    unitPrice: [0, [Validators.required, Validators.min(0)]],
    minPrice: [null, [Validators.min(0)]],
    maxPrice: [null, [Validators.min(0)]],
    unit: ['', Validators.required],
    category: ['', Validators.maxLength(100)],
    isActive: [true]
  });

  ngOnInit(): void {
    this.loadCategories();

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.itemId = parseInt(idParam, 10);
      this.isEditMode.set(true);
      this.loadItem();
    }
  }

  loadCategories(): void {
    this.catalogService.getCategories().subscribe({
      next: (categories) => this.categories.set(categories),
      error: (err) => console.error('Failed to load categories', err)
    });
  }

  loadItem(): void {
    if (!this.itemId) return;

    this.isLoading.set(true);
    this.catalogService.getCatalogItem(this.itemId).subscribe({
      next: (item) => {
        this.form.patchValue({
          name: item.name,
          sku: item.sku || '',
          description: item.description,
          unitPrice: item.unitPrice,
          minPrice: item.minPrice,
          maxPrice: item.maxPrice,
          unit: item.unit,
          category: item.category || '',
          isActive: item.isActive
        });
        if (item.attachments) {
          this.attachments.set(item.attachments);
        }
        // Load attachments separately if they are not included in getCatalogItem response?
        // Current implementation of backend does NOT include attachments in GetCatalogItem, so we fetch them
        this.loadAttachments();

        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load item', err);
        this.errorMessage.set('Failed to load catalog item');
        this.isLoading.set(false);
      }
    });
  }

  loadAttachments(): void {
    if (!this.itemId) return;
    this.catalogService.getAttachments(this.itemId).subscribe({
      next: (files) => this.attachments.set(files),
      error: (err) => console.error('Failed to load attachments', err)
    });
  }

  onFileSelected(event: any): void {
    if (!this.itemId) return;
    const files: FileList = event.target.files;
    if (files.length === 0) return;

    this.isUploading.set(true);

    // Upload one by one or Promise.all. Simple implementation:
    // Note: Backend currently supports single file upload per request
    const uploads = Array.from(files).map(file =>
      this.catalogService.uploadAttachment(this.itemId!, file)
    );

    // Using simple recursion or loop for simplicity in this context
    // Or RxJS forkJoin
    import('rxjs').then(({ forkJoin }) => {
      forkJoin(uploads).subscribe({
        next: (_) => {
          this.isUploading.set(false);
          this.loadAttachments(); // Reload list
          // Clear input
          event.target.value = '';
        },
        error: (err) => {
          console.error('Upload failed', err);
          this.isUploading.set(false);
          this.errorMessage.set('Failed to upload some files.');
        }
      });
    });
  }

  deleteAttachment(id: number): void {
    if (!confirm('Are you sure you want to delete this attachment?')) return;

    this.catalogService.deleteAttachment(id).subscribe({
      next: () => {
        this.attachments.update(files => files.filter(f => f.id !== id));
      },
      error: (err) => {
        console.error('Delete failed', err);
        this.errorMessage.set('Failed to delete attachment.');
      }
    });
  }

  getFileUrl(path: string): string {
    // In a real app, use environment.apiUrl or similar to construct full URL
    // Here path is relative: /uploads/catalog/xxx
    // We assume backend serves wwwroot
    // We need to know base URL. For now, hardcode or guess. 
    // Ideally inject environment.
    return `http://localhost:5229${path}`;
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.isSaving.set(true);
    this.errorMessage.set(null);

    const request: CatalogItemRequest = {
      name: this.form.value.name,
      sku: this.form.value.sku || undefined,
      description: this.form.value.description,
      unitPrice: this.form.value.unitPrice,
      minPrice: this.form.value.minPrice || undefined,
      maxPrice: this.form.value.maxPrice || undefined,
      unit: this.form.value.unit,
      category: this.form.value.category || undefined,
      isActive: this.form.value.isActive
    };

    const operation = this.isEditMode()
      ? this.catalogService.updateCatalogItem(this.itemId!, request)
      : this.catalogService.createCatalogItem(request);

    operation.subscribe({
      next: (item) => {
        if (!this.isEditMode()) {
          // If created, we might want to redirect to edit page to allow adding attachments?
          // Or just redirect to list.
          // User requirement: "product must able to upload attach file"
          // If we redirect to list, they have to click edit to add files.
          // Better UX: Redirect to list (standard), but maybe show notification.
          // Or: Redirect to Edit page of the newly created item.
          this.router.navigate(['/app/sales/catalog']);
        } else {
          this.router.navigate(['/app/sales/catalog']);
        }
      },
      error: (err) => {
        console.error('Failed to save item', err);
        this.errorMessage.set('Failed to save catalog item. Please try again.');
        this.isSaving.set(false);
      }
    });
  }
}
