import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface FinanceInvoice {
    id: number;
    companyId: number;
    invoiceNumber: string;
    issueDate: string;
    dueDate: string;
    customerId: number;
    quotationId?: number;
    referenceNo?: string;
    poNumber?: string;
    poDocumentPath?: string;
    contactName?: string;
    contactPhone?: string;
    contactEmail?: string;
    notes?: string;
    termsAndConditions?: string;
    subtotal: number;
    discountValue: number;
    totalBeforeVat: number;
    vatRate: number;
    vatMode: number;
    vatAmount: number;
    grandTotal: number;
    whtRate: number;
    whtAmount: number;
    paidAmount: number;
    remainingAmount: number;
    status: number;
    lineItems: FinanceInvoiceLineItem[];
    customer?: any; // Avoiding circular import complexity for now, or use Customer DTO
}

export interface FinanceInvoiceLineItem {
    id: number;
    description: string;
    itemCode?: string;
    quantity: number;
    unit?: string;
    unitPrice: number;
    discountValue: number;
    lineTotal: number;
}

@Injectable({
    providedIn: 'root'
})
export class FinanceService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = `${environment.apiUrl}/finance`;

    // Invoices

    getInvoices(status?: number, customerId?: number): Observable<FinanceInvoice[]> {
        let params = new HttpParams();
        if (status !== undefined) params = params.set('status', status.toString());
        if (customerId !== undefined) params = params.set('customerId', customerId.toString());
        return this.http.get<FinanceInvoice[]>(`${this.baseUrl}/invoices`, { params });
    }

    getInvoice(id: number): Observable<FinanceInvoice> {
        return this.http.get<FinanceInvoice>(`${this.baseUrl}/invoices/${id}`);
    }

    createInvoice(invoice: Partial<FinanceInvoice>): Observable<FinanceInvoice> {
        return this.http.post<FinanceInvoice>(`${this.baseUrl}/invoices`, invoice);
    }

    createFromQuotation(quotationId: number, milestoneId?: number): Observable<FinanceInvoice> {
        let params = new HttpParams();
        if (milestoneId) params = params.set('milestoneId', milestoneId.toString());
        return this.http.post<FinanceInvoice>(`${this.baseUrl}/invoices/from-quotation/${quotationId}`, {}, { params });
    }

    updateInvoice(id: number, invoice: Partial<FinanceInvoice>): Observable<FinanceInvoice> {
        return this.http.put<FinanceInvoice>(`${this.baseUrl}/invoices/${id}`, invoice);
    }

    deleteInvoice(id: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/invoices/${id}`);
    }

    submitInvoice(id: number): Observable<void> {
        return this.http.post<void>(`${this.baseUrl}/invoices/${id}/submit`, {});
    }

    approveInvoice(id: number): Observable<void> {
        return this.http.post<void>(`${this.baseUrl}/invoices/${id}/approve`, {});
    }

    rejectInvoice(id: number): Observable<void> {
        return this.http.post<void>(`${this.baseUrl}/invoices/${id}/reject`, {});
    }

    generatePdf(id: number): Observable<Blob> {
        return this.http.get(`${this.baseUrl}/invoices/${id}/pdf`, {
            responseType: 'blob'
        });
    }

    openPdf(id: number, invoiceNo: string): void {
        this.generatePdf(id).subscribe(blob => {
            const url = window.URL.createObjectURL(blob);
            window.open(url, '_blank');
            // Note: Revoking immediately might break the new tab loading in some browsers, 
            // but usually it operates on the blob data. To be safe, we can set a timeout or rely on GC/page unload.
            setTimeout(() => window.URL.revokeObjectURL(url), 1000);
        });
    }

    uploadPoDocument(id: number, file: File | null, poNumber?: string): Observable<{ poDocumentPath: string, poNumber?: string }> {
        const formData = new FormData();
        if (file) {
            formData.append('file', file);
        }
        if (poNumber) {
            formData.append('poNumber', poNumber);
        }
        return this.http.post<{ poDocumentPath: string, poNumber?: string }>(`${this.baseUrl}/invoices/${id}/po-document`, formData);
    }

    // Receipts

    getReceipts(): Observable<ReceiptDto[]> {
        return this.http.get<ReceiptDto[]>(`${this.baseUrl}/receipts`);
    }

    getReceipt(id: number): Observable<ReceiptDto> {
        return this.http.get<ReceiptDto>(`${this.baseUrl}/receipts/${id}`);
    }

    createReceipt(receipt: CreateReceiptRequest): Observable<ReceiptDto> {
        return this.http.post<ReceiptDto>(`${this.baseUrl}/receipts`, receipt);
    }

    updateReceipt(id: number, receipt: UpdateReceiptRequest): Observable<ReceiptDto> {
        return this.http.put<ReceiptDto>(`${this.baseUrl}/receipts/${id}`, receipt);
    }

    generateReceiptPdf(id: number): Observable<Blob> {
        return this.http.get(`${this.baseUrl}/receipts/${id}/pdf`, {
            responseType: 'blob'
        });
    }

    downloadReceiptPdf(id: number, receiptNo: string): void {
        this.generateReceiptPdf(id).subscribe(blob => {
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `Receipt_${receiptNo}.pdf`;
            link.click();
            window.URL.revokeObjectURL(url);
        });
    }

    previewReceiptPdf(id: number, receiptNo: string): void {
        this.generateReceiptPdf(id).subscribe(blob => {
            const url = window.URL.createObjectURL(blob);
            window.open(url, '_blank');
            setTimeout(() => window.URL.revokeObjectURL(url), 1000);
        });
    }

    getDashboardStats(): Observable<FinanceDashboardStatsDto> {
        return this.http.get<FinanceDashboardStatsDto>(`${this.baseUrl}/dashboard/stats`);
    }

    getPoDocumentUrl(path: string): string {
        if (path.startsWith('http')) return path;
        // If path is relative like /uploads/..., prepend backend root.
        // Assuming apiUrl is something like 'http://localhost:5229/api'
        // We want 'http://localhost:5229/uploads/...'
        const urlObj = new URL(this.baseUrl);
        return `${urlObj.origin}${path}`;
    }
}

export interface FinanceDashboardStatsDto {
    pendingInvoicesCount: number;
    pendingInvoicesAmount: number;
    overdueInvoicesCount: number;
    overdueInvoicesAmount: number;
    pendingBillsCount: number;
    pendingBillsAmount: number;
    overdueBillsCount: number;
    overdueBillsAmount: number;
    pendingApprovalsCount: number;
    bankBalances: { accountName: string; balance: number }[];
    recentInvoices: {
        id: number;
        invoiceNumber: string;
        customerName: string;
        date: string;
        amount: number;
        status: string;
    }[];
}

export interface ReceiptDto {
    id: number;
    receiptNumber: string;
    receiptDate: string;
    referenceNo?: string;
    paymentMethod: number;
    notes?: string;
    bankName?: string;
    bankBranch?: string;
    chequeDate?: string;
    totalReceivedAmount: number;
    status: number;
    allocations: ReceiptAllocationDto[];
}

export interface ReceiptAllocationDto {
    invoiceId: number;
    invoiceNumber: string;
    allocatedAmount: number;
    whtDeductedAmount: number;
}

export interface CreateReceiptRequest {
    receiptDate: string;
    referenceNo?: string;
    paymentMethod: number;
    notes?: string;
    allocations: CreateReceiptAllocation[];
}

export interface CreateReceiptAllocation {
    invoiceId: number;
    allocatedAmount: number;
    whtDeductedAmount: number;
}

export interface UpdateReceiptRequest {
    receiptDate: string;
    referenceNo?: string;
    paymentMethod: number;
    notes?: string;
    bankName?: string;
    bankBranch?: string;
    chequeDate?: string;
}
