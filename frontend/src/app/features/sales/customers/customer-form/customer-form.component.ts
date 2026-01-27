import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomerService } from '../../../../core/services/sales/customer.service';
import { Customer, CUSTOMER_TAGS, CustomerStage, CustomerIndustry, CUSTOMER_STAGE_LABELS, CUSTOMER_INDUSTRY_LABELS } from '../../../../core/models/sales/customer.model';

@Component({
    selector: 'app-customer-form',
    standalone: true,
    imports: [CommonModule, RouterModule, ReactiveFormsModule],
    templateUrl: './customer-form.component.html'
})
export class CustomerFormComponent implements OnInit {
    private readonly customerService = inject(CustomerService);
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);
    private readonly fb = inject(FormBuilder);

    // State
    isEditMode = signal(false);
    customerId = signal<number | null>(null);
    isLoading = signal(false);
    isSaving = signal(false);
    error = signal<string | null>(null);
    customer = signal<Customer | null>(null);

    availableTags = CUSTOMER_TAGS;
    selectedTags = signal<string[]>([]);

    // Enums for template
    stages = Object.values(CustomerStage).filter(k => typeof k === 'number').map(key => ({
        key: key as number,
        label: CUSTOMER_STAGE_LABELS[key as CustomerStage]
    }));

    industries = Object.values(CustomerIndustry).filter(k => typeof k === 'number').map(key => ({
        key: key as number,
        label: CUSTOMER_INDUSTRY_LABELS[key as CustomerIndustry]
    }));

    form: FormGroup = this.fb.group({
        companyName: ['', [Validators.required, Validators.maxLength(200)]],
        taxId: ['', Validators.maxLength(20)],
        address: ['', [Validators.required, Validators.maxLength(500)]],
        contactName: ['', [Validators.required, Validators.maxLength(100)]],
        contactPosition: ['', Validators.maxLength(100)],
        contactPhone: ['', [Validators.required, Validators.maxLength(20)]],
        contactEmail: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
        stage: [CustomerStage.Prospect, Validators.required],
        industry: [CustomerIndustry.Other, Validators.required],
        notes: ['', Validators.maxLength(2000)]
    });

    ngOnInit(): void {
        const id = this.route.snapshot.paramMap.get('id');
        if (id && id !== 'new') {
            this.isEditMode.set(true);
            this.customerId.set(parseInt(id, 10));
            this.loadCustomer();
        }
    }

    loadCustomer(): void {
        const id = this.customerId();
        if (!id) return;

        this.isLoading.set(true);
        this.customerService.getById(id).subscribe({
            next: (customer) => {
                this.customer.set(customer);
                this.form.patchValue({
                    companyName: customer.companyName,
                    taxId: customer.taxId || '',
                    address: customer.address,
                    contactName: customer.contactName,
                    contactPosition: customer.contactPosition || '',
                    contactPhone: customer.contactPhone,
                    contactEmail: customer.contactEmail,
                    stage: customer.stage,
                    industry: customer.industry,
                    notes: customer.notes || ''
                });

                // Parse tags
                if (customer.tags) {
                    try {
                        this.selectedTags.set(JSON.parse(customer.tags));
                    } catch {
                        this.selectedTags.set([]);
                    }
                }

                this.isLoading.set(false);
            },
            error: (err) => {
                this.error.set('Failed to load customer');
                this.isLoading.set(false);
                console.error('Error loading customer:', err);
            }
        });
    }

    toggleTag(tag: string): void {
        const tags = this.selectedTags();
        const index = tags.indexOf(tag);
        if (index === -1) {
            this.selectedTags.set([...tags, tag]);
        } else {
            this.selectedTags.set(tags.filter(t => t !== tag));
        }
    }

    isTagSelected(tag: string): boolean {
        return this.selectedTags().includes(tag);
    }

    onSubmit(): void {
        if (this.form.invalid) {
            Object.keys(this.form.controls).forEach(key => {
                this.form.get(key)?.markAsTouched();
            });
            return;
        }

        this.isSaving.set(true);
        this.error.set(null);

        const formData = {
            ...this.form.value,
            tags: this.selectedTags().length > 0 ? JSON.stringify(this.selectedTags()) : null
        };

        const request$ = this.isEditMode()
            ? this.customerService.update(this.customerId()!, formData)
            : this.customerService.create(formData);

        request$.subscribe({
            next: (customer) => {
                this.router.navigate(['/app/sales/customers', customer.id]);
            },
            error: (err) => {
                this.error.set(this.isEditMode() ? 'Failed to update customer' : 'Failed to create customer');
                this.isSaving.set(false);
                console.error('Error saving customer:', err);
            }
        });
    }

    cancel(): void {
        if (this.isEditMode()) {
            this.router.navigate(['/app/sales/customers', this.customerId()]);
        } else {
            this.router.navigate(['/app/sales/customers']);
        }
    }
}
