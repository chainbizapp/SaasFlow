import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface CompanyBranding {
    name: string;
    logoUrl?: string;
}

export interface CompanyDetails {
    id: number;
    name: string;
    taxId?: string;
    address?: string;
    contactName?: string;
    phone?: string;
    description?: string;
    logoUrl?: string;
    signatureUrl?: string;
    defaultInvoiceNotes?: string;
    defaultQuotationTerms?: string;
}

export interface UpdateCompanyRequest {
    name?: string;
    taxId?: string;
    address?: string;
    contactName?: string;
    phone?: string;
    description?: string;
    defaultInvoiceNotes?: string;
    defaultQuotationTerms?: string;
}

@Injectable({
    providedIn: 'root'
})
export class CompanyService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/company`;

    private companyDetailsSubject = new BehaviorSubject<CompanyDetails | null>(null);
    companyDetails$ = this.companyDetailsSubject.asObservable();

    private brandingSubject = new BehaviorSubject<CompanyBranding | null>(null);
    branding$ = this.brandingSubject.asObservable();
    private brandingLoaded = false;

    /** Load minimal branding (name + logo) once for sidebar/layout */
    loadBranding(): void {
        if (this.brandingLoaded) return;
        this.brandingLoaded = true;
        this.http.get<CompanyBranding>(`${this.apiUrl}/branding`).subscribe({
            next: (branding) => this.brandingSubject.next(branding),
            error: () => { this.brandingLoaded = false; }
        });
    }

    getCompanyDetails(): Observable<CompanyDetails> {
        return this.http.get<CompanyDetails>(this.apiUrl).pipe(
            tap(details => this.companyDetailsSubject.next(details))
        );
    }

    updateCompanyDetails(request: UpdateCompanyRequest): Observable<void> {
        return this.http.put<void>(this.apiUrl, request).pipe(
            tap(() => {
                // Refresh company details after update
                this.getCompanyDetails().subscribe();
            })
        );
    }

    uploadLogo(file: File): Observable<{ logoUrl: string }> {
        const formData = new FormData();
        formData.append('file', file);
        return this.http.post<{ logoUrl: string }>(`${this.apiUrl}/logo`, formData).pipe(
            tap(response => {
                const current = this.companyDetailsSubject.value;
                if (current) {
                    this.companyDetailsSubject.next({ ...current, logoUrl: response.logoUrl });
                }
                const branding = this.brandingSubject.value;
                if (branding) {
                    this.brandingSubject.next({ ...branding, logoUrl: response.logoUrl });
                }
            })
        );
    }

    deleteLogo(): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/logo`).pipe(
            tap(() => {
                const current = this.companyDetailsSubject.value;
                if (current) {
                    this.companyDetailsSubject.next({ ...current, logoUrl: undefined });
                }
                const branding = this.brandingSubject.value;
                if (branding) {
                    this.brandingSubject.next({ ...branding, logoUrl: undefined });
                }
            })
        );
    }

    uploadSignature(file: File): Observable<{ signatureUrl: string }> {
        const formData = new FormData();
        formData.append('file', file);
        return this.http.post<{ signatureUrl: string }>(`${this.apiUrl}/signature`, formData).pipe(
            tap(response => {
                const current = this.companyDetailsSubject.value;
                if (current) {
                    this.companyDetailsSubject.next({ ...current, signatureUrl: response.signatureUrl });
                }
            })
        );
    }

    deleteSignature(): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/signature`).pipe(
            tap(() => {
                const current = this.companyDetailsSubject.value;
                if (current) {
                    this.companyDetailsSubject.next({ ...current, signatureUrl: undefined });
                }
            })
        );
    }

    // Helper to get logo URL with backend base
    getLogoUrl(logoUrl: string | undefined | null): string | null {
        if (!logoUrl) return null;
        return `${environment.apiUrl.replace('/api', '')}${logoUrl}`;
    }

    // Helper to get signature URL with backend base
    getSignatureUrl(signatureUrl: string | undefined | null): string | null {
        if (!signatureUrl) return null;
        return `${environment.apiUrl.replace('/api', '')}${signatureUrl}`;
    }

    getAvailableCompanies(): Observable<{ id: number, name: string }[]> {
        return this.http.get<{ id: number, name: string }[]>(`${this.apiUrl}/available`);
    }

    switchCompany(companyId: number): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/switch/${companyId}`, {});
    }
}
