import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { QuotationService } from '../../../../core/services/sales/quotation.service';
import { FinanceService } from '../../../../core/services/finance.service';
import { Quotation, QUOTATION_STATUS_LABELS, QUOTATION_STATUS_COLORS } from '../../../../core/models/sales/quotation.model';
import { QuotationStatus } from '../../../../core/models/sales/enums';
import { LineItemEditorComponent } from '../line-item-editor/line-item-editor.component';
import { PaymentMilestonesComponent } from '../payment-milestones/payment-milestones.component';
import { ConfirmationModalComponent } from '../../../../shared/components/confirmation-modal/confirmation-modal.component';

@Component({
  selector: 'app-quotation-preview',
  standalone: true,
  imports: [CommonModule, RouterModule, LineItemEditorComponent, PaymentMilestonesComponent, ConfirmationModalComponent],
  templateUrl: './quotation-preview.component.html'
})
export class QuotationPreviewComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly quotationService = inject(QuotationService);
  private readonly financeService = inject(FinanceService);

  // State
  quotation = signal<Quotation | null>(null);
  isLoading = signal(false);
  error = signal<string | null>(null);

  // Constants
  statusLabels = QUOTATION_STATUS_LABELS;
  statusColors = QUOTATION_STATUS_COLORS;
  QuotationStatus = QuotationStatus;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadQuotation(parseInt(id, 10));
    }
  }

  private loadQuotation(id: number): void {
    this.isLoading.set(true);
    this.quotationService.getById(id).subscribe({
      next: (q) => {
        this.quotation.set(q);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load quotation');
        this.isLoading.set(false);
        console.error('Error loading quotation:', err);
      }
    });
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

  formatCurrency(amount: number, currency?: string): string {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: currency || this.quotation()?.currency || 'THB'
    }).format(amount);
  }

  downloadPdf(): void {
    const q = this.quotation();
    if (q) {
      this.quotationService.downloadPdf(q.id, q.quotationNo);
    }
  }
  printPdf(): void {
    const q = this.quotation();
    if (q) {
      this.quotationService.printPdf(q.id, q.quotationNo);
    }
  }

  editQuotation(): void {
    const q = this.quotation();
    if (q) {
      this.router.navigate(['/app/sales/quotations', q.id, 'edit']);
    }
  }

  updateStatus(status: QuotationStatus): void {
    const q = this.quotation();
    if (!q) return;

    let obs;
    switch (status) {
      case QuotationStatus.Issued:
        obs = this.quotationService.issue(q.id);
        break;
      case QuotationStatus.Accepted:
        obs = this.quotationService.accept(q.id);
        break;
      case QuotationStatus.Rejected:
        // For reject, we might want a reason. For now, simple reject.
        obs = this.quotationService.reject(q.id);
        break;
      default:
        console.error('Unsupported status transition', status);
        return;
    }

    obs.subscribe({
      next: () => this.loadQuotation(q.id),
      error: (err) => {
        this.error.set('Failed to update status');
        console.error('Error updating status:', err);
      }
    });
  }

  createNewVersion(): void {
    const q = this.quotation();
    if (!q) return;

    this.quotationService.createNewVersion(q.id).subscribe({
      next: (newVersion) => {
        this.router.navigate(['/app/sales/quotations', newVersion.id, 'edit']);
      },
      error: (err) => {
        this.error.set('Failed to create new version');
        console.error('Error creating new version:', err);
      }
    });
  }

  // Modal State
  showConfirmModal = signal(false);
  modalConfig = signal<{
    title: string;
    message: string;
    confirmText: string;
    type: 'danger' | 'warning' | 'info';
    action: () => void;
  } | null>(null);

  // Invoice Creation Modal State
  showInvoiceCreationModal = signal(false);
  invoiceOptions = signal<{ label: string, value: number | null, amount?: number }[]>([]);
  selectedInvoiceOption = signal<number | null>(null);

  createInvoice(): void {
    const q = this.quotation();
    if (!q) return;

    const options: { label: string, value: number | null, amount?: number }[] = [];

    // Add Milestone Options
    if (q.paymentMilestones?.length) {
      q.paymentMilestones.forEach(m => {
        const amount = q.subtotal * (m.paymentPercentage / 100);
        options.push({
          label: `${m.milestoneCode}: ${m.description} (${m.paymentPercentage}%)`,
          value: m.id,
          amount: amount
        });
      });
    }

    // Always add Full Invoice option
    options.push({
      label: 'Full Invoice (Remaining Balance)',
      value: null, // null means full/standard
      amount: q.grandTotal
    });

    this.invoiceOptions.set(options);
    this.selectedInvoiceOption.set(options[0].value); // Default to first (milestone or full)
    this.showInvoiceCreationModal.set(true);
  }

  confirmCreateInvoice(): void {
    const q = this.quotation();
    if (!q) return;

    const milestoneId = this.selectedInvoiceOption();
    if (milestoneId) {
      this.performCreateInvoice(q.id, milestoneId);
    } else {
      this.performCreateInvoice(q.id);
    }
    this.showInvoiceCreationModal.set(false);
  }

  cancelCreateInvoice(): void {
    this.showInvoiceCreationModal.set(false);
  }

  private performCreateInvoice(quotationId: number, milestoneId?: number): void {
    this.isLoading.set(true);
    this.financeService.createFromQuotation(quotationId, milestoneId).subscribe({
      next: (invoice) => {
        this.isLoading.set(false);
        this.router.navigate(['/app/finance/invoices', invoice.id]);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.error.set('Failed to create invoice');
        console.error('Error creating invoice:', err);
      }
    });
  }

  deleteQuotation(): void {
    const q = this.quotation();
    if (!q) return;

    this.modalConfig.set({
      title: 'Delete Quotation',
      message: `Are you sure you want to delete quotation ${q.quotationNo}? This action cannot be undone.`,
      confirmText: 'Delete',
      type: 'danger',
      action: () => {
        this.quotationService.delete(q.id).subscribe({
          next: () => this.router.navigate(['/app/sales/quotations']),
          error: (err) => {
            this.error.set('Failed to delete quotation. Only drafts can be deleted.');
            console.error('Error deleting quotation:', err);
          }
        });
      }
    });
    this.showConfirmModal.set(true);
  }

  onModalConfirm(): void {
    const config = this.modalConfig();
    if (config) {
      config.action();
    }
    this.showConfirmModal.set(false);
  }

  onModalCancel(): void {
    this.showConfirmModal.set(false);
  }

  canEdit(): boolean {
    const q = this.quotation();
    return q?.status === QuotationStatus.Draft;
  }

  canSend(): boolean {
    const q = this.quotation();
    return q?.status === QuotationStatus.Draft && (q?.lineItems?.length || 0) > 0;
  }

  canAccept(): boolean {
    const q = this.quotation();
    return q?.status === QuotationStatus.Issued;
  }

  canReject(): boolean {
    const q = this.quotation();
    return q?.status === QuotationStatus.Issued;
  }

  canExpire(): boolean {
    const q = this.quotation();
    return q?.status === QuotationStatus.Issued;
  }

  canRevise(): boolean {
    const q = this.quotation();
    return q?.status === QuotationStatus.Issued || q?.status === QuotationStatus.Rejected;
  }

  canCreateInvoice(): boolean {
    const q = this.quotation();
    return q?.status === QuotationStatus.Accepted || q?.status === QuotationStatus.Issued;
  }
}
