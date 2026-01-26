import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { QuotationService } from '../../../../core/services/sales/quotation.service';
import { CustomerService } from '../../../../core/services/sales/customer.service';
import { CompanyService } from '../../../../core/services/company.service';
import { Quotation, QuotationCreateRequest, QuotationUpdateRequest, LineItemRequest, PaymentMilestoneRequest } from '../../../../core/models/sales/quotation.model';
import { Customer } from '../../../../core/models/sales/customer.model';
import { QuotationStatus } from '../../../../core/models/sales/enums';
import { LineItemEditorComponent } from '../line-item-editor/line-item-editor.component';
import { PaymentMilestonesComponent } from '../payment-milestones/payment-milestones.component';

@Component({
  selector: 'app-quotation-form',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    LineItemEditorComponent,
    PaymentMilestonesComponent
  ],
  templateUrl: './quotation-form.component.html'
})
export class QuotationFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly quotationService = inject(QuotationService);
  private readonly customerService = inject(CustomerService);
  private readonly companyService = inject(CompanyService);

  // State
  quotation = signal<Quotation | null>(null);
  customers = signal<Customer[]>([]);
  isLoading = signal(false);
  isSaving = signal(false);
  error = signal<string | null>(null);
  activeTab = signal<'details' | 'items' | 'milestones' | 'terms'>('details');

  // Form
  form!: FormGroup;
  isEditMode = signal(false);
  quotationId = signal<number | null>(null);

  // Constants
  currencyOptions = ['THB', 'USD', 'EUR', 'GBP', 'JPY', 'CNY'];
  vatRateOptions = [0, 5, 7, 10, 15];

  // Computed
  selectedCustomer = computed(() => {
    const customerId = this.form?.get('customerId')?.value;
    return this.customers().find(c => c.id === customerId);
  });

  ngOnInit(): void {
    this.initForm();
    this.loadCustomers();

    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.quotationId.set(parseInt(id, 10));
      this.isEditMode.set(true);
      this.loadQuotation(parseInt(id, 10));
    } else {
      // New Quotation - Load Company Defaults
      this.companyService.getCompanyDetails().subscribe(c => {
        if (c) {
          const defaultTerms = c.defaultQuotationTerms || `1. This quotation is valid for the period specified.\n2. Prices are subject to change after validity period.\n3. Standard terms and conditions of ${c.name} apply.`;
          this.form.patchValue({ termsAndConditions: defaultTerms });
        }
      });
    }
  }

  private initForm(): void {
    this.form = this.fb.group({
      customerId: [null, Validators.required],
      projectName: [''],
      currency: ['THB', Validators.required],
      vatRate: [7, [Validators.required, Validators.min(0), Validators.max(100)]],
      validityDays: [30, [Validators.required, Validators.min(1)]],
      issueDate: [new Date().toISOString().split('T')[0]],
      // Section content
      projectCode: [''],
      referenceDocument: [''],
      deliveryTimeline: [''],
      warrantyCoverageDescription: ['Standard warranty applies for 12 months from delivery date.'],
      paymentTermDescription: ['Payment terms as per milestones defined. All prices are in the quoted currency.'],
      termsAndConditions: ['1. This quotation is valid for the period specified.\n2. Prices are subject to change after validity period.\n3. Standard terms and conditions apply.'],
      confidentialityNotice: ['']
    });
  }

  private loadCustomers(): void {
    this.customerService.getList(1, 100).subscribe({
      next: (response) => {
        console.log('Loaded customers:', response.items);
        this.customers.set(response.items);
      },
      error: (err) => console.error('Failed to load customers:', err)
    });
  }

  private loadQuotation(id: number): void {
    this.isLoading.set(true);
    this.quotationService.getById(id).subscribe({
      next: (q) => {
        this.quotation.set(q);
        this.patchForm(q);
        this.isLoading.set(false);
      },
      error: (err: any) => {
        this.error.set('Failed to load quotation');
        this.isLoading.set(false);
        console.error('Error loading quotation:', err);
      }
    });
  }

  private patchForm(q: Quotation): void {
    const start = new Date(q.issueDate);
    const end = new Date(q.validUntilDate);
    const days = Math.round((end.getTime() - start.getTime()) / (1000 * 3600 * 24));

    this.form.patchValue({
      customerId: q.customerId,
      projectName: q.projectName || '',
      currency: q.currency,
      vatRate: q.vatRate,
      validityDays: days > 0 ? days : 30,
      issueDate: q.issueDate?.split('T')[0],
      projectCode: q.projectCode || '',
      referenceDocument: q.referenceDocument || '',
      deliveryTimeline: q.deliveryTimeline || '',
      warrantyCoverageDescription: q.warrantyCoverageDescription || '',
      paymentTermDescription: q.paymentTermDescription || '',
      termsAndConditions: q.termsAndConditions || '',
      confidentialityNotice: q.confidentialityNotice || ''
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.error.set(null);

    const formValue = this.form.value;

    if (this.isEditMode()) {
      // Calculate validUntilDate
      const issueDate = new Date(formValue.issueDate);
      const validUntil = new Date(issueDate);
      validUntil.setDate(issueDate.getDate() + formValue.validityDays);
      const validUntilDate = validUntil.toISOString().split('T')[0];

      const request: QuotationUpdateRequest = {
        customerId: formValue.customerId,
        projectName: formValue.projectName,
        currency: formValue.currency,
        vatRate: formValue.vatRate,
        validUntilDate: validUntilDate,
        issueDate: formValue.issueDate,
        projectCode: formValue.projectCode,
        referenceDocument: formValue.referenceDocument,
        deliveryTimeline: formValue.deliveryTimeline,
        warrantyCoverageDescription: formValue.warrantyCoverageDescription,
        paymentTermDescription: formValue.paymentTermDescription,
        termsAndConditions: formValue.termsAndConditions,
        confidentialityNotice: formValue.confidentialityNotice
      };

      this.quotationService.update(this.quotationId()!, request).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.router.navigate(['/app/sales/quotations', this.quotationId()]);
        },
        error: (err: any) => {
          this.error.set('Failed to update quotation');
          this.isSaving.set(false);
          console.error('Error updating quotation:', err);
        }
      });
    } else {
      // Calculate validUntilDate
      const issueDate = new Date(formValue.issueDate);
      const validUntil = new Date(issueDate);
      validUntil.setDate(issueDate.getDate() + formValue.validityDays);
      const validUntilDate = validUntil.toISOString().split('T')[0];

      const request: QuotationCreateRequest = {
        customerId: formValue.customerId,
        projectName: formValue.projectName,
        currency: formValue.currency,
        vatRate: formValue.vatRate,
        validUntilDate: validUntilDate,
        issueDate: formValue.issueDate,
        projectCode: formValue.projectCode,
        referenceDocument: formValue.referenceDocument,
        deliveryTimeline: formValue.deliveryTimeline,
        warrantyCoverageDescription: formValue.warrantyCoverageDescription,
        paymentTermDescription: formValue.paymentTermDescription,
        termsAndConditions: formValue.termsAndConditions,
        confidentialityNotice: formValue.confidentialityNotice
      };

      this.quotationService.create(request).subscribe({
        next: (newQuotation) => {
          this.isSaving.set(false);
          this.router.navigate(['/app/sales/quotations', newQuotation.id, 'edit']);
        },
        error: (err: any) => {
          this.error.set('Failed to create quotation');
          this.isSaving.set(false);
          console.error('Error creating quotation:', err);
        }
      });
    }
  }

  // Line Item handlers
  onAddLineItem(request: LineItemRequest): void {
    if (!this.quotationId()) return;

    this.quotationService.addLineItem(this.quotationId()!, request).subscribe({
      next: () => this.loadQuotation(this.quotationId()!),
      error: (err: any) => {
        this.error.set('Failed to add line item');
        console.error('Error adding line item:', err);
      }
    });
  }

  onUpdateLineItem(event: { id: number; request: LineItemRequest }): void {
    if (!this.quotationId()) return;

    this.quotationService.updateLineItem(this.quotationId()!, event.id, event.request).subscribe({
      next: () => this.loadQuotation(this.quotationId()!),
      error: (err: any) => {
        this.error.set('Failed to update line item');
        console.error('Error updating line item:', err);
      }
    });
  }

  onRemoveLineItem(lineItemId: number): void {
    if (!this.quotationId()) return;

    this.quotationService.removeLineItem(this.quotationId()!, lineItemId).subscribe({
      next: () => this.loadQuotation(this.quotationId()!),
      error: (err: any) => {
        this.error.set('Failed to remove line item');
        console.error('Error removing line item:', err);
      }
    });
  }

  // Payment Milestone handlers
  private updateMilestones(milestones: PaymentMilestoneRequest[]): void {
    if (!this.quotationId()) return;

    this.quotationService.setPaymentMilestones(this.quotationId()!, milestones).subscribe({
      next: () => this.loadQuotation(this.quotationId()!),
      error: (err: any) => {
        this.error.set('Failed to update milestones');
        console.error('Error updating milestones:', err);
      }
    });
  }

  onAddMilestone(request: PaymentMilestoneRequest): void {
    const current = this.quotation()?.paymentMilestones || [];
    const updated = [...current.map(m => ({
      milestoneCode: m.milestoneCode,
      description: m.description,
      paymentPercentage: m.paymentPercentage,
      targetDate: m.targetDate,
      alertEnabled: m.alertEnabled,
      notifyBeforeDays: m.notifyBeforeDays
    })), request];

    this.updateMilestones(updated);
  }

  onUpdateMilestone(event: { id: number; request: PaymentMilestoneRequest }): void {
    const current = this.quotation()?.paymentMilestones || [];
    const updated = current.map(m => {
      if (m.id === event.id) {
        return event.request;
      }
      return {
        milestoneCode: m.milestoneCode,
        description: m.description,
        paymentPercentage: m.paymentPercentage,
        targetDate: m.targetDate,
        alertEnabled: m.alertEnabled,
        notifyBeforeDays: m.notifyBeforeDays
      };
    });

    this.updateMilestones(updated);
  }

  onRemoveMilestone(milestoneId: number): void {
    const current = this.quotation()?.paymentMilestones || [];
    const updated = current
      .filter(m => m.id !== milestoneId)
      .map(m => ({
        milestoneCode: m.milestoneCode,
        description: m.description,
        paymentPercentage: m.paymentPercentage,
        targetDate: m.targetDate,
        alertEnabled: m.alertEnabled,
        notifyBeforeDays: m.notifyBeforeDays
      }));

    this.updateMilestones(updated);
  }

  // Status actions
  sendQuotation(): void {
    if (!this.quotationId()) return;

    this.quotationService.issue(this.quotationId()!).subscribe({
      next: () => this.loadQuotation(this.quotationId()!),
      error: (err: any) => {
        this.error.set('Failed to send quotation');
        console.error('Error sending quotation:', err);
      }
    });
  }

  downloadPdf(): void {
    if (!this.quotation()) return;
    this.quotationService.downloadPdf(this.quotation()!.id, this.quotation()!.quotationNo);
  }

  previewQuotation(): void {
    if (this.quotationId()) {
      this.router.navigate(['/app/sales/quotations', this.quotationId()]);
    }
  }
}
