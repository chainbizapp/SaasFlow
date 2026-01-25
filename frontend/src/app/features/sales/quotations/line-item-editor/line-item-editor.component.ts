import { Component, Input, Output, EventEmitter, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { QuotationLineItem, LineItemRequest } from '../../../../core/models/sales/quotation.model';
import { DiscountType, LineItemType } from '../../../../core/models/sales/enums';
import { CatalogPickerComponent } from '../../catalog/catalog-picker/catalog-picker.component';
import { CatalogItem } from '../../../../core/models/sales/catalog-item.model';

@Component({
    selector: 'app-line-item-editor',
    standalone: true,
    imports: [CommonModule, FormsModule, CatalogPickerComponent],
    templateUrl: './line-item-editor.component.html'
})
export class LineItemEditorComponent {
    @Input() set lineItems(value: QuotationLineItem[]) {
        this._lineItems.set(value || []);
    }
    @Input() currency = 'THB';
    @Input() vatRate = 7;
    @Input() readOnly = false;

    @Output() lineItemsChange = new EventEmitter<QuotationLineItem[]>();
    @Output() addItem = new EventEmitter<LineItemRequest>();
    @Output() updateItem = new EventEmitter<{ id: number; request: LineItemRequest }>();
    @Output() removeItem = new EventEmitter<number>();

    private _lineItems = signal<QuotationLineItem[]>([]);
    items = computed(() => this._lineItems());

    // New item form
    newItem = signal<Partial<LineItemRequest>>({
        description: '',
        quantity: 1,
        unit: 'Unit',
        unitPrice: 0,
        lineDiscountValue: 0
    });

    isAddingItem = signal(false);
    showCatalogPicker = signal(false);
    editingItemId = signal<number | null>(null);
    editingItem = signal<Partial<LineItemRequest>>({});

    // Computed totals
    subtotal = computed(() =>
        this.items().reduce((sum, item) => sum + (item.lineAmount || 0), 0)
    );

    vatAmount = computed(() =>
        this.subtotal() * (this.vatRate / 100)
    );

    grandTotal = computed(() =>
        this.subtotal() + this.vatAmount()
    );

    // Unit options
    unitOptions = ['Unit', 'Piece', 'Set', 'Hour', 'Day', 'Month', 'Year', 'Project', 'Kg', 'Box', 'Pack', 'Man-day', 'Job', 'License', 'User'];

    toggleAddForm(): void {
        this.isAddingItem.set(!this.isAddingItem());
        if (!this.isAddingItem()) {
            this.resetNewItem();
        }
    }

    resetNewItem(): void {
        this.newItem.set({
            description: '',
            quantity: 1,
            unit: 'Unit',
            unitPrice: 0,
            lineDiscountValue: 0
        });
    }

    calculateNewItemTotal(): number {
        const item = this.newItem();
        const subtotal = (item.quantity || 0) * (item.unitPrice || 0);
        const discount = subtotal * ((item.lineDiscountValue || 0) / 100);
        return subtotal - discount;
    }

    submitNewItem(): void {
        const item = this.newItem();
        if (!item.description || !item.quantity || item.unitPrice === undefined) return;

        this.addItem.emit({
            description: item.description!,
            quantity: item.quantity!,
            unit: item.unit || 'Unit',
            unitPrice: item.unitPrice!,
            lineDiscountType: DiscountType.Percentage,
            lineDiscountValue: item.lineDiscountValue || 0,
            itemType: LineItemType.Product, // Default
            isSectionHeader: false
        });

        this.isAddingItem.set(false);
        this.showCatalogPicker.set(false);
        this.resetNewItem();
    }

    startEdit(item: QuotationLineItem): void {
        this.editingItemId.set(item.id);
        this.editingItem.set({
            description: item.description,
            quantity: item.quantity,
            unit: item.unit,
            unitPrice: item.unitPrice,
            lineDiscountValue: item.lineDiscountValue
        });
    }

    cancelEdit(): void {
        this.editingItemId.set(null);
        this.editingItem.set({});
    }

    saveEdit(): void {
        const id = this.editingItemId();
        const item = this.editingItem();
        if (!id || !item.description) return;

        this.updateItem.emit({
            id,
            request: item as LineItemRequest
        });
        this.cancelEdit();
    }

    deleteItem(id: number): void {
        if (!confirm('Are you sure you want to remove this item?')) return;
        this.removeItem.emit(id);
    }

    formatCurrency(amount: number): string {
        return new Intl.NumberFormat('th-TH', {
            style: 'currency',
            currency: this.currency
        }).format(amount);
    }

    updateNewItemField(field: keyof LineItemRequest, value: any): void {
        this.newItem.update(item => ({ ...item, [field]: value }));
    }

    updateEditingField(field: keyof LineItemRequest, value: any): void {
        this.editingItem.update(item => ({ ...item, [field]: value }));
    }

    openCatalogPicker(): void {
        this.showCatalogPicker.set(true);
    }

    closeCatalogPicker(): void {
        this.showCatalogPicker.set(false);
    }

    onCatalogItemSelected(item: CatalogItem): void {
        this.newItem.set({
            description: item.description,
            quantity: 1,
            unit: item.unit,
            unitPrice: item.unitPrice,
            lineDiscountValue: 0
        });
        this.isAddingItem.set(true);
        this.showCatalogPicker.set(false);
    }
}
