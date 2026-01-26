import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CompanyService, CompanyDetails, UpdateCompanyRequest } from '../../../core/services/company.service';
import { AuthService } from '../../../core/services/auth.service';
import { environment } from '../../../../environments/environment';

@Component({
    selector: 'app-company',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './company.component.html',
    styleUrls: ['./company.component.css']
})
export class CompanyComponent implements OnInit {
    private companyService = inject(CompanyService);
    private authService = inject(AuthService);

    company: CompanyDetails | null = null;
    isAdmin = false;
    isEditing = false;
    loading = false;
    error: string | null = null;
    success: string | null = null;

    // Form model
    form: UpdateCompanyRequest = {};

    // Logo upload
    selectedFile: File | null = null;
    previewUrl: string | null = null;

    ngOnInit() {
        const user = this.authService.getUser();
        this.isAdmin = user?.role === 'Admin';
        this.loadCompany();
    }

    loadCompany() {
        this.loading = true;
        this.companyService.getCompanyDetails().subscribe({
            next: (company) => {
                this.company = company;
                this.form = {
                    name: company.name,
                    taxId: company.taxId || '',
                    address: company.address || '',
                    contactName: company.contactName || '',
                    phone: company.phone || '',
                    description: company.description || '',
                    defaultInvoiceNotes: company.defaultInvoiceNotes || '',
                    defaultQuotationTerms: company.defaultQuotationTerms || ''
                };
                this.loading = false;
            },
            error: () => {
                this.error = 'Failed to load company details.';
                this.loading = false;
            }
        });
    }

    startEditing() {
        this.isEditing = true;
    }

    cancelEditing() {
        this.isEditing = false;
        if (this.company) {
            this.form = {
                name: this.company.name,
                taxId: this.company.taxId || '',
                address: this.company.address || '',
                contactName: this.company.contactName || '',
                phone: this.company.phone || '',
                description: this.company.description || '',
                defaultInvoiceNotes: this.company.defaultInvoiceNotes || '',
                defaultQuotationTerms: this.company.defaultQuotationTerms || ''
            };
        }
        this.selectedFile = null;
        this.previewUrl = null;
    }

    saveChanges() {
        this.loading = true;
        this.error = null;

        this.companyService.updateCompanyDetails(this.form).subscribe({
            next: () => {
                this.isEditing = false;
                this.loading = false;
                this.success = 'Company details updated successfully!';
                this.loadCompany();
                setTimeout(() => this.success = null, 3000);
            },
            error: (err) => {
                this.error = typeof err.error === 'string' ? err.error : 'Failed to update company details.';
                this.loading = false;
            }
        });
    }

    onFileSelected(event: Event) {
        const input = event.target as HTMLInputElement;
        if (input.files && input.files[0]) {
            this.selectedFile = input.files[0];

            // Create preview
            const reader = new FileReader();
            reader.onload = () => {
                this.previewUrl = reader.result as string;
            };
            reader.readAsDataURL(this.selectedFile);
        }
    }

    uploadLogo() {
        if (!this.selectedFile) return;

        this.loading = true;
        this.error = null;

        this.companyService.uploadLogo(this.selectedFile).subscribe({
            next: () => {
                this.selectedFile = null;
                this.previewUrl = null;
                this.loading = false;
                this.success = 'Logo uploaded successfully!';
                this.loadCompany();
                setTimeout(() => this.success = null, 3000);
            },
            error: (err) => {
                this.error = typeof err.error === 'string' ? err.error : 'Failed to upload logo.';
                this.loading = false;
            }
        });
    }

    deleteLogo() {
        if (!confirm('Are you sure you want to delete the company logo?')) return;

        this.loading = true;
        this.companyService.deleteLogo().subscribe({
            next: () => {
                this.loading = false;
                this.success = 'Logo deleted successfully!';
                this.loadCompany();
                setTimeout(() => this.success = null, 3000);
            },
            error: () => {
                this.error = 'Failed to delete logo.';
                this.loading = false;
            }
        });
    }

    getLogoUrl(): string | null {
        if (!this.company?.logoUrl) return null;
        return `${environment.apiUrl.replace('/api', '')}${this.company.logoUrl}`;
    }
}
